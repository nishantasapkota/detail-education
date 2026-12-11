import type { Metadata } from "next"

import { Tracking } from "@/components/analytics/tracking"
import { EligibilityQuizPageClient } from "@/components/marketing/eligibility-quiz-page"
import { getBusiness, getEligibilityQuizContent } from "@/services/content.service"

export async function generateMetadata(): Promise<Metadata> {
  const content = await getEligibilityQuizContent()
  const images = content.shareImage
    ? [{ url: content.shareImage, width: 1200, height: 630, alt: content.seoTitle }]
    : undefined

  return {
    title: content.seoTitle,
    description: content.seoDescription,
    openGraph: {
      title: content.seoTitle,
      description: content.seoDescription,
      type: "website",
      ...(images ? { images } : {}),
    },
    twitter: {
      card: images ? "summary_large_image" : "summary",
      title: content.seoTitle,
      description: content.seoDescription,
      ...(content.shareImage ? { images: [content.shareImage] } : {}),
    },
  }
}

/** Standalone shareable Facebook marketing quiz page (no header/footer). Configurable in Admin → Pages → Eligibility quiz page. */
export default async function EligibilityCheckPage() {
  const [content, business] = await Promise.all([
    getEligibilityQuizContent(),
    getBusiness(),
  ])

  return (
    <>
      <EligibilityQuizPageClient
        content={content}
        whatsappUrl={business.whatsappUrl}
      />
      <Tracking />
    </>
  )
}
