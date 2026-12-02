import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { MarketingPageHero } from "@/components/marketing/page-hero"
import { PageCta } from "@/components/marketing/page-cta"
import { Reveal } from "@/components/motion/reveal"
import { getTestPrepCourses } from "@/services/content.service"

export const metadata: Metadata = {
  title: "Test preparation courses",
  description:
    "Explore small-cohort IELTS, PTE, TOEFL and SAT test preparation courses in Kathmandu.",
}

export default async function TestPreparationPage() {
  const courses = await getTestPrepCourses()

  return (
    <>
      <MarketingPageHero
        eyebrow="Test preparation"
        title={
          <>
            Build the score <em className="text-brand-gold">you need.</em>
          </>
        }
        description="Focused small-cohort preparation, clear feedback, and a timetable that fits your application plan."
      />
      <section className="bg-white py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-12">
          <Reveal y={20} className="max-w-2xl">
            <p className="text-[11px] font-semibold tracking-[0.18em] text-amber-700 uppercase">
              Available programmes
            </p>
            <h2 className="mt-3 font-serif text-3xl tracking-tight text-brand-forest sm:text-4xl">
              Choose the preparation that fits
            </h2>
          </Reveal>
          {courses.length === 0 ? (
            <Reveal y={18}>
              <p className="mt-10 rounded-2xl border border-brand-border bg-brand-cream p-8 text-brand-muted">
                Our upcoming test preparation schedules are being updated. Talk to us about
                your test timeline.
              </p>
            </Reveal>
          ) : (
            <Reveal stagger={0.08} y={24} className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {courses.map((course) => (
                <Link
                  key={course.slug}
                  href={`/test-preparation/${course.slug}`}
                  className="group flex h-full cursor-pointer flex-col rounded-2xl border border-brand-border bg-white p-7 shadow-sm transition-all hover:border-brand-gold/60 hover:shadow-lg"
                >
                  <div className="flex items-start justify-between gap-4">
                    <h3 className="font-serif text-3xl text-brand-forest group-hover:text-amber-800">
                      {course.name}
                    </h3>
                    {course.tag && (
                      <span className="rounded-full bg-brand-cream px-3 py-1 text-[10px] font-semibold text-brand-muted">
                        {course.tag}
                      </span>
                    )}
                  </div>
                  <p className="mt-4 flex-1 text-sm leading-relaxed text-brand-muted">
                    {course.summary}
                  </p>
                  <div className="mt-6 flex items-center justify-between border-t border-brand-border pt-5 text-xs text-brand-muted">
                    <span>{course.duration || "Ask about the next cohort"}</span>
                    <span className="inline-flex items-center gap-2 font-semibold text-brand-forest">
                      Cohort details{" "}
                      <ArrowRight
                        aria-hidden
                        className="size-4 transition-transform group-hover:translate-x-1"
                      />
                    </span>
                  </div>
                </Link>
              ))}
            </Reveal>
          )}
        </div>
      </section>
      <PageCta
        title="Not sure which test to take?"
        description="We’ll look at your target course and destination before recommending IELTS, PTE or another option."
        action="Book a free diagnostic"
      />
    </>
  )
}
