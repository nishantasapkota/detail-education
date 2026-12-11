import type { Metadata } from "next"

import { OnlineApplicationWizard } from "@/components/marketing/online-application-wizard"
import { MarketingPageHero } from "@/components/marketing/page-hero"
import { getBusiness } from "@/services/content.service"

export const metadata: Metadata = {
  title: "Online Application",
  description:
    "Complete your study abroad profile step-by-step and submit your application documents securely to Detail Education Consultancy.",
}

export default async function OnlineApplicationPage() {
  const business = await getBusiness()

  return (
    <>
      <MarketingPageHero
        eyebrow="Guided application wizard"
        title={
          <>
            Online <em className="text-brand-gold">Application.</em>
          </>
        }
        description="Complete your profile step-by-step and submit a verified application package to our counselling team."
      />
      <OnlineApplicationWizard whatsappUrl={business.whatsappUrl} />
    </>
  )
}
