import { NextResponse, type NextRequest } from "next/server"

/**
 * Same-origin proxy for the Express API.
 *
 * The browser only ever talks to this Next app. Every `/api/v1/**` call is
 * forwarded here, server-side, to `BACKEND_URL`. That matters for three
 * reasons:
 *
 * 1. Session cookies. Better Auth sets a host-only cookie; a browser on the
 *    frontend host would never send it to a separate API host. Because the
 *    cookie is now first-party, `cookies()` on the Next server sees it too, so
 *    `proxy.ts` and the dashboard layout can verify a session instead of
 *    redirecting every request to `/login`.
 * 2. No CORS. The API origin is no longer part of the client bundle, and an
 *    XHR cannot reach the API directly, so `connect-src 'self'` is enough.
 * 3. One trust boundary. State-changing requests are checked for a same-origin
 *    `Origin`/`Sec-Fetch-Site` before they are forwarded (see `isSameOrigin`).
 *
 * The proxy is deliberately not a general forwarder: only the routers the
 * browser actually calls are allowed, the upstream origin is fixed by
 * configuration, and SSLCommerz callbacks are excluded because the gateway
 * posts them to the API host directly.
 */

const backendOrigin = (
  process.env.BACKEND_URL ?? "http://localhost:5000"
).replace(/\/+$/, "")

/**
 * First path segments the browser is allowed to reach, mirroring
 * `backend/src/routes/index.ts`. `success`, `fail`, `cancel`, and `ipn` are
 * gateway callbacks and are intentionally absent.
 */
const allowedRoots = new Set([
  "admin",
  "auth",
  "availability",
  "bookings",
  "chats",
  "dashboard",
  "holds",
  "payments",
  "trains",
  "users",
])

/** Request headers forwarded verbatim. Everything else (host, etc.) is dropped. */
const forwardedRequestHeaders = [
  "accept",
  "accept-language",
  "content-type",
  "cookie",
  "idempotency-key",
  "if-modified-since",
  "if-none-match",
  "origin",
  "referer",
  "user-agent",
  "x-forwarded-for",
  "x-forwarded-proto",
  "x-requested-with",
] as const

/** Connection-scoped headers that must not be copied to the new connection. */
const hopByHopHeaders = new Set([
  "connection",
  "keep-alive",
  "proxy-authenticate",
  "proxy-authorization",
  "te",
  "trailer",
  "transfer-encoding",
  "upgrade",
])

const safeMethods = new Set(["GET", "HEAD", "OPTIONS"])

/**
 * The largest body the proxy will buffer. The API caps JSON at 32 kB (128 kB
 * for chats), so anything past this is a request the backend would reject
 * anyway.
 */
const maxBodyBytes = 256 * 1024

type RouteContext = { params: Promise<{ path?: string[] }> }

/** An RFC 7807 body in the same shape the API returns (`09` §0.5). */
function problem(
  status: number,
  code: string,
  title: string,
  detail: string
): NextResponse {
  return new NextResponse(
    JSON.stringify({
      type: `https://api.railway.example/problems/${code}`,
      title,
      status,
      detail,
      code,
    }),
    {
      status,
      headers: {
        "content-type": "application/problem+json",
        "cache-control": "no-store",
      },
    }
  )
}

/**
 * Builds the upstream URL, or `null` when the path is not one the browser may
 * call. Each segment is re-encoded, and dot segments are refused, so a request
 * cannot climb out of `/api/v1` or reach a different upstream path.
 */
function targetUrl(segments: string[], search: string): URL | null {
  if (segments.length === 0) return null
  if (!allowedRoots.has(segments[0])) return null

  for (const segment of segments) {
    if (!segment || segment === "." || segment === "..") return null
    if (segment.includes("/") || segment.includes("\\")) return null
  }

  const url = new URL(
    `${backendOrigin}/api/v1/${segments.map(encodeURIComponent).join("/")}`
  )
  url.search = search

  // The allowlist above already guarantees this; asserting it keeps the
  // guarantee true if the builder is ever edited.
  if (url.origin !== new URL(backendOrigin).origin) return null
  if (!url.pathname.startsWith("/api/v1/")) return null

  return url
}

function normalizeOrigin(value: string): string | null {
  try {
    return new URL(value).origin
  } catch {
    return null
  }
}

/**
 * Rejects state-changing requests that a browser says came from another site.
 *
 * `SameSite=Lax` already blocks most of this, but a browser's Lax-after-POST
 * grace window can still attach a first-party cookie to a cross-site form post,
 * and the proxy is now the origin that matters. The API checks origin too
 * (`10` §5); doing it here means such a request never reaches Express.
 */
function isSameOrigin(request: NextRequest): boolean {
  if (request.headers.get("sec-fetch-site") === "cross-site") return false

  const origin = request.headers.get("origin")
  if (!origin) return true

  const forwardedHost = request.headers.get("x-forwarded-host")
  const host =
    forwardedHost?.split(",")[0]?.trim() || request.headers.get("host")
  if (!host) return false

  const forwardedProto = request.headers.get("x-forwarded-proto")
  const proto =
    forwardedProto?.split(",")[0]?.trim() ||
    request.nextUrl.protocol.replace(/:$/, "")

  const expected = normalizeOrigin(`${proto}://${host}`)
  return expected !== null && normalizeOrigin(origin) === expected
}

/**
 * Drops the `Domain` attribute from an upstream `Set-Cookie`.
 *
 * Better Auth answers on the API host, so it can name that host explicitly. A
 * cookie that declares a domain the browser is not visiting is discarded, so
 * the attribute is removed and the cookie stays host-only for this app.
 */
function hostOnlyCookie(cookie: string): string {
  return cookie
    .split(";")
    .filter((part) => !/^\s*domain\s*=/i.test(part))
    .join(";")
}

async function proxyRequest(
  request: NextRequest,
  context: RouteContext
): Promise<Response> {
  const { path } = await context.params
  const target = targetUrl(path ?? [], request.nextUrl.search)

  if (!target) return problem(404, "not_found", "Not found", "Not found")

  if (!safeMethods.has(request.method) && !isSameOrigin(request)) {
    return problem(
      403,
      "cross_origin_request",
      "Cross-origin request rejected",
      "State-changing requests must come from this application."
    )
  }

  const headers = new Headers()
  for (const name of forwardedRequestHeaders) {
    const value = request.headers.get(name)
    if (value) headers.set(name, value)
  }

  let body: ArrayBuffer | undefined
  if (!safeMethods.has(request.method)) {
    const declaredLength = Number(request.headers.get("content-length") ?? "0")
    if (Number.isFinite(declaredLength) && declaredLength > maxBodyBytes) {
      return problem(
        413,
        "payload_too_large",
        "Request body too large",
        "The request body is larger than this service accepts."
      )
    }

    body = await request.arrayBuffer()
  }

  let upstream: Response
  try {
    upstream = await fetch(target, {
      method: request.method,
      headers,
      body: body && body.byteLength > 0 ? body : undefined,
      // A 3xx from the API is a real answer (payment redirects), not something
      // this proxy should follow.
      redirect: "manual",
      cache: "no-store",
      signal: request.signal,
    })
  } catch (error) {
    // The caller closing the chat stream is not a failure.
    if (request.signal.aborted) return new Response(null, { status: 499 })

    console.error(
      `[api-proxy] ${request.method} ${target.pathname} failed`,
      error
    )
    return problem(
      503,
      "upstream_unavailable",
      "Booking service unavailable",
      "The booking service could not be reached. Try again."
    )
  }

  const responseHeaders = new Headers()
  upstream.headers.forEach((value, key) => {
    const name = key.toLowerCase()
    if (hopByHopHeaders.has(name)) return
    // Copied individually below so multiple cookies survive.
    if (name === "set-cookie") return
    // `fetch` already decoded the body, so the upstream encoding and length no
    // longer describe it.
    if (name === "content-encoding" || name === "content-length") return

    responseHeaders.append(key, value)
  })

  for (const cookie of upstream.headers.getSetCookie()) {
    const value = hostOnlyCookie(cookie)
    if (value) responseHeaders.append("set-cookie", value)
  }

  // Proxies in front of this app must not buffer the assistant's token stream.
  if (responseHeaders.get("content-type")?.includes("text/event-stream")) {
    responseHeaders.set("x-accel-buffering", "no")
  }

  const bodiless =
    request.method === "HEAD" ||
    upstream.status === 204 ||
    upstream.status === 205 ||
    upstream.status === 304

  return new Response(bodiless ? null : upstream.body, {
    status: upstream.status,
    headers: responseHeaders,
  })
}

/** Every API call is per-user, so nothing here may be cached or prerendered. */
export const dynamic = "force-dynamic"
export const runtime = "nodejs"

export function GET(request: NextRequest, context: RouteContext) {
  return proxyRequest(request, context)
}

export function HEAD(request: NextRequest, context: RouteContext) {
  return proxyRequest(request, context)
}

export function OPTIONS(request: NextRequest, context: RouteContext) {
  return proxyRequest(request, context)
}

export function POST(request: NextRequest, context: RouteContext) {
  return proxyRequest(request, context)
}

export function PUT(request: NextRequest, context: RouteContext) {
  return proxyRequest(request, context)
}

export function PATCH(request: NextRequest, context: RouteContext) {
  return proxyRequest(request, context)
}

export function DELETE(request: NextRequest, context: RouteContext) {
  return proxyRequest(request, context)
}
