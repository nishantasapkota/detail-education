import type { Metadata } from "next"
import Link from "next/link"

import { CoursesDirectory } from "@/components/courses/courses-directory"
import { GoldButton } from "@/components/marketing/gold-button"
import { PageCta } from "@/components/marketing/page-cta"
import { Reveal } from "@/components/motion/reveal"
import { getInitialCourseDirectoryPage } from "@/services/content.service"

export const metadata: Metadata = {
  title: "Study Abroad Courses",
  description:
    "Explore popular international degree programs including Data Science, Nursing, Computer Science, MBA, Cybersecurity, Public Health, and Engineering.",
}

export default async function CoursesPage() {
  const initialData = await getInitialCourseDirectoryPage()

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
                Courses
              </span>
            </nav>
          </Reveal>

          <div className="mt-10 grid items-end gap-10 lg:grid-cols-12">
            <Reveal stagger={0.09} y={22} delay={0.06} className="lg:col-span-8">
              <p className="inline-flex items-center gap-3 text-[11px] font-semibold tracking-[0.2em] text-brand-gold uppercase">
                <span aria-hidden className="h-px w-8 bg-brand-gold/75" />
                Global degree pathways
              </p>
              <h1 className="mt-5 font-serif text-4xl leading-[1.06] tracking-tight text-balance sm:text-5xl lg:text-6xl">
                Choose a course built for{" "}
                <em className="font-medium text-brand-gold italic">your career ahead.</em>
              </h1>
              <p className="mt-6 max-w-2xl text-base leading-relaxed text-emerald-100/80 sm:text-lg">
                From Data Science and Nursing to Engineering and Global Business—compare
                curricula, entry requirements, and post-study opportunities before you
                shortlist universities.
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
                  Featured study abroad fields
                </p>
              </div>
              <GoldButton href="/#consultation" size="sm">
                Get course advice
              </GoldButton>
            </Reveal>
          </div>
        </div>
      </header>

      {/* Main CMS Courses Catalog */}
      <section className="bg-[#f5f1e8] py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-6 lg:px-12">
          {initialData.totalAll === 0 ? (
            <div className="rounded-2xl border border-brand-forest/12 bg-[#fdfbf7] p-10 text-center">
              <p className="font-serif text-2xl text-brand-forest">
                Our course guide is being updated.
              </p>
              <p className="mx-auto mt-2 max-w-md text-sm text-brand-muted">
                Speak with a counsellor in Kathmandu to compare courses, entry criteria,
                and university shortlists tailored to your background.
              </p>
              <div className="mt-6">
                <GoldButton href="/#consultation" size="sm">
                  Book free counselling
                </GoldButton>
              </div>
            </div>
          ) : (
            <CoursesDirectory initialData={initialData} />
          )}
        </div>
      </section>

      <PageCta
        title="Unsure which degree matches your background?"
        description="We look at your academic transcripts, budget, and career goals before recommending a shortlist of courses and universities."
        action="Book free counselling"
        href="/#consultation"
      />
    </>
  )
}
