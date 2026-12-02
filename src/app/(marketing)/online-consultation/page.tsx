import type { Metadata } from "next"

import { IntakePanel } from "@/components/marketing/intake-panel"
import { MarketingPageHero } from "@/components/marketing/page-hero"
import { Reveal } from "@/components/motion/reveal"

export const metadata: Metadata = {
  title: "Free study abroad consultation",
  description:
    "Request a free study abroad counselling session with Detail Education Consultancy in Kathmandu.",
}

export default function OnlineConsultationPage() {
  return (
    <>
      <MarketingPageHero
        eyebrow="Free consultation"
        title={
          <>
            Start with a <em className="text-brand-gold">conversation.</em>
          </>
        }
        description="Meet online or in our Kathmandu office to talk about your goals, options and the questions your family is weighing."
      />
      <section className="bg-white py-14 lg:py-20">
        <Reveal stagger={0.09} y={22} className="mx-auto grid max-w-7xl gap-5 px-6 md:grid-cols-3 lg:px-12">
          {[
            [
              "01",
              "Tell us what matters",
              "Share your study level, preferred destination and rough timeline.",
            ],
            [
              "02",
              "Talk through your options",
              "A counsellor helps you see the practical choices and trade-offs.",
            ],
            [
              "03",
              "Leave with a next step",
              "You’ll know what information or documents to gather next.",
            ],
          ].map(([number, title, body]) => (
            <article
              key={number}
              className="rounded-2xl border border-brand-border bg-brand-cream/60 p-6 transition-colors duration-200 hover:border-brand-gold/50"
            >
              <span className="font-mono text-xs text-amber-700">{number}</span>
              <h2 className="mt-4 font-serif text-2xl text-brand-forest">{title}</h2>
              <p className="mt-3 text-sm leading-relaxed text-brand-muted">{body}</p>
            </article>
          ))}
        </Reveal>
      </section>
      <IntakePanel
        eyebrow="Arrange a session"
        title="Let’s find a time to talk."
        description="Leave your contact details and a counsellor will reach you on WhatsApp within one working day."
        asideTitle="What we can cover"
        asideDescription="There is no pressure to decide during the first session. Bring your questions and we’ll take them one at a time."
        points={[
          "Destination and course fit",
          "Budget and scholarship questions",
          "Test preparation and application timing",
        ]}
      />
    </>
  )
}
