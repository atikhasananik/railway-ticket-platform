import type { NextRequest } from "next/server"

import { proxyBackendRequest } from "@/lib/backend-proxy"

export const runtime = "nodejs"

/**
 * Server-side proxy for the Admin users list. The browser calls this origin so
 * the session cookie stays first-party; the backend still enforces the Admin
 * role on the forwarded request.
 */
export async function GET(request: NextRequest): Promise<Response> {
  return proxyBackendRequest(request, "/api/v1/admin/users")
}
