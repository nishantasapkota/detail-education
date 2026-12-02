import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Suspense } from "react"
import { ArrowLeft, ArrowRight, Check } from "lucide-react"

import { RichContent } from "@/components/journal/rich-content"
import { GoldButton } from "@/components/marketing/gold-button"
import { PageCta } from "@/components/marketing/page-cta"
import { WhatsAppIcon } from "@/components/marketing/whatsapp-icon"
import { Reveal } from "@/components/motion/reveal"
import { getServiceIcon } from "@/components/services/service-icon"
import { MediaImage } from "@/components/ui/media-image"
import { getBusiness, getService, getServices } from "@/services/content.service"

export async function generateMetadata({
  params,
}: PageProps<"/services/[slug]">): Promise<Metadata> {
  const { slug } = await params
  const service = await getService(slug)
  if (!service) return { title: "Service not found" }
  return {
    title: service.seoTitle ?? service.title,
    description: service.seoDescription ?? service.summary,
    openGraph: service.coverImage ? { images: [service.coverImage] } : undefined,
  }
}

export default function ServiceDetailPage({ params }: PageProps<"/services/[slug]">) {
  return (
    <Suspense fallback={<div className="min-h-[60vh] bg-[#f5f1e8]" />}>
      <ServiceDetailView params={params} />
    </Suspense>
  )
}

async function ServiceDetailView({
  params,
}: Pick<PageProps<"/services/[slug]">, "params">) {
  const { slug } = await params
  const [service, allServices, business] = await Promise.all([
    getService(slug),
    getServices(),
    getBusiness(),
  ])
  if (!service) notFound()

  const otherServices = allServices.filter((item) => item.slug !== service.slug)
  const Icon = getServiceIcon(service.slug, service.category)

  return (
    <>
      {/* Editorial Forest Header */}
      <header className="relative isolate overflow-hidden bg-brand-forest text-[#f5f1e8]">
        <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -top-36 right-[-8%] size-[32rem] animate-breathe rounded-full bg-brand-gold/12 blur-3xl motion-reduce:animate-none" />
          <div className="absolute -bottom-48 left-[-8%] size-[28rem] rounded-full bg-brand-forest-mid/55 blur-3xl" />
          <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-brand-gold/55 to-transparent" />
        </div>

        <div className="relative mx-auto max-w-7xl px-6 pt-12 pb-16 lg:px-12 lg:pt-16 lg:pb-20">
          <Reveal y={12} className="flex flex-wrap items-center justify-between gap-4">
            <nav aria-label="Breadcrumb" className="text-xs text-emerald-100/70">
              <Link href="/" className="transition-colors hover:text-white">
                Home
              </Link>
              <span aria-hidden className="mx-2 text-brand-gold">
                /
              </span>
              <Link href="/services" className="transition-colors hover:text-white">
                Services
              </Link>
              <span aria-hidden className="mx-2 text-brand-gold">
                /
              </span>
              <span aria-current="page" className="font-medium text-[#f5f1e8]">
                {service.title}
              </span>
            </nav>

            <Link
              href="/services"
              className="inline-flex min-h-9 cursor-pointer items-center gap-2 text-xs font-medium text-emerald-100/80 transition-colors hover:text-white"
            >
              <ArrowLeft aria-hidden className="size-3.5" />
              All services
            </Link>
          </Reveal>

          <Reveal stagger={0.08} y={20} delay={0.06} className="mt-10 max-w-4xl">
            <div className="inline-flex items-center gap-3">
              <span
                aria-hidden
                className="flex size-9 items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] text-brand-gold"
              >
                <Icon className="size-4.5" strokeWidth={1.8} />
              </span>
              <p className="text-[11px] font-semibold tracking-[0.2em] text-brand-gold uppercase">
                {service.category}
              </p>
            </div>

            <h1 className="mt-5 font-serif text-4xl leading-[1.06] tracking-tight text-balance sm:text-5xl lg:text-6xl">
              {service.title}
              <em className="text-brand-gold">.</em>
            </h1>

            {service.tagline && (
              <p className="mt-4 font-serif text-xl text-brand-gold/95 italic sm:text-2xl">
                {service.tagline}
              </p>
            )}

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-emerald-100/80 sm:text-lg">
              {service.summary}
            </p>
          </Reveal>
        </div>
      </header>

      {/* Main Content + Sticky Sidebar */}
      <section className="bg-white py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-12">
          {service.coverImage && (
            <Reveal y={22} className="mb-12 overflow-hidden rounded-3xl border border-brand-forest/10 bg-brand-forest shadow-[0_24px_70px_-44px_rgb(13_39_31/0.4)]">
              <div className="relative aspect-[21/9] w-full">
                <MediaImage
                  src={service.coverImage}
                  alt={service.title}
                  fill
                  priority
                  sizes="(min-width: 1280px) 1184px, 94vw"
                  className="object-cover"
                />
              </div>
            </Reveal>
          )}

          <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-14">
            {/* Rich CMS Detail Body */}
            <article className="lg:col-span-8">
              <Reveal stagger={0.1} y={22}>
              {service.body ? (
                <RichContent className="max-w-[68ch] text-[17px] leading-[1.82] text-brand-charcoal/90 [&_h2]:text-brand-forest [&_h3]:text-brand-forest [&_strong]:text-brand-forest">
                  {service.body}
                </RichContent>
              ) : (
                <div className="max-w-[65ch] space-y-5 text-base leading-relaxed text-brand-charcoal/90">
                  <p>{service.summary}</p>
                  <p className="text-brand-muted">
                    Our counsellors in Kathmandu work one-on-one with you and your family
                    to map out the exact documents, timelines, and decisions required for
                    this stage.
                  </p>
                </div>
              )}

              {/* Direct Consultation Callout */}
              <div className="mt-14 rounded-2xl border border-brand-forest/12 bg-[#f5f1e8] p-7 sm:p-9">
                <p className="text-[11px] font-semibold tracking-[0.18em] text-amber-800 uppercase">
                  One-on-one guidance
                </p>
                <h2 className="mt-2 font-serif text-2xl text-brand-forest sm:text-3xl">
                  Ready to talk through {service.title.toLowerCase()}?
                </h2>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-brand-muted sm:text-base">
                  Bring your questions and any documents you already have. Your first
                  session is free, and parents are always welcome.
                </p>
                <div className="mt-6 flex flex-wrap items-center gap-3.5">
                  <GoldButton href="/#consultation" size="sm">
                    Book free counselling
                  </GoldButton>
                  <a
                    href={business.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-brand-forest/20 bg-white px-5 text-xs font-semibold text-brand-forest transition-colors duration-200 hover:border-brand-gold hover:text-amber-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold"
                  >
                    <WhatsAppIcon className="size-4 text-emerald-700" />
                    Message on WhatsApp
                  </a>
                </div>
              </div>
              </Reveal>
            </article>

            {/* Sticky Sidebar: Highlights + Other Services */}
            <aside className="lg:sticky lg:top-28 lg:col-span-4">
              <Reveal stagger={0.1} delay={0.12} y={22} className="space-y-6">
              {service.highlights.length > 0 && (
                <div className="rounded-2xl border border-brand-forest/12 bg-[#fdfbf7] p-6 sm:p-7">
                  <p className="text-[11px] font-semibold tracking-[0.18em] text-amber-800 uppercase">
                    What&apos;s included
                  </p>
                  <h2 className="mt-2 font-serif text-2xl text-brand-forest">
                    Key areas covered
                  </h2>
                  <ul className="mt-5 space-y-3 border-t border-brand-forest/10 pt-5">
                    {service.highlights.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-3 text-sm leading-snug text-brand-charcoal"
                      >
                        <span
                          aria-hidden
                          className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-brand-forest text-brand-gold"
                        >
                          <Check className="size-3" strokeWidth={2.5} />
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {otherServices.length > 0 && (
                <nav
                  aria-label="Other services"
                  className="rounded-2xl border border-brand-forest/12 bg-white p-6 sm:p-7"
                >
                  <p className="text-[11px] font-semibold tracking-[0.18em] text-brand-muted uppercase">
                    More services
                  </p>
                  <h2 className="mt-2 font-serif text-2xl text-brand-forest">
                    Explore all support
                  </h2>
                  <ul className="mt-4 divide-y divide-brand-forest/10">
                    {otherServices.map((item) => (
                      <li key={item.slug}>
                        <Link
                          href={`/services/${item.slug}`}
                          className="group flex min-h-11 cursor-pointer items-center justify-between gap-3 py-3 text-sm text-brand-charcoal transition-colors duration-200 hover:text-amber-800 focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold"
                        >
                          <span>{item.title}</span>
                          <ArrowRight
                            aria-hidden
                            className="size-4 shrink-0 text-brand-muted transition-transform duration-200 group-hover:translate-x-1 group-hover:text-amber-800"
                          />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </nav>
              )}
              </Reveal>
            </aside>
          </div>
        </div>
      </section>

      <PageCta
        title="Start with a calm, honest conversation."
        description="Tell us what you are planning and we will map out the right next steps together."
        action="Book free counselling"
        href="/#consultation"
      />
    </>
  )
}
