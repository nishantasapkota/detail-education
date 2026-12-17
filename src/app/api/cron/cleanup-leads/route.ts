import { timingSafeEqual } from "node:crypto"
import { NextResponse } from "next/server"

import { withErrorHandling } from "@/lib/api/response"
import { requireUser } from "@/lib/auth/session"
import { purgeExpiredClosedLeads } from "@/services/lead.service"

function hasValidCronSecret(request: Request): boolean {
  const expected = process.env.CRON_SECRET
  if (!expected) return false
  const auth = request.headers.get("authorization") ?? ""
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : ""
  if (!token || token.length !== expected.length) return false
  return timingSafeEqual(Buffer.from(token), Buffer.from(expected))
}

/**
 * GET /api/cron/cleanup-leads
 * Purges lost & enrolled (converted) leads older than 7 days and ensures MongoDB TTL indexes.
 * Callable by Vercel Cron (with CRON_SECRET) or authenticated staff with leads.manage.
 */
export const GET = withErrorHandling(async (request: Request) => {
  if (!hasValidCronSecret(request)) {
    await requireUser("leads.manage")
  }
  const result = await purgeExpiredClosedLeads(true)
  return NextResponse.json(
    { success: true, data: result },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  )
})
