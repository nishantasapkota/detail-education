import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { MarketingPageHero } from "@/components/marketing/page-hero"
import { PageCta } from "@/components/marketing/page-cta"
import { getServices } from "@/services/content.service"

export const metadata: Metadata = {
  title: "Study abroad services",
  description:
    "See how Detail supports students from their first conversation through visa preparation and departure.",
}

export default async function ServicesPage() {
  const services = await getServices()

  return (
    <>
      <MarketingPageHero
        eyebrow="How we help"
        title={
          <>
            Support for the steps <em className="text-brand-gold">ahead.</em>
          </>
        }
        description="One counsellor stays with you through the choices, paperwork and preparation that make a study abroad plan real."
      />
      <section className="bg-brand-cream/60 py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-12">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold tracking-[0.18em] text-amber-700 uppercase">
              A clear process
            </p>
            <h2 className="mt-3 font-serif text-3xl tracking-tight text-brand-forest sm:text-4xl">
              From first questions to departure day
            </h2>
          </div>
          {services.length === 0 ? (
            <p className="mt-10 rounded-2xl border border-brand-border bg-white p-8 text-brand-muted">
              Our service details are being updated. Contact us and we’ll help you find
              the right next step.
            </p>
          ) : (
            <ol className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {services.map((service, index) => (
                <li key={service.slug}>
                  <Link
                    href={`/services/${service.slug}`}
                    className="group flex h-full flex-col rounded-2xl border border-brand-border bg-white p-7 shadow-sm transition-all hover:-translate-y-1 hover:border-brand-gold/60 hover:shadow-lg"
                  >
                    <span className="font-mono text-xs text-amber-700">
                      STEP {String(index + 1).padStart(2, "0")}
                    </span>
                    <h3 className="mt-5 font-serif text-2xl text-brand-forest group-hover:text-amber-800">
                      {service.title}
                    </h3>
                    <p className="mt-3 flex-1 text-sm leading-relaxed text-brand-muted">
                      {service.summary}
                    </p>
                    <span className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-brand-forest">
                      {service.linkLabel || "See how it works"}
                      <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          )}
        </div>
      </section>
      <PageCta
        title="You can start with a question."
        description="Tell us where you are in the process and we’ll map out the next practical steps together."
      />
    </>
  )
}
