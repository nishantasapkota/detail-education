import Link from "next/link"

import { Reveal } from "@/components/motion/reveal"

export function MarketingPageHero({
  eyebrow,
  breadcrumbLabel,
  title,
  description,
}: {
  eyebrow: string
  breadcrumbLabel?: string
  title: React.ReactNode
  description: string
}) {
  return (
    <header className="relative isolate overflow-hidden bg-brand-forest text-white">
      <div aria-hidden className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-36 right-[-8%] size-[30rem] animate-breathe rounded-full bg-brand-gold/10 blur-3xl motion-reduce:animate-none" />
        <div className="absolute -bottom-48 left-[-8%] size-[28rem] rounded-full bg-brand-forest-mid/50 blur-3xl" />
        <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-brand-gold/60 to-transparent" />
      </div>
      <div className="relative mx-auto max-w-7xl px-6 pt-12 pb-16 lg:px-12 lg:pt-16 lg:pb-20">
        <Reveal y={12}>
          <nav aria-label="Breadcrumb" className="text-xs text-emerald-100/65">
            <Link href="/" className="transition-colors hover:text-white">
              Home
            </Link>
            <span aria-hidden className="mx-2 text-brand-gold">
              /
            </span>
            <span>{breadcrumbLabel ?? eyebrow}</span>
          </nav>
        </Reveal>
        <Reveal stagger={0.09} y={22} delay={0.06} className="mt-10 max-w-4xl">
          <p className="text-[11px] font-semibold tracking-[0.18em] text-brand-gold uppercase">
            {eyebrow}
          </p>
          <h1 className="mt-4 font-serif text-4xl leading-[1.08] tracking-tight text-balance sm:text-5xl lg:text-6xl">
            {title}
          </h1>
          <p className="mt-5 max-w-2xl text-sm leading-relaxed text-emerald-100/75 sm:text-base">
            {description}
          </p>
        </Reveal>
      </div>
    </header>
  )
}
