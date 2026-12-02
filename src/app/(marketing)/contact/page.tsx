import type { Metadata } from "next"
import { ArrowUpRight, Clock3, Mail, MapPin, Phone } from "lucide-react"

import { ContactMessageForm } from "@/components/marketing/contact-message-form"
import { MarketingPageHero } from "@/components/marketing/page-hero"
import { Reveal } from "@/components/motion/reveal"
import { getBusiness } from "@/services/content.service"

export const metadata: Metadata = {
  title: "Contact Detail",
  description:
    "Visit Detail Education Consultancy in Baneshwor, Kathmandu, or at our Belbari and Pathari branches.",
}

function telephoneHref(phone: string) {
  return "tel:" + phone.replace(/[^\d+]/g, "")
}

function splitContactValues(value: string) {
  return value
    .split(/[\n,]/)
    .map((item) => item.trim())
    .filter(Boolean)
}

export default async function ContactPage() {
  const business = await getBusiness()
  const branches = business.branches ?? []
  const primaryOffice = branches[0]
  const primaryEmail =
    (primaryOffice && splitContactValues(primaryOffice.emails)[0]) || business.email
  const primaryPhone =
    (primaryOffice && splitContactValues(primaryOffice.phones)[0]) || business.phone
  const primaryHours = primaryOffice?.hours || business.hours

  return (
    <>
      <MarketingPageHero
        eyebrow="Contact"
        title={
          <>
            We’re here to <em className="text-brand-gold">listen.</em>
          </>
        }
        description="Bring your questions, your family and whatever details you already have. We’ll help you find a clear next step."
      />

      <section className="bg-brand-cream/60 py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-12">
          <div className="grid items-start gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
            <Reveal y={24} className="py-2 lg:py-8">
              <p className="text-[11px] font-semibold tracking-[0.18em] text-amber-700 uppercase">
                Start a conversation
              </p>
              <h2 className="mt-4 max-w-lg font-serif text-4xl leading-tight tracking-tight text-brand-forest sm:text-5xl">
                Tell us what’s on your mind.
              </h2>
              <p className="mt-5 max-w-lg text-base leading-relaxed text-brand-muted">
                Ask about studying abroad, applications, or visiting an office. Send a
                message and our team will follow up by email or phone.
              </p>

              <div className="mt-9 space-y-3">
                {primaryEmail && (
                  <a
                    href={"mailto:" + primaryEmail}
                    className="group flex items-center gap-4 rounded-2xl border border-brand-border bg-white/75 p-4 transition-colors hover:border-brand-gold"
                  >
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-brand-cream text-brand-forest">
                      <Mail aria-hidden className="size-5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[10px] font-semibold tracking-[0.14em] text-brand-muted uppercase">
                        Email our team
                      </span>
                      <span className="mt-1 block text-sm font-medium break-all text-brand-forest">
                        {primaryEmail}
                      </span>
                    </span>
                    <ArrowUpRight
                      aria-hidden
                      className="size-4 shrink-0 text-brand-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  </a>
                )}

                {primaryPhone && (
                  <a
                    href={telephoneHref(primaryPhone)}
                    className="group flex items-center gap-4 rounded-2xl border border-brand-border bg-white/75 p-4 transition-colors hover:border-brand-gold"
                  >
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-brand-cream text-brand-forest">
                      <Phone aria-hidden className="size-5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[10px] font-semibold tracking-[0.14em] text-brand-muted uppercase">
                        Call the head office
                      </span>
                      <span className="mt-1 block text-sm font-medium text-brand-forest">
                        {primaryPhone}
                      </span>
                    </span>
                    <ArrowUpRight
                      aria-hidden
                      className="size-4 shrink-0 text-brand-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  </a>
                )}
              </div>

              <div className="mt-7 flex items-start gap-3 text-sm text-brand-muted">
                <Clock3 className="mt-0.5 size-4 shrink-0 text-amber-700" />
                <span>{primaryHours}</span>
              </div>

              <a
                href={business.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-8 inline-flex items-center gap-2 rounded-full bg-brand-forest px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-forest-mid"
              >
                Message us on WhatsApp
                <ArrowUpRight aria-hidden className="size-4" />
              </a>
            </Reveal>

            <Reveal
              delay={0.12}
              y={24}
              className="rounded-3xl border border-brand-border bg-white p-6 shadow-[0_18px_60px_-40px_rgba(25,54,42,0.35)] sm:p-9 lg:p-10"
            >
              <div className="mb-7 flex items-start justify-between gap-4 border-b border-brand-border pb-6">
                <div>
                  <p className="text-[10px] font-semibold tracking-[0.18em] text-amber-700 uppercase">
                    Send a message
                  </p>
                  <h3 className="mt-2 font-serif text-2xl text-brand-forest sm:text-3xl">
                    We’ll get back to you.
                  </h3>
                </div>
                <span className="hidden size-11 shrink-0 items-center justify-center rounded-full bg-brand-cream text-sm font-semibold text-brand-forest sm:flex">
                  01
                </span>
              </div>
              <ContactMessageForm />
            </Reveal>
          </div>

          <div className="mt-20 border-t border-brand-forest/10 pt-14 lg:mt-24 lg:pt-16">
            <Reveal y={20} className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.18em] text-amber-700 uppercase">
                  Visit or reach us
                </p>
                <h2 className="mt-3 font-serif text-3xl text-brand-forest sm:text-4xl">
                  Find your nearest office.
                </h2>
              </div>
              <p className="max-w-xl text-sm leading-relaxed text-brand-muted sm:text-right">
                Meet our counsellors in Kathmandu, Belbari or Pathari. Maps and branch
                details are below.
              </p>
            </Reveal>

            {branches.length > 0 ? (
              <Reveal stagger={0.09} y={26} className="grid items-stretch gap-6 md:grid-cols-2 xl:grid-cols-3">
                {branches.map((office) => {
                  const phones = splitContactValues(office.phones)
                  const emails = splitContactValues(office.emails)
                  const mapUrl =
                    office.mapUrl ||
                    "https://www.google.com/maps/search/?api=1&query=" +
                      encodeURIComponent(office.address)

                  return (
                    <article
                      key={office.name + office.address}
                      className="flex flex-col overflow-hidden rounded-3xl border border-brand-border bg-white shadow-sm transition-shadow hover:shadow-lg"
                    >
                      <iframe
                        title={"Map for " + office.name}
                        src={
                          "https://maps.google.com/maps?q=" +
                          encodeURIComponent(office.address + ", Nepal") +
                          "&output=embed"
                        }
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                        className="aspect-[16/9] w-full border-0 bg-brand-cream"
                      />
                      <div className="flex flex-1 flex-col p-6 sm:p-7">
                        <div className="flex items-start justify-between gap-3">
                          <h3 className="font-serif text-2xl text-brand-forest">
                            {office.name}
                          </h3>
                          <MapPin
                            aria-hidden
                            className="mt-1 size-5 shrink-0 text-amber-700"
                          />
                        </div>
                        <p className="mt-2 text-sm leading-relaxed text-brand-muted">
                          {office.address}
                        </p>
                        <a
                          href={mapUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-brand-forest underline decoration-brand-gold underline-offset-4"
                        >
                          Open in Google Maps
                          <ArrowUpRight aria-hidden className="size-3.5" />
                        </a>

                        <div className="mt-6 space-y-3 border-t border-brand-border pt-5 text-xs text-brand-muted">
                          <div className="flex items-start gap-2.5">
                            <Clock3 className="mt-0.5 size-3.5 shrink-0 text-amber-700" />
                            <span>{office.hours}</span>
                          </div>
                          {phones.length > 0 && (
                            <div className="flex items-start gap-2.5">
                              <Phone className="mt-0.5 size-3.5 shrink-0 text-amber-700" />
                              <span className="flex flex-wrap gap-x-3 gap-y-1">
                                {phones.map((phone) => (
                                  <a
                                    key={phone}
                                    href={telephoneHref(phone)}
                                    className="hover:text-brand-forest"
                                  >
                                    {phone}
                                  </a>
                                ))}
                              </span>
                            </div>
                          )}
                          {emails.length > 0 && (
                            <div className="flex items-start gap-2.5">
                              <Mail className="mt-0.5 size-3.5 shrink-0 text-amber-700" />
                              <span className="flex min-w-0 flex-col gap-1">
                                {emails.map((email) => (
                                  <a
                                    key={email}
                                    href={"mailto:" + email}
                                    className="break-all hover:text-brand-forest"
                                  >
                                    {email}
                                  </a>
                                ))}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </article>
                  )
                })}
              </Reveal>
            ) : (
              <p className="rounded-3xl border border-brand-border bg-white px-6 py-10 text-center text-sm text-brand-muted">
                Office locations will be listed here soon. Contact our team on WhatsApp
                for assistance.
              </p>
            )}
          </div>
        </div>
      </section>
    </>
  )
}
