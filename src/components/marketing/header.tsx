import {
  MarketingHeaderClient,
  type HeaderSocialItem,
  type HeaderSocialKey,
} from "@/components/marketing/header-client"
import { getBusiness } from "@/services/content.service"

const SOCIAL_PLATFORMS: ReadonlyArray<{ key: HeaderSocialKey; label: string }> = [
  { key: "facebook", label: "Facebook" },
  { key: "instagram", label: "Instagram" },
  { key: "youtube", label: "YouTube" },
  { key: "tiktok", label: "TikTok" },
  { key: "linkedin", label: "LinkedIn" },
]

function firstValue(value: string) {
  return (
    value
      .split(/[\n,]/)
      .map((item) => item.trim())
      .find(Boolean) ?? ""
  )
}

export async function MarketingHeader() {
  const b = await getBusiness()
  const primaryBranch = b.branches?.[0]

  const phone = (primaryBranch ? firstValue(primaryBranch.phones) : "") || b.phone
  const email = (primaryBranch ? firstValue(primaryBranch.emails) : "") || b.email
  const address = primaryBranch?.address || b.address
  const hours = primaryBranch?.hours || b.hours

  const configured = SOCIAL_PLATFORMS.filter((s) => Boolean(b[s.key]))
  const activePlatforms = configured.length > 0 ? configured : SOCIAL_PLATFORMS.slice(0, 4)

  const socials: HeaderSocialItem[] = activePlatforms.map((s) => {
    const url = b[s.key]
    return url
      ? { key: s.key, label: s.label, href: url, external: true }
      : { key: s.key, label: s.label, href: "/contact", external: false }
  })

  return (
    <MarketingHeaderClient
      info={{
        phone,
        email,
        address,
        hours,
        whatsappUrl: b.whatsappUrl,
        socials,
      }}
    />
  )
}
