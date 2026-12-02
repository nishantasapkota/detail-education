import type { Metadata } from "next"

import { IntakePanel } from "@/components/marketing/intake-panel"
import { MarketingPageHero } from "@/components/marketing/page-hero"
import { Reveal } from "@/components/motion/reveal"

export const metadata: Metadata = {
  title: "Student counselling",
  description:
    "Get one-to-one guidance on study abroad destinations, university selection and application planning.",
}

export default function StudentCounselingPage() {
  return (
    <>
      <MarketingPageHero
        eyebrow="One-to-one counselling"
        title={
          <>
            A plan that begins <em className="text-brand-gold">with you.</em>
          </>
        }
        description="Personal guidance for students and families deciding where to study, what to prepare and when to take the next step."
      />
      <section className="bg-brand-cream/60 py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-12">
          <Reveal y={20} className="max-w-2xl">
            <p className="text-[11px] font-semibold tracking-[0.18em] text-amber-700 uppercase">
              A useful first meeting
            </p>
            <h2 className="mt-3 font-serif text-3xl tracking-tight text-brand-forest sm:text-4xl">
              Make room for the full picture.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-brand-muted sm:text-base">
              Your academic background, family budget, timing and long-term goals all
              matter. We take time to understand them before we suggest a route.
            </p>
          </Reveal>
          <Reveal stagger={0.09} y={22} className="mt-9 grid gap-4 md:grid-cols-3">
            {[
              ["Listen", "Start with your goals, questions and family priorities."],
              ["Compare", "Look at destinations, programmes, costs and requirements."],
              ["Plan", "Leave with a practical list of next steps and useful dates."],
            ].map(([title, body], index) => (
              <article
                key={title}
                className="rounded-2xl border border-brand-border bg-white p-6 transition-colors duration-200 hover:border-brand-gold/50"
              >
                <span className="font-mono text-xs text-amber-700">0{index + 1}</span>
                <h3 className="mt-3 font-serif text-2xl text-brand-forest">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-brand-muted">{body}</p>
              </article>
            ))}
          </Reveal>
        </div>
      </section>
      <IntakePanel
        eyebrow="Request a counselling session"
        title="Let’s make your next step clearer."
        description="Share a little about your plans and a counsellor will follow up on WhatsApp within one working day."
        asideTitle="Students and parents welcome"
        asideDescription="You can bring your family to the first meeting and ask every question that is on your mind."
        points={[
          "No pressure to choose a destination",
          "Clear discussion of costs and deadlines",
          "One counsellor to follow through",
        ]}
      />
    </>
  )
}
