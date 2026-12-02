import { Check } from "lucide-react"

import { ConsultationForm } from "@/components/marketing/consultation-form"
import { Reveal } from "@/components/motion/reveal"

export function IntakePanel({
  eyebrow,
  title,
  description,
  asideTitle,
  asideDescription,
  points,
}: {
  eyebrow: string
  title: string
  description: string
  asideTitle: string
  asideDescription: string
  points: string[]
}) {
  return (
    <section
      id="request"
      className="scroll-mt-24 bg-brand-forest py-20 text-white lg:py-24"
    >
      <div className="mx-auto grid max-w-7xl gap-12 px-6 lg:grid-cols-12 lg:gap-16 lg:px-12">
        <Reveal className="lg:col-span-7">
          <p className="text-[11px] font-semibold tracking-[0.18em] text-brand-gold uppercase">
            {eyebrow}
          </p>
          <h2 className="mt-3 font-serif text-3xl tracking-tight sm:text-4xl">{title}</h2>
          <p className="mt-4 mb-8 max-w-2xl text-sm leading-relaxed text-emerald-100/75 sm:text-base">
            {description}
          </p>
          <ConsultationForm />
        </Reveal>
        <Reveal delay={0.14} className="lg:col-span-5 lg:mt-12">
          <aside className="h-fit rounded-3xl border border-white/10 bg-white/[0.06] p-7 transition-colors duration-300 hover:border-white/20 sm:p-9">
            <span
              aria-hidden
              className="mb-6 flex size-11 items-center justify-center rounded-full bg-brand-gold/15 text-brand-gold"
            >
              <Check className="size-5" />
            </span>
            <h3 className="font-serif text-2xl">{asideTitle}</h3>
            <p className="mt-3 text-sm leading-relaxed text-emerald-100/70">
              {asideDescription}
            </p>
            <ul className="mt-6 space-y-3 border-t border-white/10 pt-6 text-sm text-white/85">
              {points.map((point) => (
                <li key={point} className="flex gap-3">
                  <span
                    aria-hidden
                    className="mt-2 size-1.5 shrink-0 rounded-full bg-brand-gold"
                  />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </aside>
        </Reveal>
      </div>
    </section>
  )
}
