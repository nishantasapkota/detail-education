import type { Metadata } from "next"

import { JournalListing } from "@/components/journal/journal-listing"
import { getInitialJournalDirectoryPage } from "@/services/content.service"

const intro =
  "Checklists and reference material on visas, applications, costs and getting ready to go."

export const metadata: Metadata = { title: "Study abroad guides", description: intro }

export default async function GuidesPage() {
  const initialData = await getInitialJournalDirectoryPage("guide")

  return (
    <JournalListing
      type="guide"
      kicker="Reference library"
      title="Study abroad guides"
      intro={intro}
      initialData={initialData}
    />
  )
}
