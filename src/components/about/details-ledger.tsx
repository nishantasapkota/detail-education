"use client"

import { useRef, useState } from "react"
import { Check, ChevronDown, ChevronUp } from "lucide-react"

import { gsap, REDUCED_MOTION, useGSAP } from "@/components/motion/gsap"
import { cn } from "@/lib/utils"

const MOBILE_INITIAL_COUNT = 12

/**
 * The about page's signature moment: an open-air, hairline-ruled editorial
 * ledger of the concrete details checked on every student's file. Items tick
 * off smoothly in sequence as the ledger enters view, and render immediately
 * in their checked state when JS is absent or reduced motion is preferred.
 */
export function DetailsLedger({ caption, items }: { caption: string; items: string[] }) {
  const ref = useRef<HTMLDivElement>(null)
  const [mobileExpanded, setMobileExpanded] = useState(false)
  const [checkedCount, setCheckedCount] = useState(items.length)
  const hasOverflowOnMobile = items.length > MOBILE_INITIAL_COUNT

  useGSAP(
    () => {
      const el = ref.current
      if (!el) return
      const mm = gsap.matchMedia()
      mm.add(`not ${REDUCED_MOTION}`, () => {
        const counter = { value: 0 }
        const step = Math.min(0.055, 2.0 / Math.max(items.length, 1))
        const totalDuration = Math.max(0.6, step * items.length + 0.35)

        const tl = gsap
          .timeline({ paused: true })
          .from("[data-ledger-row]", {
            opacity: 0.28,
            y: 6,
            duration: 0.35,
            stagger: step,
            ease: "power2.out",
            clearProps: "opacity,transform",
          })
          .from(
            "[data-ledger-tick]",
            {
              scale: 0.3,
              autoAlpha: 0,
              duration: 0.35,
              stagger: step,
              ease: "back.out(2.2)",
              immediateRender: true,
              clearProps: "opacity,visibility,transform",
            },
            "<0.08"
          )
          .to(
            counter,
            {
              value: items.length,
              duration: totalDuration,
              ease: "power1.out",
              onUpdate: () => setCheckedCount(Math.round(counter.value)),
            },
            0
          )

        const observer = new IntersectionObserver(
          ([entry]) => {
            if (!entry.isIntersecting) return
            observer.disconnect()
            if (entry.boundingClientRect.bottom < 0) {
              tl.progress(1)
              setCheckedCount(items.length)
            } else {
              setCheckedCount(0)
              tl.play()
            }
          },
          { rootMargin: "100000px 0px -15% 0px" }
        )
        observer.observe(el)
        return () => observer.disconnect()
      })
      return () => mm.revert()
    },
    { scope: ref, dependencies: [items.length] }
  )

  return (
    <div ref={ref}>
      {/* Editorial Header Row */}
      <div className="grid items-end gap-8 pb-10 lg:grid-cols-12 lg:pb-12">
        <div className="lg:col-span-7">
          <p className="inline-flex items-center gap-3 text-[11px] font-semibold tracking-[0.2em] text-amber-800 uppercase">
            <span aria-hidden className="h-px w-8 bg-brand-gold" />
            01 · The Detail Ledger
          </p>
          <h2 className="mt-5 max-w-2xl font-serif text-3xl leading-[1.08] tracking-tight text-brand-forest sm:text-4xl lg:text-[2.75rem]">
            {caption}
          </h2>
        </div>

        <div className="flex flex-col gap-5 lg:col-span-5 lg:items-end lg:text-right">
          <p className="max-w-md text-sm leading-relaxed text-brand-muted sm:text-base">
            Every study abroad file has dozens of quiet moving parts. We keep each one
            visible, explained, and tracked — so nothing catches you or your family by
            surprise.
          </p>
          <div className="inline-flex items-baseline gap-3 self-start border-l-2 border-brand-gold pl-4 lg:self-end lg:border-r-2 lg:border-l-0 lg:pr-4 lg:pl-0">
            <span className="font-serif text-3xl leading-none font-medium tracking-tight text-brand-forest tabular-nums sm:text-4xl">
              {String(checkedCount).padStart(2, "0")}
              <span className="text-brand-forest/30">/</span>
              {String(items.length).padStart(2, "0")}
            </span>
            <span className="text-[11px] font-semibold tracking-[0.16em] text-brand-muted uppercase">
              Checkpoints verified
            </span>
          </div>
        </div>
      </div>

      {/* Hairline-Ruled Architectural Ledger Sheet */}
      <div className="overflow-hidden rounded-2xl border border-brand-forest/12 bg-[#fdfbf7] shadow-[0_24px_70px_-48px_rgb(13_39_31/0.28)]">
        <div className="flex items-center justify-between border-b border-brand-forest/12 bg-brand-forest/[0.025] px-5 py-3.5 sm:px-7">
          <span className="font-mono text-[11px] tracking-[0.16em] text-brand-muted uppercase">
            Student File Standard · Putalisadak Office
          </span>
          <span className="inline-flex items-center gap-2 text-[11px] font-medium text-brand-forest">
            <span aria-hidden className="size-1.5 rounded-full bg-emerald-700" />
            Included for every student
          </span>
        </div>

        <ol className="-mb-px grid divide-y divide-brand-forest/10 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-3">
          {items.map((item, index) => {
            const hiddenOnMobile =
              hasOverflowOnMobile && !mobileExpanded && index >= MOBILE_INITIAL_COUNT
            return (
              <li
                key={item}
                data-ledger-row
                className={cn(
                  "group relative flex items-start gap-3.5 border-brand-forest/10 px-5 py-4 transition-colors duration-200 hover:bg-brand-gold/[0.07] sm:border-b sm:px-6 sm:py-4.5",
                  // Clean vertical column rules on tablet (2-col) and desktop (3-col)
                  index % 2 === 1 && "sm:border-l lg:border-l-0",
                  index % 3 !== 0 && "lg:border-l",
                  hiddenOnMobile && "hidden sm:flex"
                )}
              >
                <span className="mt-0.5 w-6 shrink-0 font-mono text-[11px] font-medium text-brand-muted/75 tabular-nums transition-colors duration-200 group-hover:text-amber-800">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="flex-1 text-sm leading-snug text-brand-charcoal">
                  {item}
                </span>
                <span
                  data-ledger-tick
                  aria-hidden
                  className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-brand-forest/10 text-brand-forest transition-colors duration-200 group-hover:bg-brand-forest group-hover:text-brand-gold"
                >
                  <Check className="size-3" strokeWidth={2.5} />
                </span>
              </li>
            )
          })}
        </ol>

        {hasOverflowOnMobile && (
          <div className="border-t border-brand-forest/10 bg-brand-forest/[0.02] p-3 text-center sm:hidden">
            <button
              type="button"
              onClick={() => setMobileExpanded((prev) => !prev)}
              aria-expanded={mobileExpanded}
              className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold text-brand-forest transition-colors duration-200 hover:bg-brand-forest/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold"
            >
              {mobileExpanded ? (
                <>
                  Show fewer checkpoints
                  <ChevronUp aria-hidden className="size-4" />
                </>
              ) : (
                <>
                  Show all {items.length} checkpoints (+
                  {items.length - MOBILE_INITIAL_COUNT} more)
                  <ChevronDown aria-hidden className="size-4" />
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
