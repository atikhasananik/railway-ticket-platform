import type { NextRequest } from "next/server"

export const runtime = "nodejs"

const backendOrigin = process.env.BACKEND_URL ?? "http://localhost:5000"

/**
 * Server-side proxy for Better Auth. The browser talks to `/api/v1/auth/*` on
 * this origin, which keeps the session cookie first-party and avoids CORS.
 */
async function handle(request: NextRequest): Promise<Response> {
  const incomingUrl = new URL(request.url)
  const targetUrl = new URL(
    `${incomingUrl.pathname}${incomingUrl.search}`,
    backendOrigin
  )

  const headers = new Headers(request.headers)
  headers.delete("host")
  headers.delete("content-length")
  headers.delete("connection")

  if (!headers.has("x-forwarded-for")) {
    headers.set(
      "x-forwarded-for",
      request.headers.get("x-real-ip") ?? "127.0.0.1"
    )
  }

  const init: RequestInit = {
    method: request.method,
    headers,
    redirect: "manual",
  }

  if (request.method !== "GET" && request.method !== "HEAD") {
    init.body = await request.arrayBuffer()
  }

  const backendResponse = await fetch(targetUrl, init)

  const responseHeaders = new Headers()
  backendResponse.headers.forEach((value, key) => {
    if (key === "set-cookie") return
    if (key.startsWith("access-control-")) return
    if (
      ["content-encoding", "content-length", "transfer-encoding"].includes(key)
    ) {
      return
    }
    responseHeaders.set(key, value)
  })

  for (const cookie of backendResponse.headers.getSetCookie()) {
    responseHeaders.append("set-cookie", cookie)
  }

  return new Response(backendResponse.body, {
    status: backendResponse.status,
    headers: responseHeaders,
  })
}

export const GET = handle
export const POST = handle
export const PUT = handle
export const PATCH = handle
export const DELETE = handle
export const HEAD = handle
export const OPTIONS = handle
