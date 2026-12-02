import type { Metadata } from "next"
import Link from "next/link"
import { Award, Film, MessageSquareQuote } from "lucide-react"

import { PageCta } from "@/components/marketing/page-cta"
import { Reveal } from "@/components/motion/reveal"
import { TestimonialsShowcase } from "@/components/success-stories/testimonials-showcase"
import { VideoStoriesSection } from "@/components/success-stories/video-stories-section"
import { VisaFancyboxGallery } from "@/components/success-stories/visa-fancybox-gallery"
import {
  getHomeContent,
  getInitialVisaDirectoryPage,
  getTestimonials,
  getVideoStories,
} from "@/services/content.service"

export const metadata: Metadata = {
  title: "Success Stories",
  description:
    "Watch student success story videos, inspect verified visa grants, and read reflections from students and parents guided by Detail Education Consultancy.",
}

export default async function SuccessStoriesPage() {
  const [content, videos, initialVisas, testimonials] = await Promise.all([
    getHomeContent(),
    getVideoStories(),
    getInitialVisaDirectoryPage(),
    getTestimonials(),
  ])

  return (
    <>
      {/* Editorial Forest Hero with Section Jump Rail */}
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
                Success stories
              </span>
            </nav>
          </Reveal>

          <Reveal stagger={0.09} y={22} delay={0.06} className="mt-10 max-w-4xl">
            <p className="inline-flex items-center gap-3 text-[11px] font-semibold tracking-[0.2em] text-brand-gold uppercase">
              <span aria-hidden className="h-px w-8 bg-brand-gold/75" />
              Verified outcomes &amp; student voices
            </p>
            <h1 className="mt-5 font-serif text-4xl leading-[1.06] tracking-tight text-balance sm:text-5xl lg:text-6xl">
              Real students.{" "}
              <em className="font-medium text-brand-gold italic">Visas granted.</em>{" "}
              Journeys begun.
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-emerald-100/80 sm:text-lg">
              Watch student stories in their own words, browse recent visa approvals, and
              read what families remember most about preparing with Detail.
            </p>

            {/* Quick Section Jump Pills */}
            <div className="mt-9 flex flex-wrap gap-3">
              <a
                href="#videos"
                className="inline-flex min-h-11 cursor-pointer items-center gap-2.5 rounded-full border border-white/20 bg-white/[0.06] px-5 text-xs font-semibold text-[#f5f1e8] transition-colors duration-200 hover:border-brand-gold hover:bg-white/12 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold sm:text-sm"
              >
                <Film aria-hidden className="size-4 text-brand-gold" />
                <span>Video stories</span>
                {videos.length > 0 && (
                  <span className="font-mono text-[11px] text-brand-gold tabular-nums">
                    {String(videos.length).padStart(2, "0")}
                  </span>
                )}
              </a>
              <a
                href="#visas"
                className="inline-flex min-h-11 cursor-pointer items-center gap-2.5 rounded-full border border-white/20 bg-white/[0.06] px-5 text-xs font-semibold text-[#f5f1e8] transition-colors duration-200 hover:border-brand-gold hover:bg-white/12 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold sm:text-sm"
              >
                <Award aria-hidden className="size-4 text-brand-gold" />
                <span>Visa gallery</span>
                {initialVisas.totalAll > 0 && (
                  <span className="font-mono text-[11px] text-brand-gold tabular-nums">
                    {String(initialVisas.totalAll).padStart(2, "0")}
                  </span>
                )}
              </a>
              <a
                href="#testimonials"
                className="inline-flex min-h-11 cursor-pointer items-center gap-2.5 rounded-full border border-white/20 bg-white/[0.06] px-5 text-xs font-semibold text-[#f5f1e8] transition-colors duration-200 hover:border-brand-gold hover:bg-white/12 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold sm:text-sm"
              >
                <MessageSquareQuote aria-hidden className="size-4 text-brand-gold" />
                <span>Testimonials</span>
                {testimonials.length > 0 && (
                  <span className="font-mono text-[11px] text-brand-gold tabular-nums">
                    {String(testimonials.length).padStart(2, "0")}
                  </span>
                )}
              </a>
            </div>
          </Reveal>
        </div>
      </header>

      {/* Section 01: Success Stories Videos (Cloudinary) */}
      <VideoStoriesSection items={videos} />

      {/* Section 02: Visa Granted Gallery with Fancybox Lightbox + API Country Filter */}
      <VisaFancyboxGallery
        title={content.visasTitle}
        intro={content.visasIntro}
        initialData={initialVisas}
      />

      {/* Section 03: Testimonials */}
      <TestimonialsShowcase title={content.storiesTitle} items={testimonials} />

      <PageCta
        title="Your path will be your own."
        description="Bring your questions, transcripts, and timeline. Your first session is free, and parents are always welcome."
        action="Book free counselling"
        href="/#consultation"
      />
    </>
  )
}
