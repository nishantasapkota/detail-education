import type { Metadata } from "next"

import { Consultation } from "@/components/marketing/consultation"
import { DocumentationTimeline } from "@/components/marketing/documentation-timeline"
import { Destinations } from "@/components/marketing/destinations"
import { EligibilityQuiz } from "@/components/marketing/eligibility-quiz"
import { EventPopup } from "@/components/marketing/event-popup"
import { EventsSection } from "@/components/marketing/events-section"
import { Hero } from "@/components/marketing/hero"
import { Journal } from "@/components/marketing/journal"
import { PartnerMarquee } from "@/components/marketing/partner-marquee"
import { Philosophy } from "@/components/marketing/philosophy"
import { Process } from "@/components/marketing/process"
import { StatsBar } from "@/components/marketing/stats-bar"
import { TestPrep } from "@/components/marketing/test-prep"
import { Testimonials } from "@/components/marketing/testimonials"
import { VisaGallery } from "@/components/marketing/visa-gallery"
import { ScrollProgress } from "@/components/motion/scroll-progress"
import {
  getArticles,
  getBusiness,
  getDocumentationTimelines,
  getEventPopupData,
  getFeaturedTeamMember,
  getHomeContent,
  getHomeEvents,
  getPartners,
  getProcessSteps,
  getTestPrepCourses,
  getTestimonials,
  getVisaSuccesses,
} from "@/services/content.service"

export async function generateMetadata(): Promise<Metadata> {
  const c = await getHomeContent()
  return { title: { absolute: c.seoTitle }, description: c.seoDescription }
}

/** Every piece of copy and every list here is edited in the admin. All reads are cached. */
export default async function HomePage() {
  const [
    content,
    business,
    processSteps,
    testPrepCourses,
    testimonials,
    member,
    articles,
    partners,
    visas,
    documentationTimelines,
    events,
    eventPopup,
  ] = await Promise.all([
    getHomeContent(),
    getBusiness(),
    getProcessSteps(),
    getTestPrepCourses(),
    getTestimonials(),
    getFeaturedTeamMember(),
    getArticles({ type: "blog", limit: 3, featuredFirst: true }),
    getPartners(),
    getVisaSuccesses(),
    getDocumentationTimelines(),
    getHomeEvents(3),
    getEventPopupData(),
  ])

  return (
    <>
      <ScrollProgress />
      <Hero content={content} />
      <StatsBar stats={content.stats} whatsappUrl={business.whatsappUrl} />
      {partners.length > 0 && (
        <PartnerMarquee
          kicker={content.partnersKicker}
          title={content.partnersTitle}
          partners={partners}
        />
      )}
      <Destinations content={content} />
      {documentationTimelines.length > 0 && (
        <DocumentationTimeline countries={documentationTimelines} />
      )}
      <Process content={content} steps={processSteps} />
      <Philosophy content={content} member={member} />
      <TestPrep content={content} courses={testPrepCourses} />
      {visas.length > 0 && (
        <VisaGallery
          kicker={content.visasKicker}
          title={content.visasTitle}
          intro={content.visasIntro}
          items={visas}
        />
      )}
      <Journal content={content} articles={articles} />
      {testimonials.length > 0 && (
        <Testimonials
          kicker={content.storiesKicker}
          title={content.storiesTitle}
          items={testimonials}
        />
      )}
      <EventsSection events={events} />
      <Consultation content={content} business={business} />
      <EligibilityQuiz whatsappUrl={business.whatsappUrl} />
      {eventPopup && <EventPopup popup={eventPopup} />}
    </>
  )
}
