import type { NextRequest } from "next/server"

import { AppError } from "@/lib/api/errors"
import { ok, withErrorHandling } from "@/lib/api/response"
import { journalQuerySchema } from "@/lib/validations/journal"
import { getJournalDirectoryPage } from "@/services/content.service"

/** GET /api/journal?q=&category=&year=&page= — server-filtered journal cards. */
export const GET = withErrorHandling(async (request: NextRequest) => {
  const query = journalQuerySchema.safeParse(
    Object.fromEntries(request.nextUrl.searchParams)
  )
  if (!query.success) throw AppError.fromZod(query.error, "Invalid journal query")

  return ok(await getJournalDirectoryPage(query.data), {
    headers: { "Cache-Control": "no-store" },
  })
})
