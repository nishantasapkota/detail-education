import type { Metadata } from "next"

import { groupTabsForPath } from "@/components/admin/nav"
import { PageHeader, SectionTabs } from "@/components/admin/page-parts"
import { AddStaffButton, StaffManager } from "@/components/admin/staff/staff-manager"
import { requireUserOrRedirect } from "@/lib/auth/session"
import { listStaff } from "@/services/staff.service"

export const metadata: Metadata = { title: "Staff & access" }

export default async function StaffPage() {
  const me = await requireUserOrRedirect("users.manage")
  const staff = await listStaff()
  const tabs = groupTabsForPath("/admin/staff", me.role)

  return (
    <>
      <PageHeader
        title="Staff & access"
        description="Manage who can sign in to the admin console and what permissions each role has."
        badge={
          <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium tabular-nums text-muted-foreground">
            {staff.length}
          </span>
        }
        actions={<AddStaffButton />}
      />
      <SectionTabs items={tabs} activeHref="/admin/staff" />
      <StaffManager staff={staff} meId={me.id} />
    </>
  )
}
