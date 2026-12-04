import type { NextRequest } from "next/server"

const backendOrigin = process.env.BACKEND_URL ?? "http://localhost:5000"

/**
 * Forwards a first-party browser request to the Express API while keeping the
 * session cookie first-party. The backend still re-checks authentication and
 * authorisation on every forwarded request.
 */
export async function proxyBackendRequest(
  request: NextRequest,
  path: string
): Promise<Response> {
  const targetUrl = new URL(path, backendOrigin)
  targetUrl.search = new URL(request.url).search

  const headers = new Headers()
  const cookie = request.headers.get("cookie")
  if (cookie) headers.set("cookie", cookie)

  const contentType = request.headers.get("content-type")
  if (contentType) headers.set("content-type", contentType)

  headers.set("accept", "application/json")

  const method = request.method.toUpperCase()
  const body =
    method === "GET" || method === "HEAD" ? undefined : await request.text()

  const backendResponse = await fetch(targetUrl, {
    method,
    headers,
    body,
    cache: "no-store",
    redirect: "manual",
  })

  const responseHeaders = new Headers()
  backendResponse.headers.forEach((value, key) => {
    if (key.startsWith("access-control-")) return
    if (
      ["content-encoding", "content-length", "transfer-encoding"].includes(key)
    ) {
      return
    }
    responseHeaders.set(key, value)
  })

  return new Response(backendResponse.body, {
    status: backendResponse.status,
    headers: responseHeaders,
  })
}
