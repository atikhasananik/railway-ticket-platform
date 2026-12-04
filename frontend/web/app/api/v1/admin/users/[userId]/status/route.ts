import type { NextRequest } from "next/server"

import { proxyBackendRequest } from "@/lib/backend-proxy"

export const runtime = "nodejs"

type RouteContext = {
  params: Promise<{ userId: string }>
}

export async function PATCH(
  request: NextRequest,
  context: RouteContext
): Promise<Response> {
  const { userId } = await context.params

  return proxyBackendRequest(
    request,
    `/api/v1/admin/users/${encodeURIComponent(userId)}/status`
  )
}
