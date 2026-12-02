"use client"

import { useRef } from "react"

import { WhatsAppIcon } from "@/components/marketing/whatsapp-icon"
import { gsap, REDUCED_MOTION, useGSAP } from "@/components/motion/gsap"
import type { HomeContent } from "@/services/content.service"

export function StatsBar({ stats, whatsappUrl }: { stats: HomeContent["stats"]; whatsappUrl: string }) {
  const ref = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const el = ref.current
      if (!el || window.matchMedia(REDUCED_MOTION).matches) return

      const items = Array.from(el.querySelectorAll("[data-stat-item]"))
      if (items.length === 0) return

      gsap.set(items, { autoAlpha: 0, y: 18 })

      const observer = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return
          observer.disconnect()
          if (entry.boundingClientRect.bottom < 0) {
            gsap.set(items, { autoAlpha: 1, y: 0, clearProps: "transform" })
            return
          }
          gsap.to(items, {
            autoAlpha: 1,
            y: 0,
            duration: 0.75,
            ease: "power3.out",
            stagger: 0.08,
            clearProps: "transform",
          })
        },
        { rootMargin: "100000px 0px -8% 0px" }
      )
      observer.observe(el)
      return () => observer.disconnect()
    },
    { scope: ref }
  )

  return (
    <section ref={ref} className="border-b border-gray-100 bg-white py-6">
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-6 md:flex-row md:items-center lg:px-12">
        <dl className="grid flex-1 grid-cols-2 gap-6 sm:grid-cols-4 lg:gap-12">
          {stats.map((s) => (
            <div key={s.value + s.line1} data-stat-item className="group flex cursor-default items-baseline gap-2">
              <dt className="sr-only">{`${s.line1} ${s.line2}`}</dt>
              <dd className="font-serif text-2xl font-bold text-brand-forest transition-colors duration-300 group-hover:text-amber-700 lg:text-3xl">
                {s.value}
              </dd>
              <dd aria-hidden className="text-xs leading-tight font-medium text-gray-500">
                {s.line1}
                <br />
                {s.line2}
              </dd>
            </div>
          ))}
        </dl>
        <a
          data-stat-item
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="group inline-flex w-fit items-center gap-2.5 rounded-full bg-brand-forest-mid px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#073526] hover:shadow-md active:scale-[0.98]"
        >
          <WhatsAppIcon className="size-4 transition-transform duration-200 group-hover:scale-110" />
          WhatsApp
        </a>
      </div>
    </section>
  )
}
