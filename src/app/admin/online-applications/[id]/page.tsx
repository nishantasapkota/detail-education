import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { ApplicationWorkspace } from "@/components/admin/applications/application-workspace"
import { formatDate, PageHeader, StatusPill } from "@/components/admin/page-parts"
import { AppError } from "@/lib/api/errors"
import { requireUserOrRedirect } from "@/lib/auth/session"
import { getApplication } from "@/services/application.service"
import { listAssignableStaff } from "@/services/staff.service"

export const metadata: Metadata = { title: "Online Application" }

export default async function AdminOnlineApplicationDetailPage({
  params,
}: PageProps<"/admin/online-applications/[id]">) {
  await requireUserOrRedirect("applications.manage")
  const { id } = await params
  const [application, staff] = await Promise.all([
    getApplication(id).catch((e: unknown) => {
      if (e instanceof AppError && e.code === "NOT_FOUND") notFound()
      throw e
    }),
    listAssignableStaff(),
  ])

  return (
    <>
      <PageHeader
        title={application.fullName}
        description={`Submitted ${formatDate(application.createdAt, true)} · ${application.documents.length} document${application.documents.length === 1 ? "" : "s"}`}
        back={{ href: "/admin/online-applications", label: "Online Application" }}
        badge={<StatusPill status={application.status} />}
      />
      <ApplicationWorkspace application={application} staff={staff} />
    </>
  )
}
