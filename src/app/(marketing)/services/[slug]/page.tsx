import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"

import { MarketingPageHero } from "@/components/marketing/page-hero"
import { PageCta } from "@/components/marketing/page-cta"
import { getServices } from "@/services/content.service"

export async function generateMetadata({
  params,
}: PageProps<"/services/[slug]">): Promise<Metadata> {
  const { slug } = await params
  const service = (await getServices()).find((item) => item.slug === slug)
  return service
    ? { title: service.title, description: service.summary }
    : { title: "Service not found" }
}

export default async function ServicePage({ params }: PageProps<"/services/[slug]">) {
  const { slug } = await params
  const services = await getServices()
  const service = services.find((item) => item.slug === slug)
  if (!service) notFound()
  const otherServices = services.filter((item) => item.slug !== slug)

  return (
    <>
      <MarketingPageHero
        eyebrow="Study abroad support"
        breadcrumbLabel={`Services / ${service.title}`}
        title={
          <>
            {service.title}
            <em className="text-brand-gold">.</em>
          </>
        }
        description={service.summary}
      />
      <section className="bg-white py-16 lg:py-24">
        <div className="mx-auto grid max-w-7xl gap-12 px-6 lg:grid-cols-12 lg:px-12">
          <article className="lg:col-span-7">
            <p className="text-[11px] font-semibold tracking-[0.18em] text-amber-700 uppercase">
              {service.linkLabel || "Personal guidance"}
            </p>
            <h2 className="mt-3 font-serif text-3xl tracking-tight text-brand-forest sm:text-4xl">
              The work behind this step
            </h2>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-brand-muted">
              Your counsellor will start with your goals, current documents and timeline.
              Together, you can decide what needs attention first and keep track of the
              decisions still ahead.
            </p>
            <div className="mt-9 rounded-2xl border border-brand-border bg-brand-cream/70 p-6 sm:p-8">
              <p className="font-serif text-xl text-brand-forest">
                A careful handoff, without losing context.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-brand-muted">
                You work with the same counsellor throughout the process, so your choices,
                questions and deadlines stay connected.
              </p>
            </div>
          </article>
          <aside className="h-fit rounded-3xl border border-brand-border p-7 lg:col-span-5 lg:mt-2">
            <p className="text-[11px] font-semibold tracking-[0.18em] text-amber-700 uppercase">
              The full journey
            </p>
            <h2 className="mt-3 font-serif text-2xl text-brand-forest">
              Explore the other steps
            </h2>
            <ul className="mt-5 divide-y divide-brand-border">
              {otherServices.map((item) => (
                <li key={item.slug}>
                  <Link
                    href={`/services/${item.slug}`}
                    className="flex items-center justify-between gap-4 py-4 text-sm text-brand-charcoal transition-colors hover:text-amber-800"
                  >
                    <span>{item.title}</span>
                    <span aria-hidden>→</span>
                  </Link>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </section>
      <PageCta
        title="Let’s talk about this step in your plan."
        description="We’ll take time to understand your situation before suggesting what to do next."
      />
    </>
  )
}
