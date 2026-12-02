import { GoldButton } from "@/components/marketing/gold-button"
import { Reveal } from "@/components/motion/reveal"

export function PageCta({
  eyebrow = "A good next step",
  title,
  description,
  action = "Book a free conversation",
  href = "/online-consultation",
}: {
  eyebrow?: string
  title: string
  description: string
  action?: string
  href?: string
}) {
  return (
    <section className="bg-brand-cream px-6 py-16 lg:px-12 lg:py-20">
      <Reveal className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-7 rounded-3xl bg-brand-forest p-8 text-white shadow-xl shadow-brand-forest/10 sm:p-10 lg:flex-row lg:items-center lg:justify-between lg:p-12">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold tracking-[0.18em] text-brand-gold uppercase">
              {eyebrow}
            </p>
            <h2 className="mt-3 font-serif text-3xl tracking-tight sm:text-4xl">{title}</h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-emerald-100/75 sm:text-base">
              {description}
            </p>
          </div>
          <GoldButton href={href}>{action}</GoldButton>
        </div>
      </Reveal>
    </section>
  )
}
