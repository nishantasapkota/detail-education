"use client"

import { useRef } from "react"

import { gsap, REDUCED_MOTION, useGSAP } from "@/components/motion/gsap"

/**
 * The about page's signature moment: a wall of the small things we handle,
 * ticked off one after another once the list scrolls into view. Rendered in
 * its finished state, so without JS or with reduced motion every item is
 * simply checked.
 */
export function DetailsLedger({ caption, items }: { caption: string; items: string[] }) {
  const ref = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const el = ref.current
      if (!el) return
      const mm = gsap.matchMedia()
      mm.add(`not ${REDUCED_MOTION}`, () => {
        const step = Math.min(0.07, 2.4 / Math.max(items.length, 1))
        const tl = gsap
          .timeline({ paused: true })
          .from("[data-item]", {
            opacity: 0.32,
            duration: 0.4,
            stagger: step,
            ease: "power1.out",
          })
          .from(
            "[data-tick]",
            {
              scale: 0,
              autoAlpha: 0,
              duration: 0.4,
              stagger: step,
              ease: "back.out(2.4)",
              immediateRender: true,
            },
            "<0.1"
          )

        // Play once a fifth of the list is on screen. The huge top margin counts
        // anything already scrolled past as seen; that case jumps to the end.
        const observer = new IntersectionObserver(
          ([entry]) => {
            if (!entry.isIntersecting) return
            observer.disconnect()
            if (entry.boundingClientRect.bottom < 0) tl.progress(1)
            else tl.play()
          },
          { rootMargin: "100000px 0px -20% 0px" }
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
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-semibold tracking-[0.18em] text-brand-muted uppercase">
            A careful process
          </p>
          <h2 className="mt-2 max-w-xl font-serif text-2xl leading-tight tracking-tight text-brand-forest sm:text-3xl">
            {caption}
          </h2>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full border border-brand-border bg-brand-cream px-3 py-2 text-[10px] font-semibold tracking-[0.12em] text-brand-muted uppercase">
          <span className="font-serif text-lg leading-none text-brand-forest">
            {String(items.length).padStart(2, "0")}
          </span>
          details
        </span>
      </div>
      <ul className="grid gap-2.5 text-sm leading-snug text-brand-charcoal sm:grid-cols-2 xl:grid-cols-3">
        {items.map((item) => (
          <li
            key={item}
            data-item
            className="flex min-h-14 items-start gap-3 rounded-xl border border-brand-border/80 bg-brand-cream/70 px-3.5 py-3"
          >
            <svg
              data-tick
              aria-hidden
              viewBox="0 0 16 16"
              className="mt-0.5 size-4 shrink-0 rounded-full bg-brand-forest p-[3px] text-brand-gold"
            >
              <path
                d="m2.5 8 3.2 3.1 7-7"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            {item}
          </li>
        ))}
      </ul>
    </div>
  )
}
