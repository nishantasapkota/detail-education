/** First-party cookie remembering which campaign brought a visitor. */
export const CAMPAIGN_COOKIE = "detail_campaign"
export const CAMPAIGN_MAX_LENGTH = 200

/** "source / medium / campaign" from a landing URL, or "" for a direct visit. */
export function campaignFromSearch(search: string) {
  const params = new URLSearchParams(search)
  const utm = ["utm_source", "utm_medium", "utm_campaign"]
    .map((key) => params.get(key)?.trim())
    .filter(Boolean)
    .join(" / ")
  if (utm) return utm.slice(0, CAMPAIGN_MAX_LENGTH)
  if (params.has("fbclid")) return "facebook / link"
  if (params.has("ttclid")) return "tiktok / link"
  if (params.has("gclid")) return "google / ad"
  return ""
}
