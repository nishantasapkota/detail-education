"use client"

import { useEffect } from "react"

import { CAMPAIGN_COOKIE, campaignFromSearch } from "@/lib/attribution"

/** Saves campaign tags from the landing URL so later form submits keep them. */
export function CampaignCapture() {
  useEffect(() => {
    const campaign = campaignFromSearch(window.location.search)
    if (!campaign) return
    const thirtyDays = 60 * 60 * 24 * 30
    document.cookie = `${CAMPAIGN_COOKIE}=${encodeURIComponent(campaign)}; path=/; max-age=${thirtyDays}; SameSite=Lax`
  }, [])

  return null
}
