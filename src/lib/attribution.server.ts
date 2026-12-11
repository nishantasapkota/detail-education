import "server-only"

import { cookies } from "next/headers"

import { CAMPAIGN_COOKIE, CAMPAIGN_MAX_LENGTH } from "@/lib/attribution"

export async function readCampaign() {
  const value = (await cookies()).get(CAMPAIGN_COOKIE)?.value ?? ""
  return value.slice(0, CAMPAIGN_MAX_LENGTH)
}
