import type { NextRequest } from "next/server"

import { AppError } from "@/lib/api/errors"
import { ok, withErrorHandling } from "@/lib/api/response"
import { universityQuerySchema } from "@/lib/validations/university"
import { getUniversityDirectoryPage } from "@/services/content.service"

/** GET /api/universities?q=&country=&type=&scholarship=&page= — server-filtered universities. */
export const GET = withErrorHandling(async (request: NextRequest) => {
  const query = universityQuerySchema.safeParse(
    Object.fromEntries(request.nextUrl.searchParams)
  )
  if (!query.success) throw AppError.fromZod(query.error, "Invalid universities query")

  return ok(await getUniversityDirectoryPage(query.data), {
    headers: { "Cache-Control": "no-store" },
  })
})
