import type { Metadata } from "next"

import { SingletonForm } from "@/components/admin/cms/singleton-form"
import { groupTabsForPath } from "@/components/admin/nav"
import {
  formatDate,
  PageHeader,
  SectionTabs,
} from "@/components/admin/page-parts"
import { requireUserOrRedirect } from "@/lib/auth/session"
import { business } from "@/lib/cms/singletons"
import { readSingleton } from "@/services/singleton.service"

export const metadata: Metadata = { title: "Business details" }

export default async function BusinessPage() {
  const user = await requireUserOrRedirect(business.permission)
  const { values, updatedAt, updatedByName } = await readSingleton(business)
  const tabs = groupTabsForPath("/admin/business", user.role)

  return (
    <>
      <PageHeader
        title="Business details"
        description={
          updatedAt
            ? `Last edited ${formatDate(updatedAt, true)}${updatedByName ? ` by ${updatedByName}` : ""}`
            : business.description
        }
      />
      <SectionTabs items={tabs} activeHref="/admin/business" />
      <SingletonForm singletonKey="business" values={values} />
    </>
  )
}
