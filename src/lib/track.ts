type TrackWindow = Window & {
  gtag?: (...args: unknown[]) => void
  fbq?: (...args: unknown[]) => void
  ttq?: { track: (event: string) => void }
}

/** Reports a successful enquiry to whichever trackers are loaded. */
export function trackLead(form: string) {
  const w = window as TrackWindow
  w.gtag?.("event", "generate_lead", { form })
  w.fbq?.("track", "Lead", { content_name: form })
  w.ttq?.track("SubmitForm")
}
