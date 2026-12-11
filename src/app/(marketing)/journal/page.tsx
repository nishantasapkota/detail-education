import type { Metadata } from "next"

import { JournalListing } from "@/components/journal/journal-listing"
import {
  getHomeContent,
  getInitialJournalDirectoryPage,
} from "@/services/content.service"

export async function generateMetadata(): Promise<Metadata> {
  const c = await getHomeContent()
  return { title: "Journal", description: c.journalIntro }
}

export default async function JournalPage() {
  const [content, initialData] = await Promise.all([
    getHomeContent(),
    getInitialJournalDirectoryPage("blog"),
  ])

  return (
    <JournalListing
      type="blog"
      kicker={content.journalKicker}
      title={content.journalTitle}
      intro={content.journalIntro}
      initialData={initialData}
    />
  )
}
