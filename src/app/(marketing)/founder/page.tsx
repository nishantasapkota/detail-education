import type { Metadata } from "next"

import { MarketingPageHero } from "@/components/marketing/page-hero"
import { PageCta } from "@/components/marketing/page-cta"
import { Reveal } from "@/components/motion/reveal"
import { getAboutContent } from "@/services/content.service"

export const metadata: Metadata = {
  title: "A message from our founder",
  description:
    "Read why Detail Education Consultancy takes a personal, careful approach to study abroad guidance.",
}

export default async function FounderPage() {
  const content = await getAboutContent()
  const paragraphs = content.ceoMessage
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
  const name = content.ceoName.startsWith("[") ? "" : content.ceoName

  return (
    <>
      <MarketingPageHero
        eyebrow="A note from our founder"
        title={
          <>
            A personal word on <em className="text-brand-gold">careful guidance.</em>
          </>
        }
        description="The reason Detail stays small is simple: important choices deserve time, clear answers and a person who follows through."
      />
      <article className="bg-brand-cream/60 py-16 lg:py-24">
        <Reveal stagger={0.09} y={20} className="mx-auto max-w-3xl px-6 lg:px-12">
          <p className="font-serif text-2xl text-brand-forest">{content.ceoGreeting}</p>
          <div className="mt-8 space-y-6 font-serif text-lg leading-[1.8] text-brand-charcoal sm:text-xl">
            {paragraphs.map((paragraph, index) => (
              <p key={`${index}-${paragraph.slice(0, 16)}`}>{paragraph}</p>
            ))}
          </div>
          <div className="mt-10 border-t border-brand-forest/15 pt-6">
            <p className="font-serif text-xl text-brand-forest">{content.ceoSignoff}</p>
            {name && <p className="mt-2 font-semibold text-brand-charcoal">{name}</p>}
            <p className="mt-1 text-sm text-brand-muted">{content.ceoRole}</p>
          </div>
        </Reveal>
      </article>
      <PageCta
        title="We’d be glad to hear your questions."
        description="Our team will take time to understand your plans and help you work out a next step."
        action="Meet the team"
        href="/about#team"
      />
    </>
  )
}
