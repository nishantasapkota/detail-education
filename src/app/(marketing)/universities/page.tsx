import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"

import { GoldButton } from "@/components/marketing/gold-button"
import { PageCta } from "@/components/marketing/page-cta"
import { Reveal } from "@/components/motion/reveal"
import {
  UniversitiesDirectory,
  UniversitiesDirectoryFallback,
} from "@/components/universities/universities-directory"
import { getInitialUniversityDirectoryPage } from "@/services/content.service"

export const metadata: Metadata = {
  title: "Study Abroad Universities",
  description:
    "Browse universities and colleges by destination country, explore popular programs, tuition estimates, intakes, and scholarship options.",
}

export default async function UniversitiesPage() {
  const initialData = await getInitialUniversityDirectoryPage()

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
                Universities
              </span>
            </nav>
          </Reveal>

          <div className="mt-10 grid items-end gap-10 lg:grid-cols-12">
            <Reveal stagger={0.09} y={22} delay={0.06} className="lg:col-span-8">
              <p className="inline-flex items-center gap-3 text-[11px] font-semibold tracking-[0.2em] text-brand-gold uppercase">
                <span aria-hidden className="h-px w-8 bg-brand-gold/75" />
                Global university directory
              </p>
              <h1 className="mt-5 font-serif text-4xl leading-[1.06] tracking-tight text-balance sm:text-5xl lg:text-6xl">
                Find universities that fit{" "}
                <em className="font-medium text-brand-gold italic">your study goals.</em>
              </h1>
              <p className="mt-6 max-w-2xl text-base leading-relaxed text-emerald-100/80 sm:text-lg">
                Filter institutions by destination country, compare intakes and indicative
                tuition, and shortlist campuses with our counsellors in Kathmandu.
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
                  Listed universities &amp; colleges
                </p>
              </div>
              <GoldButton href="/#consultation" size="sm">
                Get university shortlist
              </GoldButton>
            </Reveal>
          </div>
        </div>
      </header>

      {/* Main CMS Universities Catalog */}
      <section className="bg-[#f5f1e8] py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-6 lg:px-12">
          <Suspense fallback={<UniversitiesDirectoryFallback />}>
            <UniversitiesDirectory initialData={initialData} />
          </Suspense>
        </div>
      </section>

      <PageCta
        title="Need help shortlisting the right university?"
        description="Share your grades, test scores, and budget. We will recommend realistic universities and scholarships for your target intake."
        action="Book free counselling"
        href="/#consultation"
      />
    </>
  )
}
