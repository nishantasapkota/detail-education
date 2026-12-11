"use client"

import { motion, useReducedMotion } from "motion/react"
import Link from "next/link"
import { useEffect, useState } from "react"

import { Reveal } from "@/components/motion/reveal"
import { MediaImage } from "@/components/ui/media-image"
import { formatArticleDate } from "@/lib/format"
import type { Article, HomeContent } from "@/services/content.service"
import { articleHref } from "@/lib/article-types"
import type { JournalArticleCard } from "@/types/journal"

/** Home section: up to three published articles with an Apple-style fluid ambient image backdrop on hover. */
export function Journal({
  content: c,
  articles,
}: {
  content: HomeContent
  articles: Article[]
}) {
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null)
  const [ambientSlug, setAmbientSlug] = useState<string | null>(
    () => articles.find((a) => Boolean(a.coverImage))?.slug ?? null
  )
  const reducedMotion = useReducedMotion()

  const coverSlugs = articles
    .filter((article) => Boolean(article.coverImage))
    .map((article) => article.slug)
  const coverKey = coverSlugs.join("|")

  useEffect(() => {
    const slugs = coverKey ? coverKey.split("|") : []
    if (slugs.length === 0) return

    // Pick a random starting article on the client to avoid hydration mismatch.
    setAmbientSlug((current) =>
      current && slugs.includes(current)
        ? slugs[Math.floor(Math.random() * slugs.length)]
        : slugs[Math.floor(Math.random() * slugs.length)]
    )
  }, [coverKey])

  useEffect(() => {
    const slugs = coverKey ? coverKey.split("|") : []
    if (slugs.length <= 1 || hoveredSlug !== null || reducedMotion) return

    const timer = setInterval(() => {
      setAmbientSlug((current) => {
        const others = slugs.filter((slug) => slug !== current)
        return others[Math.floor(Math.random() * others.length)] ?? slugs[0]
      })
    }, 6000)

    return () => clearInterval(timer)
  }, [coverKey, hoveredSlug, reducedMotion])

  if (articles.length === 0) return null

  const activeSlug = hoveredSlug ?? ambientSlug
  const hasActiveBackdrop = articles.some(
    (article) => article.slug === activeSlug && Boolean(article.coverImage)
  )

  return (
    <section
      id="journal"
      onMouseLeave={() => setHoveredSlug(null)}
      className="relative isolate scroll-mt-20 overflow-hidden border-t border-white/10 bg-brand-forest py-24 text-white"
    >
      {/* Pre-mounted ambient backdrop layers for zero-latency, interruptible spring cross-fades */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        {articles.map((article) => {
          if (!article.coverImage) return null
          const isActive = activeSlug === article.slug
          return (
            <motion.div
              key={article.slug}
              initial={false}
              animate={{
                opacity: isActive ? 1 : 0,
                scale: reducedMotion ? 1.02 : isActive ? 1.03 : 1.09,
              }}
              transition={
                reducedMotion
                  ? { duration: 0.2, ease: "easeOut" }
                  : {
                      opacity: { type: "spring", bounce: 0, duration: 0.65 },
                      scale: { type: "spring", bounce: 0, duration: 0.9 },
                    }
              }
              className="absolute inset-0 will-change-[transform,opacity]"
            >
              <MediaImage
                src={article.coverImage}
                alt=""
                fill
                sizes="100vw"
                className="object-cover blur-[6px] saturate-[1.15] contrast-[1.04]"
              />
            </motion.div>
          )
        })}

        {/* Atmospheric forest scrim: lets the hovered photo breathe while keeping every word legible */}
        <motion.div
          initial={false}
          animate={{ opacity: hasActiveBackdrop ? 1 : 0 }}
          transition={
            reducedMotion
              ? { duration: 0.2 }
              : { type: "spring", bounce: 0, duration: 0.55 }
          }
          className="absolute inset-0 bg-gradient-to-b from-brand-forest/88 via-brand-forest/70 to-brand-forest/92"
        />
        <motion.div
          initial={false}
          animate={{ opacity: hasActiveBackdrop ? 1 : 0 }}
          transition={
            reducedMotion
              ? { duration: 0.2 }
              : { type: "spring", bounce: 0, duration: 0.55 }
          }
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_20%,rgb(8_29_23/0.65)_100%)]"
        />
      </div>

      <div className="relative mx-auto max-w-7xl px-6 lg:px-12">
        <Reveal className="mb-14 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <span className="mb-2 block text-[11px] font-semibold tracking-wider text-brand-gold uppercase">
              {c.journalKicker}
            </span>
            <h2 className="font-serif text-3xl font-normal tracking-tight sm:text-4xl lg:text-[44px]">
              {c.journalTitle}
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-emerald-100/85 sm:text-base">
              {c.journalIntro}
            </p>
          </div>
          <Link
            href="/journal"
            className="group inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-brand-gold transition-colors hover:text-white"
          >
            All articles{" "}
            <span className="text-sm transition-transform duration-200 group-hover:translate-x-1.5">
              →
            </span>
          </Link>
        </Reveal>

        <Reveal stagger={0.1} className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {articles.map((a) => (
            <ArticleCard
              key={a.slug}
              article={a}
              dimmed={hoveredSlug !== null && hoveredSlug !== a.slug}
              elevated={hoveredSlug === a.slug}
              onHoverChange={(hovering) =>
                setHoveredSlug((current) =>
                  hovering ? a.slug : current === a.slug ? null : current
                )
              }
            />
          ))}
        </Reveal>
      </div>
    </section>
  )
}

export function ArticleCard({
  article: a,
  tone = "dark",
  dimmed = false,
  elevated = false,
  onHoverChange,
}: {
  article: JournalArticleCard
  tone?: "dark" | "light"
  dimmed?: boolean
  elevated?: boolean
  onHoverChange?: (hovering: boolean) => void
}) {
  const dark = tone === "dark"
  return (
    <article
      onMouseEnter={() => onHoverChange?.(true)}
      onMouseLeave={() => onHoverChange?.(false)}
      onFocus={() => onHoverChange?.(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          onHoverChange?.(false)
        }
      }}
      className={
        dark
          ? `group relative flex flex-col overflow-hidden rounded-2xl border backdrop-blur-md transition-all duration-300 active:scale-[0.99] ${
              elevated
                ? "-translate-y-1.5 border-brand-gold/75 bg-brand-forest-dark/70 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.65)]"
                : dimmed
                  ? "border-white/10 bg-brand-forest-dark/45 opacity-80 shadow-lg hover:-translate-y-1.5 hover:border-brand-gold/60 hover:opacity-100"
                  : "border-white/10 bg-white/10 shadow-lg hover:-translate-y-1.5 hover:border-brand-gold/60 hover:shadow-2xl"
            }`
          : "group relative flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-brand-gold/60 hover:shadow-xl active:scale-[0.99]"
      }
    >
      <div className="relative h-48 w-full overflow-hidden bg-brand-forest-dark">
        {a.coverImage && (
          <MediaImage
            src={a.coverImage}
            alt=""
            fill
            sizes="(min-width: 768px) 33vw, 100vw"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        )}
      </div>
      <div className="flex flex-1 flex-col justify-between p-6">
        <div>
          <div
            className={`mb-3 flex items-center justify-between gap-2 text-[11px] ${dark ? "text-emerald-200/85" : "text-gray-500"}`}
          >
            <span
              className={`rounded px-2.5 py-1 text-[10px] font-semibold tracking-wider uppercase ${dark ? "bg-white/12 text-brand-gold" : "bg-amber-50 text-amber-800"}`}
            >
              {a.category}
            </span>
            <span>
              {a.readMinutes} min read • {formatArticleDate(a.publishedAt)}
            </span>
          </div>
          <h3
            className={`mb-3 font-serif text-xl leading-snug font-semibold transition-colors ${dark ? "group-hover:text-brand-gold" : "text-brand-forest group-hover:text-amber-700"}`}
          >
            {/* The whole card is clickable via this stretched link. */}
            <Link href={articleHref(a)} className="after:absolute after:inset-0">
              {a.title}
            </Link>
          </h3>
          <p
            className={`mb-6 text-xs leading-relaxed ${dark ? "text-emerald-100/80" : "text-gray-600"}`}
          >
            {a.excerpt}
          </p>
        </div>
        <div
          className={`flex items-center justify-between border-t pt-4 text-xs ${dark ? "border-white/10" : "border-gray-100"}`}
        >
          <span
            className={`font-medium ${dark ? "text-emerald-200/65" : "text-gray-500"}`}
          >
            By {a.author}
          </span>
          <span
            className={`inline-flex items-center gap-1 font-semibold transition-all duration-200 group-hover:translate-x-1 ${dark ? "text-brand-gold group-hover:text-white" : "text-brand-forest"}`}
          >
            Read guide →
          </span>
        </div>
      </div>
    </article>
  )
}
