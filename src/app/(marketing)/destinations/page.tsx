import type { Metadata } from "next"

import { DestinationDirectory } from "@/components/marketing/destination-directory"
import { MarketingPageHero } from "@/components/marketing/page-hero"
import { PageCta } from "@/components/marketing/page-cta"
import { listDestinations } from "@/services/destination.service"

export const metadata: Metadata = {
  title: "Study destinations",
  description:
    "Compare study destinations and find a university pathway that fits your plans.",
}

export default async function DestinationsPage() {
  const { tabs, items: destinations } = await listDestinations()

  return (
    <>
      <MarketingPageHero
        eyebrow="Study destinations"
        title={
          <>
            Choose a place that fits <em className="text-brand-gold">your plans.</em>
          </>
        }
        description="Compare countries, intakes, study options and post-study pathways with a counsellor who knows your priorities."
      />
      <DestinationDirectory destinations={destinations} tabs={tabs} />
      <PageCta
        eyebrow="Compare with care"
        title="The right country depends on your whole picture."
        description="We can talk through tuition, living costs, timelines and your goals before you settle on a destination."
        action="Talk through my options"
      />
    </>
  )
}
