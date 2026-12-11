import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Suspense } from "react"
import { ArrowLeft, ArrowRight, Check, Clock, Globe2, GraduationCap } from "lucide-react"

import { CourseRequirementsList } from "@/components/courses/course-requirements"
import { getCourseIcon } from "@/components/courses/course-icon"
import { RichContent } from "@/components/journal/rich-content"
import { GoldButton } from "@/components/marketing/gold-button"
import { PageCta } from "@/components/marketing/page-cta"
import { WhatsAppIcon } from "@/components/marketing/whatsapp-icon"
import { Reveal } from "@/components/motion/reveal"
import { MediaImage } from "@/components/ui/media-image"
import { getBusiness, getCourse, getCourses } from "@/services/content.service"

export async function generateMetadata({
  params,
}: PageProps<"/courses/[slug]">): Promise<Metadata> {
  const { slug } = await params
  const course = await getCourse(slug)
  if (!course) return { title: "Course not found" }
  return {
    title: course.seoTitle ?? course.title,
    description: course.seoDescription ?? course.summary,
    openGraph: course.coverImage ? { images: [course.coverImage] } : undefined,
  }
}

export default function CourseDetailPage({ params }: PageProps<"/courses/[slug]">) {
  return (
    <Suspense fallback={<div className="min-h-[60vh] bg-[#f5f1e8]" />}>
      <CourseDetailView params={params} />
    </Suspense>
  )
}

async function CourseDetailView({
  params,
}: Pick<PageProps<"/courses/[slug]">, "params">) {
  const { slug } = await params
  const [course, allCourses, business] = await Promise.all([
    getCourse(slug),
    getCourses(),
    getBusiness(),
  ])
  if (!course) notFound()

  const otherCourses = allCourses.filter((item) => item.slug !== course.slug)
  const Icon = getCourseIcon(course.slug, course.field)

  return (
    <>
      {/* Editorial Forest Header */}
      <header className="relative isolate overflow-hidden bg-brand-forest text-[#f5f1e8]">
        <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -top-36 right-[-8%] size-[32rem] animate-breathe rounded-full bg-brand-gold/12 blur-3xl motion-reduce:animate-none" />
          <div className="absolute -bottom-48 left-[-8%] size-[28rem] rounded-full bg-brand-forest-mid/55 blur-3xl" />
          <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-brand-gold/55 to-transparent" />
        </div>

        <div className="relative mx-auto max-w-7xl px-6 pt-12 pb-16 lg:px-12 lg:pt-16 lg:pb-20">
          <Reveal y={12} className="flex flex-wrap items-center justify-between gap-4">
            <nav aria-label="Breadcrumb" className="text-xs text-emerald-100/70">
              <Link href="/" className="transition-colors hover:text-white">
                Home
              </Link>
              <span aria-hidden className="mx-2 text-brand-gold">
                /
              </span>
              <Link href="/courses" className="transition-colors hover:text-white">
                Courses
              </Link>
              <span aria-hidden className="mx-2 text-brand-gold">
                /
              </span>
              <span aria-current="page" className="font-medium text-[#f5f1e8]">
                {course.title}
              </span>
            </nav>

            <Link
              href="/courses"
              className="inline-flex min-h-9 cursor-pointer items-center gap-2 text-xs font-medium text-emerald-100/80 transition-colors hover:text-white"
            >
              <ArrowLeft aria-hidden className="size-3.5" />
              All courses
            </Link>
          </Reveal>

          <Reveal stagger={0.08} y={20} delay={0.06} className="mt-10 max-w-4xl">
            <div className="inline-flex items-center gap-3">
              <span
                aria-hidden
                className="flex size-9 items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] text-brand-gold"
              >
                <Icon className="size-4.5" strokeWidth={1.8} />
              </span>
              <p className="text-[11px] font-semibold tracking-[0.2em] text-brand-gold uppercase">
                {course.field}
              </p>
            </div>

            <h1 className="mt-5 font-serif text-4xl leading-[1.06] tracking-tight text-balance sm:text-5xl lg:text-6xl">
              {course.title}
              <em className="text-brand-gold">.</em>
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-emerald-100/80 sm:text-lg">
              {course.summary}
            </p>

            {(course.level || course.duration || course.destinations.length > 0) && (
              <div className="mt-7 flex flex-wrap items-center gap-3">
                {course.level && (
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-1.5 text-xs font-medium text-[#f5f1e8]">
                    <GraduationCap aria-hidden className="size-3.5 text-brand-gold" />
                    {course.level}
                  </span>
                )}
                {course.duration && (
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-1.5 text-xs font-medium text-[#f5f1e8]">
                    <Clock aria-hidden className="size-3.5 text-brand-gold" />
                    {course.duration}
                  </span>
                )}
                {course.destinations.length > 0 && (
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-1.5 text-xs font-medium text-[#f5f1e8]">
                    <Globe2 aria-hidden className="size-3.5 text-brand-gold" />
                    {course.destinations.join(" · ")}
                  </span>
                )}
              </div>
            )}
          </Reveal>
        </div>
      </header>

      {/* Main Content + Sticky Sidebar */}
      <section className="bg-white py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-12">
          {course.coverImage && (
            <Reveal y={22} className="mb-12 overflow-hidden rounded-3xl border border-brand-forest/10 bg-brand-forest shadow-[0_24px_70px_-44px_rgb(13_39_31/0.4)]">
              <div className="relative aspect-[21/9] w-full">
                <MediaImage
                  src={course.coverImage}
                  alt={course.title}
                  fill
                  priority
                  sizes="(min-width: 1280px) 1184px, 94vw"
                  className="object-cover"
                />
              </div>
            </Reveal>
          )}

          <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-14">
            {/* Rich CMS Course Body */}
            <article className="lg:col-span-8">
              <Reveal stagger={0.1} y={22}>
              <CourseRequirementsList course={course} />
              {course.body ? (
                <RichContent className="max-w-[68ch] text-[17px] leading-[1.82] text-brand-charcoal/90 [&_h2]:text-brand-forest [&_h3]:text-brand-forest [&_strong]:text-brand-forest">
                  {course.body}
                </RichContent>
              ) : (
                <div className="max-w-[65ch] space-y-5 text-base leading-relaxed text-brand-charcoal/90">
                  <p>{course.summary}</p>
                  <p className="text-brand-muted">
                    Speak with our counsellors in Kathmandu to compare accredited
                    universities, entry requirements, scholarships, and total tuition
                    costs for this degree.
                  </p>
                </div>
              )}

              {/* Direct Course Advisory Callout */}
              <div className="mt-14 rounded-2xl border border-brand-forest/12 bg-[#f5f1e8] p-7 sm:p-9">
                <p className="text-[11px] font-semibold tracking-[0.18em] text-amber-800 uppercase">
                  Personalized university shortlist
                </p>
                <h2 className="mt-2 font-serif text-2xl text-brand-forest sm:text-3xl">
                  Planning to study {course.title}?
                </h2>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-brand-muted sm:text-base">
                  Share your transcripts and budget with our counsellors. We will build a
                  realistic university shortlist and map out your upcoming intake
                  deadlines.
                </p>
                <div className="mt-6 flex flex-wrap items-center gap-3.5">
                  <GoldButton href="/#consultation" size="sm">
                    Book free counselling
                  </GoldButton>
                  <a
                    href={business.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-brand-forest/20 bg-white px-5 text-xs font-semibold text-brand-forest transition-colors duration-200 hover:border-brand-gold hover:text-amber-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold"
                  >
                    <WhatsAppIcon className="size-4 text-emerald-700" />
                    Message on WhatsApp
                  </a>
                </div>
              </div>
              </Reveal>
            </article>

            {/* Sticky Sidebar: Course Outline + Highlights + Other Courses */}
            <aside className="lg:sticky lg:top-28 lg:col-span-4">
              <Reveal stagger={0.1} delay={0.12} y={22} className="space-y-6">
              <div className="rounded-2xl border border-brand-forest/12 bg-[#fdfbf7] p-6 sm:p-7">
                <p className="text-[11px] font-semibold tracking-[0.18em] text-amber-800 uppercase">
                  Course at a glance
                </p>
                <dl className="mt-4 divide-y divide-brand-forest/10">
                  <div className="py-3.5">
                    <dt className="text-xs text-brand-muted">Field of study</dt>
                    <dd className="mt-1 font-serif text-lg text-brand-forest">
                      {course.field}
                    </dd>
                  </div>
                  {course.level && (
                    <div className="py-3.5">
                      <dt className="text-xs text-brand-muted">Degree level</dt>
                      <dd className="mt-1 font-serif text-lg text-brand-forest">
                        {course.level}
                      </dd>
                    </div>
                  )}
                  {course.duration && (
                    <div className="py-3.5">
                      <dt className="text-xs text-brand-muted">Typical duration</dt>
                      <dd className="mt-1 font-serif text-lg text-brand-forest">
                        {course.duration}
                      </dd>
                    </div>
                  )}
                  {course.destinations.length > 0 && (
                    <div className="py-3.5">
                      <dt className="text-xs text-brand-muted">Top destinations</dt>
                      <dd className="mt-2 flex flex-wrap gap-1.5">
                        {course.destinations.map((country) => (
                          <span
                            key={country}
                            className="rounded-full border border-brand-forest/12 bg-white px-2.5 py-0.5 text-xs font-medium text-brand-forest"
                          >
                            {country}
                          </span>
                        ))}
                      </dd>
                    </div>
                  )}
                </dl>
              </div>

              {course.highlights.length > 0 && (
                <div className="rounded-2xl border border-brand-forest/12 bg-[#fdfbf7] p-6 sm:p-7">
                  <p className="text-[11px] font-semibold tracking-[0.18em] text-amber-800 uppercase">
                    Key takeaways
                  </p>
                  <h2 className="mt-2 font-serif text-2xl text-brand-forest">
                    Program highlights
                  </h2>
                  <ul className="mt-5 space-y-3 border-t border-brand-forest/10 pt-5">
                    {course.highlights.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-3 text-sm leading-snug text-brand-charcoal"
                      >
                        <span
                          aria-hidden
                          className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-brand-forest text-brand-gold"
                        >
                          <Check className="size-3" strokeWidth={2.5} />
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {otherCourses.length > 0 && (
                <nav
                  aria-label="Other courses"
                  className="rounded-2xl border border-brand-forest/12 bg-white p-6 sm:p-7"
                >
                  <p className="text-[11px] font-semibold tracking-[0.18em] text-brand-muted uppercase">
                    More courses
                  </p>
                  <h2 className="mt-2 font-serif text-2xl text-brand-forest">
                    Explore other fields
                  </h2>
                  <ul className="mt-4 divide-y divide-brand-forest/10">
                    {otherCourses.map((item) => (
                      <li key={item.slug}>
                        <Link
                          href={`/courses/${item.slug}`}
                          className="group flex min-h-11 cursor-pointer items-center justify-between gap-3 py-3 text-sm text-brand-charcoal transition-colors duration-200 hover:text-amber-800 focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold"
                        >
                          <span>{item.title}</span>
                          <ArrowRight
                            aria-hidden
                            className="size-4 shrink-0 text-brand-muted transition-transform duration-200 group-hover:translate-x-1 group-hover:text-amber-800"
                          />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </nav>
              )}
              </Reveal>
            </aside>
          </div>
        </div>
      </section>

      <PageCta
        title={`Explore universities for ${course.title}.`}
        description="Bring your transcripts and questions. Our counsellors will compare tuition, scholarships, and intakes with you."
        action="Book free counselling"
        href="/#consultation"
      />
    </>
  )
}
