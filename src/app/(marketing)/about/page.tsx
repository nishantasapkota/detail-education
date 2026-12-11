import type { Metadata } from "next"

import { Accreditations } from "@/components/about/accreditations"
import { AboutHero } from "@/components/about/about-hero"
import { AboutPrinciples } from "@/components/about/about-principles"
import { AboutStory } from "@/components/about/about-story"
import { AboutTeam } from "@/components/about/about-team"
import { AboutVisit } from "@/components/about/about-visit"
import { CeoMessage } from "@/components/about/ceo-message"
import { DetailsLedger } from "@/components/about/details-ledger"
import { getAboutContent, getBusiness, getTeam } from "@/services/content.service"

export async function generateMetadata(): Promise<Metadata> {
  const c = await getAboutContent()
  return { title: c.seoTitle, description: c.seoDescription }
}

/** All copy is edited in Admin → Pages → About page; people come from Team. */
export default async function AboutPage() {
  const [c, business, team] = await Promise.all([
    getAboutContent(),
    getBusiness(),
    getTeam(),
  ])
  const featured = team.find((m) => m.featured && m.quote) ?? team.find((m) => m.quote)

  return (
    <>
      <AboutHero content={c} business={business} />

      {c.ledger.length > 0 && (
        <section
          aria-label="Checklist of details we handle"
          className="relative overflow-hidden bg-[#f5f1e8] pt-24 pb-20 lg:pt-28 lg:pb-28"
        >
          <div className="relative mx-auto max-w-7xl px-6 lg:px-12">
            <DetailsLedger caption={c.ledgerCaption} items={c.ledger} />
          </div>
        </section>
      )}

      <AboutStory content={c} featured={featured} />

      <AboutPrinciples title={c.principlesTitle} principles={c.principles} />

      <CeoMessage content={c} />

      <AboutTeam title={c.teamTitle} intro={c.teamIntro} team={team} />

      <Accreditations items={business.accreditations ?? []} />
      <AboutVisit content={c} business={business} />
    </>
  )
}
