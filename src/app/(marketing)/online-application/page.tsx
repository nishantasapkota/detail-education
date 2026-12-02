import type { Metadata } from "next"

import { IntakePanel } from "@/components/marketing/intake-panel"
import { MarketingPageHero } from "@/components/marketing/page-hero"
import { Reveal } from "@/components/motion/reveal"

export const metadata: Metadata = {
  title: "Start your study abroad application",
  description:
    "Start a conversation with Detail about your study abroad application and the documents you will need.",
}

export default function OnlineApplicationPage() {
  return (
    <>
      <MarketingPageHero
        eyebrow="Application support"
        title={
          <>
            Your application, <em className="text-brand-gold">one step at a time.</em>
          </>
        }
        description="Start with your study plan. We’ll help you understand university requirements, deadlines and the documents to prepare."
      />
      <section className="bg-white py-14 lg:py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-12">
          <Reveal y={18}>
            <p className="max-w-2xl text-sm leading-relaxed text-brand-muted sm:text-base">
              This first form connects you with a counsellor. Once you have discussed your
              options, they’ll share a checklist and explain how to submit any private
              documents securely.
            </p>
          </Reveal>
          <Reveal stagger={0.08} y={22} className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              "Share your study level and preferred country",
              "Discuss suitable courses and universities",
              "Review deadlines and document requirements",
              "Prepare your application with your counsellor",
            ].map((step, index) => (
              <div
                key={step}
                className="rounded-2xl border border-brand-border bg-brand-cream/60 p-5 transition-colors duration-200 hover:border-brand-gold/50"
              >
                <span className="font-mono text-xs text-amber-700">STEP {index + 1}</span>
                <p className="mt-3 text-sm leading-relaxed font-medium text-brand-forest">
                  {step}
                </p>
              </div>
            ))}
          </Reveal>
        </div>
      </section>
      <IntakePanel
        eyebrow="Start an application conversation"
        title="Tell us what you’re aiming for."
        description="A counsellor will contact you on WhatsApp within one working day to understand your plans and arrange a first session."
        asideTitle="Before you begin"
        asideDescription="You do not need to upload documents here. We’ll first confirm what you need and explain a safe way to share it."
        points={[
          "Choose a preferred destination",
          "Tell us your intended study level",
          "Keep your phone nearby for our reply",
        ]}
      />
    </>
  )
}
