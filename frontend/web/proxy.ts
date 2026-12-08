import { NextResponse, type NextRequest } from "next/server"

import {
  canAccessDashboardPath,
  normalizeDashboardRole,
} from "./config/dashboard"
import { fetchSession } from "./lib/auth/session"

/** Better Auth's default cookie, with or without the `__Secure-` prefix. */
function hasSessionCookie(request: NextRequest): boolean {
  return request.cookies
    .getAll()
    .some((cookie) => cookie.name.includes("session_token"))
}

function signInRedirect(request: NextRequest): NextResponse {
  const url = new URL("/login", request.url)
  url.searchParams.set(
    "next",
    `${request.nextUrl.pathname}${request.nextUrl.search}`
  )
  return NextResponse.redirect(url)
}

/**
 * Guards signed-in areas before they render. The cookie is verified against
 * Better Auth, so an expired or forged cookie is rejected here as well as in
 * the dashboard layout. Sign-in is not matched, so there is no redirect loop.
 */
export async function proxy(request: NextRequest) {
  if (!hasSessionCookie(request)) return signInRedirect(request)

  const session = await fetchSession(request.headers.get("cookie") ?? "")
  if (!session) return signInRedirect(request)

  const role = normalizeDashboardRole(session.user.role)

  if (!canAccessDashboardPath(role, request.nextUrl.pathname)) {
    // Passenger account pages are not built yet; send them to the public site.
    const home = role === "Passenger" ? "/" : "/dashboard/admin"
    return NextResponse.redirect(new URL(home, request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/dashboard/:path*", "/account/:path*"],
}
