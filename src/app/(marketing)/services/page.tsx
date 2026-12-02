import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { GoldButton } from "@/components/marketing/gold-button"
import { PageCta } from "@/components/marketing/page-cta"
import { Reveal } from "@/components/motion/reveal"
import { ServicesDirectory } from "@/components/services/services-directory"
import {
  getInitialServiceDirectoryPage,
  getProcessSteps,
} from "@/services/content.service"

export const metadata: Metadata = {
  title: "Study Abroad Services",
  description:
    "Explore Detail Education Consultancy's study abroad services: career counseling, university and course selection, application assistance, test prep, visa guidance, and pre- and post-arrival support.",
}

export default async function ServicesPage() {
  const [initialData, processSteps] = await Promise.all([
    getInitialServiceDirectoryPage(),
    getProcessSteps(),
  ])

  return (
    <>
      {/* Editorial Forest Hero */}
      <header className="relative isolate overflow-hidden bg-brand-forest text-[#f5f1e8]">
        <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -top-36 right-[-6%] size-[32rem] animate-breathe rounded-full bg-brand-gold/12 blur-3xl motion-reduce:animate-none" />
          <div className="absolute -bottom-48 left-[-8%] size-[28rem] rounded-full bg-brand-forest-mid/55 blur-3xl" />
          <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-brand-gold/55 to-transparent" />
        </div>

        <div className="relative mx-auto max-w-7xl px-6 pt-12 pb-16 lg:px-12 lg:pt-16 lg:pb-24">
          <Reveal y={12}>
            <nav aria-label="Breadcrumb" className="text-xs text-emerald-100/70">
              <Link href="/" className="transition-colors hover:text-white">
                Home
              </Link>
              <span aria-hidden className="mx-2 text-brand-gold">
                /
              </span>
              <span aria-current="page" className="font-medium text-[#f5f1e8]">
                Services
              </span>
            </nav>
          </Reveal>

          <div className="mt-10 grid items-end gap-10 lg:grid-cols-12">
            <Reveal stagger={0.09} y={22} delay={0.06} className="lg:col-span-8">
              <p className="inline-flex items-center gap-3 text-[11px] font-semibold tracking-[0.2em] text-brand-gold uppercase">
                <span aria-hidden className="h-px w-8 bg-brand-gold/75" />
                End-to-end student advisory
              </p>
              <h1 className="mt-5 font-serif text-4xl leading-[1.06] tracking-tight text-balance sm:text-5xl lg:text-6xl">
                Every stage of studying abroad,{" "}
                <em className="font-medium text-brand-gold italic">handled in detail.</em>
              </h1>
              <p className="mt-6 max-w-2xl text-base leading-relaxed text-emerald-100/80 sm:text-lg">
                From career clarity and university shortlisting to SOP review, test
                preparation, visa readiness, and post-arrival care—one dedicated
                counsellor walks beside you and your family.
              </p>
            </Reveal>

            <Reveal
              delay={0.16}
              y={20}
              className="flex flex-col items-start gap-5 border-t border-white/12 pt-6 lg:col-span-4 lg:items-end lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8 lg:text-right"
            >
              <div>
                <p className="font-serif text-4xl leading-none font-medium text-brand-gold tabular-nums">
                  {String(initialData.totalAll).padStart(2, "0")}
                </p>
                <p className="mt-1.5 text-xs tracking-wide text-emerald-100/75">
                  Dedicated study abroad services
                </p>
              </div>
              <GoldButton href="/#consultation" size="sm">
                Book free counselling
              </GoldButton>
            </Reveal>
          </div>
        </div>
      </header>

      {/* Main CMS Services Catalog */}
      <section className="bg-[#f5f1e8] py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-6 lg:px-12">
          {initialData.totalAll === 0 ? (
            <div className="rounded-2xl border border-brand-forest/12 bg-[#fdfbf7] p-10 text-center">
              <p className="font-serif text-2xl text-brand-forest">
                Our services directory is being updated.
              </p>
              <p className="mx-auto mt-2 max-w-md text-sm text-brand-muted">
                Reach out to our counsellors in Kathmandu and we will walk you through the
                next practical steps for your study plan.
              </p>
              <div className="mt-6">
                <GoldButton href="/#consultation" size="sm">
                  Speak with a counsellor
                </GoldButton>
              </div>
            </div>
          ) : (
            <ServicesDirectory initialData={initialData} />
          )}
        </div>
      </section>

      {/* How the Services Connect: 5-Step Journey Strip */}
      {processSteps.length > 0 && (
        <section
          aria-labelledby="services-process-heading"
          className="bg-white py-20 lg:py-24"
        >
          <div className="mx-auto max-w-7xl px-6 lg:px-12">
            <Reveal y={20} className="flex flex-col justify-between gap-4 border-b border-brand-forest/12 pb-8 sm:flex-row sm:items-end">
              <div>
                <p className="inline-flex items-center gap-3 text-[11px] font-semibold tracking-[0.2em] text-amber-800 uppercase">
                  <span aria-hidden className="h-px w-8 bg-brand-gold" />
                  How it fits together
                </p>
                <h2
                  id="services-process-heading"
                  className="mt-4 font-serif text-3xl tracking-tight text-brand-forest sm:text-4xl"
                >
                  Five quiet, confident steps from Kathmandu to campus.
                </h2>
              </div>
              <Link
                href="/about"
                className="group inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2 text-sm font-semibold text-brand-forest transition-colors hover:text-amber-800"
              >
                Read how we work
                <ArrowRight
                  aria-hidden
                  className="size-4 transition-transform duration-200 group-hover:translate-x-1"
                />
              </Link>
            </Reveal>

            <Reveal
              stagger={0.07}
              className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-5"
            >
              {processSteps.map((step, index) => (
                <div
                  key={step.slug}
                  className="border-t-2 border-brand-forest/15 pt-5 transition-colors duration-200 hover:border-brand-gold"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-serif text-lg font-medium text-brand-forest tabular-nums">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    {step.stage && (
                      <span className="font-mono text-[10px] tracking-[0.14em] text-brand-muted uppercase">
                        {step.stage}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-3 font-serif text-xl text-brand-forest">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-brand-muted">
                    {step.summary}
                  </p>
                </div>
              ))}
            </Reveal>
          </div>
        </section>
      )}

      <PageCta
        title="Not sure which service you need first?"
        description="Tell us where you are in your plans. Your first conversation is free, and parents are always welcome."
        action="Book free counselling"
        href="/#consultation"
      />
    </>
  )
}
