import type { Metadata } from "next"

import { AboutHero } from "@/components/about/about-hero"
import { CeoMessage } from "@/components/about/ceo-message"
import { DetailsLedger } from "@/components/about/details-ledger"
import { GoldButton } from "@/components/marketing/gold-button"
import { Reveal } from "@/components/motion/reveal"
import { MediaImage } from "@/components/ui/media-image"
import {
  getAboutContent,
  getBusiness,
  getTeam,
  type TeamMember,
} from "@/services/content.service"

export async function generateMetadata(): Promise<Metadata> {
  const c = await getAboutContent()
  return { title: c.seoTitle, description: c.seoDescription }
}

/** All copy is edited in Admin → Pages → About page; people come from Team. */
export default async function AboutPage() {
  const [c, business, team] = await Promise.all([
    getAboutContent(),
    getBusiness(),
    getTeam(),
  ])
  const featured = team.find((m) => m.featured && m.quote) ?? team.find((m) => m.quote)
  const paragraphs = c.storyBody
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)

  return (
    <>
      <AboutHero content={c} business={business} />

      {c.ledger.length > 0 && (
        <section className="relative overflow-hidden bg-[#f5f1e8] py-20 lg:py-28">
          <div
            aria-hidden
            className="pointer-events-none absolute -top-48 -right-40 size-[36rem] rounded-full border border-brand-forest/5"
          />
          <div className="relative mx-auto grid max-w-7xl items-start gap-10 px-6 lg:grid-cols-12 lg:gap-12 lg:px-12">
            <div className="lg:col-span-4 lg:pt-8">
              <p className="inline-flex items-center gap-3 text-[10px] font-semibold tracking-[0.18em] text-brand-muted uppercase">
                <span className="h-px w-8 bg-brand-gold" />
                The difference is in the detail
              </p>
              <h2 className="mt-6 max-w-sm font-serif text-4xl leading-[1.04] tracking-tight text-brand-forest sm:text-5xl">
                A clear next step, built from the small things.
              </h2>
              <p className="mt-6 max-w-sm text-base leading-relaxed text-brand-muted">
                Every application has moving parts. We keep them visible, explained and on
                time, so you and your family know what comes next.
              </p>
            </div>
            <div className="rounded-[28px] border border-brand-forest/10 bg-white p-5 shadow-[0_24px_80px_-45px_rgb(13_39_31/0.35)] sm:p-8 lg:col-span-8">
              <DetailsLedger caption={c.ledgerCaption} items={c.ledger} />
            </div>
          </div>
        </section>
      )}

      <section className="relative overflow-hidden bg-brand-forest py-24 text-[#f5f1e8] lg:py-32">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 right-0 w-1/2 bg-[radial-gradient(ellipse_at_100%_50%,rgb(227_157_72/0.12),transparent_65%)]"
        />
        <div className="relative mx-auto grid max-w-7xl gap-12 px-6 lg:grid-cols-12 lg:gap-12 lg:px-12">
          <div className="lg:col-span-4">
            <p className="inline-flex items-center gap-3 text-[10px] font-semibold tracking-[0.18em] text-brand-gold uppercase">
              <span className="h-px w-8 bg-brand-gold/70" />
              Why Detail
            </p>
            <h2 className="mt-6 max-w-sm font-serif text-4xl leading-[1.04] tracking-tight text-[#f5f1e8] sm:text-5xl lg:sticky lg:top-32">
              {c.storyTitle}
            </h2>
          </div>
          <Reveal className="lg:col-span-7 lg:col-start-6">
            <div className="max-w-[62ch] space-y-6 font-serif text-[1.1875rem] leading-[1.72] text-[#f5f1e8]/80 sm:text-xl">
              {paragraphs.map((p) => (
                <p key={p.slice(0, 40)}>{p}</p>
              ))}
            </div>
            {featured && (
              <figure className="mt-14 max-w-[52ch] rounded-2xl border border-white/10 bg-white/[0.04] p-6 sm:p-8">
                <div
                  aria-hidden
                  className="mb-5 h-7 font-serif text-5xl leading-none text-brand-gold"
                >
                  “
                </div>
                <blockquote className="font-serif text-2xl leading-snug text-[#f5f1e8] italic sm:text-[1.75rem]">
                  {featured.quote}
                </blockquote>
                <figcaption className="mt-6 border-t border-white/10 pt-4 text-sm text-emerald-100/65">
                  <span className="font-semibold text-[#f5f1e8]">{featured.name}</span>
                  {featured.title && <>, {featured.title}</>}
                </figcaption>
              </figure>
            )}
          </Reveal>
        </div>
      </section>

      <CeoMessage content={c} />

      {c.principles.length > 0 && (
        <section className="bg-white py-24 lg:py-28">
          <div className="mx-auto max-w-7xl px-6 lg:px-12">
            <div className="flex flex-col justify-between gap-5 border-b border-brand-forest/10 pb-8 sm:flex-row sm:items-end">
              <div>
                <p className="mb-4 inline-flex items-center gap-3 text-[10px] font-semibold tracking-[0.18em] text-brand-muted uppercase">
                  <span className="h-px w-8 bg-brand-gold" />
                  Our promise
                </p>
                <h2 className="max-w-xl font-serif text-4xl leading-tight tracking-tight text-brand-forest sm:text-5xl">
                  {c.principlesTitle}
                </h2>
              </div>
              <span className="font-mono text-xs tracking-[0.16em] text-brand-muted/75 uppercase">
                The Detail standard
              </span>
            </div>
            <dl className="mt-8 grid gap-4 sm:grid-cols-2">
              {c.principles.map((p, index) => (
                <div
                  key={p.title}
                  className="group relative overflow-hidden rounded-[24px] border border-brand-border bg-brand-cream/70 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-brand-gold/50 hover:bg-white hover:shadow-[0_22px_55px_-36px_rgb(13_39_31/0.38)] sm:p-8"
                >
                  <div
                    aria-hidden
                    className="absolute top-0 right-0 h-24 w-24 rounded-bl-full bg-brand-gold/10 transition-transform duration-300 group-hover:scale-125"
                  />
                  <dt className="relative flex items-start gap-4 font-serif text-2xl leading-snug text-brand-forest sm:text-[1.75rem]">
                    <span className="mt-1 inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-brand-gold/60 font-sans text-[10px] font-semibold tracking-wide text-brand-forest">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    {p.title}
                  </dt>
                  <dd className="relative mt-5 max-w-[48ch] pl-12 text-sm leading-relaxed text-brand-muted sm:text-base">
                    {p.body}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      )}

      {team.length > 0 && (
        <section id="team" className="scroll-mt-20 bg-brand-cream py-24 lg:py-32">
          <div className="mx-auto max-w-7xl px-6 lg:px-12">
            <div className="flex flex-col justify-between gap-6 border-b border-brand-forest/10 pb-8 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <p className="mb-4 inline-flex items-center gap-3 text-[10px] font-semibold tracking-[0.18em] text-brand-muted uppercase">
                  <span className="h-px w-8 bg-brand-gold" />
                  The people behind Detail
                </p>
                <h2 className="font-serif text-4xl tracking-tight text-brand-forest sm:text-5xl">
                  {c.teamTitle}
                </h2>
              </div>
              {c.teamIntro && (
                <p className="max-w-md text-base leading-relaxed text-brand-muted">
                  {c.teamIntro}
                </p>
              )}
            </div>
            {team.length === 1 ? (
              <SoloMember member={team[0]} showQuote={team[0] !== featured} />
            ) : (
              <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {team.map((m) => (
                  <li
                    key={m.name}
                    className="group overflow-hidden rounded-[28px] border border-brand-forest/10 bg-white p-3 shadow-[0_10px_40px_-28px_rgb(13_39_31/0.4)] transition-all duration-300 hover:-translate-y-1 hover:border-brand-gold/40 hover:shadow-[0_24px_60px_-34px_rgb(13_39_31/0.42)]"
                  >
                    <Portrait member={m} className="rounded-[20px]" />
                    <MemberText member={m} className="px-4 pt-5 pb-4" />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}

      <section className="relative overflow-hidden bg-brand-forest py-24 text-white lg:py-28">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-44 -left-40 size-[34rem] rounded-full border border-white/5"
        />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-6 lg:grid-cols-12 lg:gap-14 lg:px-12">
          <div className="lg:col-span-6">
            <p className="mb-5 inline-flex items-center gap-3 text-[10px] font-semibold tracking-[0.18em] text-brand-gold uppercase">
              <span className="h-px w-8 bg-brand-gold/70" />
              Visit us in Putalisadak
            </p>
            <h2 className="max-w-xl font-serif text-4xl leading-[1.04] tracking-tight text-[#F5F1E8] sm:text-5xl lg:text-6xl">
              {c.visitTitle}
            </h2>
            <p className="mt-6 max-w-[44ch] text-lg leading-relaxed text-emerald-100/75">
              {c.visitText}
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-4">
              <GoldButton href="/#consultation">{c.visitCta}</GoldButton>
              {business.mapUrl && (
                <a
                  href={business.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-medium text-emerald-100 underline decoration-white/30 underline-offset-4 transition-colors hover:text-white hover:decoration-brand-gold"
                >
                  Open in Google Maps
                </a>
              )}
            </div>
          </div>
          <dl className="grid content-start gap-3 sm:grid-cols-2 lg:col-span-5 lg:col-start-8">
            <Fact label="Office" className="sm:col-span-2">
              {business.address}
            </Fact>
            <Fact label="Open">{business.hours}</Fact>
            <Fact label="WhatsApp">
              <a
                href={business.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-white/30 underline-offset-4 hover:decoration-brand-gold"
              >
                Message us on WhatsApp
              </a>
            </Fact>
            {business.phone && (
              <Fact label="Phone">
                <a href={`tel:${business.phone}`} className="hover:text-brand-gold">
                  {business.phone}
                </a>
              </Fact>
            )}
            {business.email && (
              <Fact label="Email">
                <a href={`mailto:${business.email}`} className="hover:text-brand-gold">
                  {business.email}
                </a>
              </Fact>
            )}
          </dl>
        </div>
      </section>
    </>
  )
}

function Fact({
  label,
  children,
  className = "",
}: {
  label: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <div
      className={`rounded-2xl border border-white/10 bg-white/[0.05] p-5 ${className}`}
    >
      <dt className="text-[10px] font-semibold tracking-[0.16em] text-emerald-100/55 uppercase">
        {label}
      </dt>
      <dd className="mt-3 text-sm leading-relaxed text-[#F5F1E8] sm:text-base">
        {children}
      </dd>
    </div>
  )
}

function Portrait({
  member,
  className = "",
}: {
  member: TeamMember
  className?: string
}) {
  return (
    <div
      className={`relative aspect-[4/5] overflow-hidden rounded-2xl ${member.photo ? "bg-brand-forest" : "bg-brand-mint"} ${className}`}
    >
      {member.photo ? (
        <MediaImage
          src={member.photo}
          alt={member.name}
          fill
          sizes="(min-width: 1024px) 380px, 90vw"
          className="object-cover"
        />
      ) : (
        <span
          aria-hidden
          className="absolute inset-0 flex items-center justify-center font-serif text-[9rem] text-brand-forest/15 italic select-none"
        >
          {member.name[0]}
        </span>
      )}
    </div>
  )
}

function MemberText({
  member,
  className = "",
}: {
  member: TeamMember
  className?: string
}) {
  return (
    <div className={className}>
      <h3 className="font-serif text-2xl text-brand-forest">{member.name}</h3>
      {(member.title || member.yearsExperience > 0) && (
        <p className="mt-1 text-sm text-brand-muted">
          {member.title}
          {member.title && member.yearsExperience > 0 && ", "}
          {member.yearsExperience > 0 &&
            `${member.yearsExperience} years advising students`}
        </p>
      )}
      {member.bio && (
        <p className="mt-4 max-w-[52ch] leading-relaxed text-brand-charcoal/85">
          {member.bio}
        </p>
      )}
    </div>
  )
}

function SoloMember({ member, showQuote }: { member: TeamMember; showQuote: boolean }) {
  return (
    <div className="mt-10 grid items-center gap-8 rounded-[28px] border border-brand-forest/10 bg-white p-4 shadow-[0_10px_40px_-28px_rgb(13_39_31/0.4)] md:grid-cols-12 md:gap-10 md:p-8">
      <Portrait
        member={member}
        className="max-w-xs rounded-[20px] md:col-span-4 md:max-w-none lg:col-span-3"
      />
      <div className="md:col-span-8 lg:col-span-6 lg:col-start-5">
        {showQuote && member.quote && (
          <blockquote className="mb-8 border-l-2 border-brand-gold pl-5 font-serif text-2xl leading-snug text-brand-forest italic sm:text-3xl">
            “{member.quote}”
          </blockquote>
        )}
        <MemberText member={member} />
      </div>
    </div>
  )
}
