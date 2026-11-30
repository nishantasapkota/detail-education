import type { Metadata } from "next"

import { MarketingPageHero } from "@/components/marketing/page-hero"
import { PageCta } from "@/components/marketing/page-cta"
import { Testimonials } from "@/components/marketing/testimonials"
import { VisaGallery } from "@/components/marketing/visa-gallery"
import {
  getHomeContent,
  getTestimonials,
  getVisaSuccesses,
} from "@/services/content.service"

export const metadata: Metadata = {
  title: "Student stories",
  description:
    "Read student reflections and see recent study visa outcomes supported by Detail.",
}

export default async function SuccessStoriesPage() {
  const [content, testimonials, visas] = await Promise.all([
    getHomeContent(),
    getTestimonials(),
    getVisaSuccesses(),
  ])

  return (
    <>
      <MarketingPageHero
        eyebrow="Student stories"
        title={
          <>
            Big journeys. <em className="text-brand-gold">Personal stories.</em>
          </>
        }
        description="Students and families share what it felt like to plan the next step with someone alongside them."
      />
      {testimonials.length > 0 && (
        <Testimonials
          kicker={content.storiesKicker}
          title={content.storiesTitle}
          items={testimonials}
        />
      )}
      {visas.length > 0 && (
        <VisaGallery
          kicker={content.visasKicker}
          title={content.visasTitle}
          intro={content.visasIntro}
          items={visas}
        />
      )}
      {testimonials.length === 0 && visas.length === 0 && (
        <section className="bg-white px-6 py-20 text-center">
          <h2 className="font-serif text-3xl text-brand-forest">
            Student stories are being prepared.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-brand-muted">
            In the meantime, we can talk through what support could look like for your own
            plans.
          </p>
        </section>
      )}
      <PageCta
        title="Your path will be your own."
        description="Let’s start with your questions, goals and the timeline you have in mind."
      />
    </>
  )
}
