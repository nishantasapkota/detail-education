import type { NextRequest } from "next/server"

import { AppError } from "@/lib/api/errors"
import { ok, withErrorHandling } from "@/lib/api/response"
import { serviceQuerySchema } from "@/lib/validations/service"
import { getServiceDirectoryPage } from "@/services/content.service"

/** GET /api/services?q=&category=&page= — server-filtered service cards. */
export const GET = withErrorHandling(async (request: NextRequest) => {
  const query = serviceQuerySchema.safeParse(
    Object.fromEntries(request.nextUrl.searchParams)
  )
  if (!query.success) throw AppError.fromZod(query.error, "Invalid services query")

  return ok(await getServiceDirectoryPage(query.data), {
    headers: { "Cache-Control": "no-store" },
  })
})
