import { Suspense } from "react"

import { MarketingFooter } from "@/components/marketing/footer"
import { Tracking } from "@/components/analytics/tracking"
import { MarketingHeader } from "@/components/marketing/header"
import { WhatsAppButton } from "@/components/marketing/whatsapp-button"
import { SmoothScroll } from "@/components/motion/smooth-scroll"

/**
 * Public site chrome. The design is light-only, so this subtree uses brand
 * colours directly and ignores the app's dark theme.
 */
export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-1 flex-col bg-white text-brand-charcoal selection:bg-brand-gold/30 selection:text-brand-forest [color-scheme:light]">
      <SmoothScroll>
        {/* The header reads the pathname, which needs a boundary on dynamic routes. */}
        <Suspense fallback={null}>
          <MarketingHeader />
        </Suspense>
        <main className="flex-1">{children}</main>
        <MarketingFooter />
      </SmoothScroll>
      <WhatsAppButton />
      <Tracking />
    </div>
  )
}
