import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"

import { MarketingPageHero } from "@/components/marketing/page-hero"
import { PageCta } from "@/components/marketing/page-cta"
import { getCourses } from "@/services/content.service"

export async function generateMetadata({
  params,
}: PageProps<"/courses/[slug]">): Promise<Metadata> {
  const { slug } = await params
  const course = (await getCourses()).find((item) => item.slug === slug)
  return course
    ? { title: `${course.name} preparation`, description: course.summary }
    : { title: "Course not found" }
}

export default async function CoursePage({ params }: PageProps<"/courses/[slug]">) {
  const { slug } = await params
  const courses = await getCourses()
  const course = courses.find((item) => item.slug === slug)
  if (!course) notFound()
  const otherCourses = courses.filter((item) => item.slug !== slug)

  return (
    <>
      <MarketingPageHero
        eyebrow={course.tag || "Test preparation"}
        breadcrumbLabel={`Courses / ${course.name}`}
        title={
          <>
            {course.name} <em className="text-brand-gold">preparation.</em>
          </>
        }
        description={course.summary}
      />
      <section className="bg-white py-16 lg:py-24">
        <div className="mx-auto grid max-w-7xl gap-12 px-6 lg:grid-cols-12 lg:px-12">
          <div className="lg:col-span-7">
            <p className="text-[11px] font-semibold tracking-[0.18em] text-amber-700 uppercase">
              A focused cohort
            </p>
            <h2 className="mt-3 font-serif text-3xl tracking-tight text-brand-forest sm:text-4xl">
              What to expect
            </h2>
            {course.points.length > 0 ? (
              <ul className="mt-7 divide-y divide-brand-border border-y border-brand-border">
                {course.points.map((point) => (
                  <li
                    key={point}
                    className="py-4 text-sm leading-relaxed text-brand-charcoal"
                  >
                    {point}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-5 text-sm leading-relaxed text-brand-muted">
                Talk with us about your current level and target score. We’ll explain the
                next available class and how it is structured.
              </p>
            )}
          </div>
          <aside className="h-fit rounded-3xl bg-brand-cream p-7 sm:p-9 lg:col-span-5">
            <p className="text-[11px] font-semibold tracking-[0.18em] text-amber-700 uppercase">
              Course outline
            </p>
            <dl className="mt-5 divide-y divide-brand-forest/10">
              <div className="py-4">
                <dt className="text-xs text-brand-muted">Duration</dt>
                <dd className="mt-1 font-serif text-xl text-brand-forest">
                  {course.duration || "Confirm with our team"}
                </dd>
              </div>
              {course.fee && (
                <div className="py-4">
                  <dt className="text-xs text-brand-muted">Course fee</dt>
                  <dd className="mt-1 font-serif text-xl text-brand-forest">
                    {course.fee}
                  </dd>
                </div>
              )}
            </dl>
            <p className="mt-4 text-xs leading-relaxed text-brand-muted">
              Class timings and the next start date can vary by cohort. We’ll confirm the
              current schedule before you enrol.
            </p>
            <Link
              href="/online-consultation"
              className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-brand-forest underline decoration-brand-gold underline-offset-4 hover:text-amber-800"
            >
              Ask about the next cohort <span aria-hidden>→</span>
            </Link>
          </aside>
        </div>
        {otherCourses.length > 0 && (
          <div className="mx-auto mt-16 max-w-7xl border-t border-brand-border px-6 pt-10 lg:px-12">
            <h2 className="font-serif text-2xl text-brand-forest">Other courses</h2>
            <div className="mt-5 flex flex-wrap gap-3">
              {otherCourses.map((item) => (
                <Link
                  key={item.slug}
                  href={`/courses/${item.slug}`}
                  className="rounded-full border border-brand-border px-4 py-2 text-sm text-brand-charcoal hover:border-brand-gold"
                >
                  {item.name}
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>
      <PageCta
        title={`Make ${course.name} part of a clear plan.`}
        description="We can match your preparation timeline to university and visa deadlines."
        action="Discuss my timeline"
      />
    </>
  )
}
