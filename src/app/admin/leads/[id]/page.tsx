import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { LeadContactCard } from "@/components/admin/leads/lead-contact-card"
import { LeadWorkspace } from "@/components/admin/leads/lead-workspace"
import { formatDate, PageHeader, StatusPill } from "@/components/admin/page-parts"
import { AppError } from "@/lib/api/errors"
import { requireUserOrRedirect } from "@/lib/auth/session"
import { getLead } from "@/services/lead.service"
import { listAssignableStaff } from "@/services/staff.service"

export const metadata: Metadata = { title: "Lead" }

export default async function LeadPage({ params }: PageProps<"/admin/leads/[id]">) {
  await requireUserOrRedirect("leads.manage")
  const { id } = await params
  const [lead, staff] = await Promise.all([
    getLead(id).catch((e: unknown) => {
      if (e instanceof AppError && e.code === "NOT_FOUND") notFound()
      throw e
    }),
    listAssignableStaff(),
  ])

  return (
    <>
      <PageHeader
        title={lead.fullName}
        description={`Received ${formatDate(lead.createdAt, true)} via ${lead.source}`}
        back={{ href: "/admin/leads", label: "Leads" }}
        badge={<StatusPill status={lead.status} />}
      />
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <LeadWorkspace lead={lead} staff={staff} />
        <LeadContactCard lead={lead} />
      </div>
    </>
  )
}
