import type { NextRequest } from "next/server"

import { AppError } from "@/lib/api/errors"
import { ok, withErrorHandling } from "@/lib/api/response"
import { courseQuerySchema } from "@/lib/validations/course"
import { getCourseDirectoryPage } from "@/services/content.service"

/** GET /api/courses?q=&field=&destination=&page= — server-filtered course cards. */
export const GET = withErrorHandling(async (request: NextRequest) => {
  const query = courseQuerySchema.safeParse(
    Object.fromEntries(request.nextUrl.searchParams)
  )
  if (!query.success) throw AppError.fromZod(query.error, "Invalid courses query")

  return ok(await getCourseDirectoryPage(query.data), {
    headers: { "Cache-Control": "no-store" },
  })
})
