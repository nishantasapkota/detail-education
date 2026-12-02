import type { NextRequest } from "next/server"

import { AppError } from "@/lib/api/errors"
import { ok, withErrorHandling } from "@/lib/api/response"
import { visaQuerySchema } from "@/lib/validations/visa"
import { getVisaDirectoryPage } from "@/services/content.service"

/** GET /api/visas?country=&page= — server-filtered visa grant cards for the Fancybox gallery. */
export const GET = withErrorHandling(async (request: NextRequest) => {
  const query = visaQuerySchema.safeParse(
    Object.fromEntries(request.nextUrl.searchParams)
  )
  if (!query.success) throw AppError.fromZod(query.error, "Invalid visa query")

  return ok(await getVisaDirectoryPage(query.data), {
    headers: { "Cache-Control": "no-store" },
  })
})
