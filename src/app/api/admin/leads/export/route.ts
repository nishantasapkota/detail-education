import { NextResponse } from "next/server"

import { withErrorHandling } from "@/lib/api/response"
import { requireUser } from "@/lib/auth/session"
import { buildXlsxWorkbook } from "@/lib/xlsx"
import { logActivity } from "@/services/activity.service"
import { exportLeadsForExcel } from "@/services/lead.service"

const TZ = "Asia/Kathmandu"

function formatKathmanduDateTime(iso: string | null): string {
  if (!iso) return ""
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ""
  return new Intl.DateTimeFormat("en-GB", {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: TZ,
  }).format(date)
}

function todayStamp(): string {
  return new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: TZ,
  }).format(new Date())
}

/**
 * GET /api/admin/leads/export
 * Downloads filtered or all leads as an Excel (.xlsx) spreadsheet.
 */
export const GET = withErrorHandling(async (request: Request) => {
  const user = await requireUser("leads.manage")
  const url = new URL(request.url)
  const status = url.searchParams.get("status") ?? undefined
  const q = url.searchParams.get("q") ?? undefined
  const mine = url.searchParams.get("mine") === "1"

  const leads = await exportLeadsForExcel({
    status,
    q,
    mine,
    userId: user.id,
  })

  const buffer = buildXlsxWorkbook([
    {
      name: "Leads",
      columns: [
        { header: "Full Name", width: 24 },
        { header: "Phone", width: 18 },
        { header: "Email", width: 28 },
        { header: "Country", width: 18 },
        { header: "Study Level", width: 24 },
        { header: "Intake", width: 16 },
        { header: "Stage", width: 14 },
        { header: "Source", width: 14 },
        { header: "Enquiry Type", width: 16 },
        { header: "Campaign", width: 22 },
        { header: "Assigned Counsellor", width: 22 },
        { header: "Received (NPT)", width: 22 },
        { header: "Last Activity (NPT)", width: 22 },
        { header: "Auto-Delete On (NPT)", width: 22 },
        { header: "Staff Notes", width: 42 },
      ],
      rows: leads.map((lead) => [
        lead.fullName,
        lead.phone,
        lead.email ?? "",
        lead.country,
        lead.studyLevel,
        lead.intake,
        lead.status,
        lead.source,
        lead.enquiryType,
        lead.campaign,
        lead.assignedName ?? "Unassigned",
        formatKathmanduDateTime(lead.createdAt),
        formatKathmanduDateTime(lead.lastActivityAt),
        formatKathmanduDateTime(lead.autoDeleteAt),
        lead.notesSummary,
      ]),
    },
  ])

  const scopeLabel =
    status === "closed"
      ? "lost-and-enrolled"
      : status
        ? status.replace(/[^a-z0-9-]/gi, "")
        : mine
          ? "my-leads"
          : "all"
  const filename = `detail-leads-${scopeLabel}-${todayStamp()}.xlsx`

  await logActivity(user, {
    action: "exported",
    resource: "Lead",
    title: `${leads.length} lead${leads.length === 1 ? "" : "s"} (${scopeLabel})`,
    href: "/admin/leads",
  })

  return new NextResponse(new Uint8Array(buffer), {
    status: 200,
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Content-Length": String(buffer.byteLength),
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  })
})
