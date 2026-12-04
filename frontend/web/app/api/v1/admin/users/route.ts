import type { NextRequest } from "next/server"

export const runtime = "nodejs"

const backendOrigin = process.env.BACKEND_URL ?? "http://localhost:5000"

/**
 * Server-side proxy for the Admin users list. The browser calls this origin so
 * the session cookie stays first-party; the backend still enforces the Admin
 * role on the forwarded request.
 */
export async function GET(request: NextRequest): Promise<Response> {
  const incomingUrl = new URL(request.url)
  const targetUrl = new URL(
    `/api/v1/admin/users${incomingUrl.search}`,
    backendOrigin
  )

  const headers = new Headers()
  const cookie = request.headers.get("cookie")
  if (cookie) headers.set("cookie", cookie)
  headers.set("accept", "application/json")

  const backendResponse = await fetch(targetUrl, {
    method: "GET",
    headers,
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
