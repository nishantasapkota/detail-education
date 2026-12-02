import { UserRound } from "lucide-react"

import { Reveal } from "@/components/motion/reveal"
import { MediaImage } from "@/components/ui/media-image"
import { cn } from "@/lib/utils"
import type { TeamMember } from "@/services/content.service"

/**
 * Team hierarchy section (#team):
 * - Tier 1: One centered, elevated lead portrait card (featured / first by order)
 * - Tier 2: 4-column portrait card grid underneath
 * Every card uses a full-bleed vertical portrait with a frosted role badge and
 * crisp high-contrast name anchored over a smooth dark gradient scrim.
 */
export function AboutTeam({
  title,
  intro,
  team,
}: {
  title: string
  intro: string
  team: TeamMember[]
}) {
  if (team.length === 0) return null

  const [lead, ...members] = team

  return (
    <section
      id="team"
      aria-labelledby="about-team-heading"
      className="scroll-mt-20 bg-white py-24 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-12">
        <Reveal y={22} className="grid items-end gap-6 border-b border-brand-forest/12 pb-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="inline-flex items-center gap-3 text-[11px] font-semibold tracking-[0.2em] text-amber-800 uppercase">
              <span aria-hidden className="h-px w-8 bg-brand-gold" />
              05 · The People Behind Detail
            </p>
            <h2
              id="about-team-heading"
              className="mt-5 font-serif text-4xl leading-[1.06] tracking-tight text-brand-forest sm:text-5xl"
            >
              {title}
            </h2>
          </div>
          {intro && (
            <p className="max-w-md text-sm leading-relaxed text-brand-muted sm:text-base lg:col-span-5 lg:justify-self-end lg:text-right">
              {intro}
            </p>
          )}
        </Reveal>

        {/* Tier 1: Centered Lead Card */}
        <Reveal className="mt-14 flex justify-center">
          <div className="w-full max-w-[340px] sm:max-w-[370px]">
            <HierarchyPortraitCard member={lead} lead />
          </div>
        </Reveal>

        {/* Tier 2: 4-Column Team Grid */}
        {members.length > 0 && (
          <Reveal
            stagger={0.06}
            className="mt-10 grid grid-cols-1 gap-6 sm:mt-12 sm:grid-cols-2 lg:mt-14 lg:grid-cols-4"
          >
            {members.map((member) => (
              <HierarchyPortraitCard key={member.name} member={member} />
            ))}
          </Reveal>
        )}
      </div>
    </section>
  )
}

function HierarchyPortraitCard({
  member,
  lead = false,
}: {
  member: TeamMember
  lead?: boolean
}) {
  return (
    <article
      className={cn(
        "group relative aspect-[4/5] overflow-hidden rounded-2xl bg-brand-forest transition-shadow duration-300",
        lead
          ? "shadow-[0_28px_65px_-22px_rgb(13_39_31/0.48)] ring-1 ring-brand-forest/15 hover:shadow-[0_34px_75px_-22px_rgb(13_39_31/0.55)]"
          : "shadow-[0_18px_45px_-22px_rgb(13_39_31/0.32)] ring-1 ring-brand-forest/10 hover:shadow-[0_24px_55px_-20px_rgb(13_39_31/0.42)]"
      )}
    >
      {member.photo ? (
        <MediaImage
          src={member.photo}
          alt={member.name}
          fill
          sizes={
            lead
              ? "(min-width: 640px) 370px, 92vw"
              : "(min-width: 1024px) 24vw, (min-width: 640px) 46vw, 92vw"
          }
          className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
        />
      ) : (
        <div
          aria-hidden
          className="relative flex h-full w-full items-center justify-center bg-gradient-to-b from-[#e9ecea] via-[#c7d1cc] to-[#263832]"
        >
          <UserRound
            className="mb-10 size-36 text-brand-forest/45 sm:size-40"
            strokeWidth={1.35}
          />
        </div>
      )}

      {/* Smooth dark gradient scrim for reliable WCAG AA contrast */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-brand-forest-dark/95 via-brand-forest/55 via-45% to-transparent"
      />

      {member.yearsExperience > 0 && (
        <span className="absolute top-3.5 right-3.5 z-10 rounded-full border border-white/15 bg-brand-forest/65 px-2.5 py-1 font-mono text-[10px] font-medium tracking-wider text-brand-gold uppercase backdrop-blur-md">
          {member.yearsExperience}+ yrs
        </span>
      )}

      {/* Bottom Frosted Role Pill + Name */}
      <div className="absolute inset-x-0 bottom-0 z-10 p-4 sm:p-5">
        {member.title && (
          <p className="inline-block max-w-full rounded-lg border border-white/15 bg-white/15 px-2.5 py-1 text-[10px] leading-snug font-semibold tracking-[0.12em] text-[#f5f1e8] uppercase backdrop-blur-md">
            {member.title}
          </p>
        )}
        <h3
          className={cn(
            "mt-2 font-sans font-bold tracking-tight text-white",
            lead ? "text-xl sm:text-[1.35rem]" : "text-lg"
          )}
        >
          {member.name}
        </h3>
        {member.bio && (
          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-emerald-100/80">
            {member.bio}
          </p>
        )}
      </div>
    </article>
  )
}
