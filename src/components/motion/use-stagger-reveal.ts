"use client"

import { useRef, type RefObject } from "react"

import { gsap, REDUCED_MOTION, useGSAP } from "@/components/motion/gsap"

type StaggerRevealOptions = {
  /** CSS selector for items inside the container (defaults to direct children). */
  selector?: string
  /** Vertical start offset in px on initial scroll reveal. */
  y?: number
  /** Delay between items in seconds. */
  stagger?: number
  /** Duration in seconds for initial reveal. */
  duration?: number
}

/**
 * Staggers a grid or list in when it first enters the viewport, and re-staggers
 * smoothly whenever `triggerKey` changes (filter tab, pagination, row switch).
 * Respects prefers-reduced-motion and clears inline transforms so hover lifts work.
 */
export function useStaggerReveal(
  ref: RefObject<HTMLElement | null>,
  triggerKey: string | number,
  {
    selector = ":scope > *",
    y = 24,
    stagger = 0.06,
    duration = 0.7,
  }: StaggerRevealOptions = {}
) {
  const hasEnteredRef = useRef(false)

  useGSAP(
    () => {
      const el = ref.current
      if (!el || window.matchMedia(REDUCED_MOTION).matches) return

      const targets = Array.from(el.querySelectorAll(selector))
      if (targets.length === 0) return

      if (hasEnteredRef.current) {
        gsap.fromTo(
          targets,
          { autoAlpha: 0, y: Math.min(y, 18) },
          {
            autoAlpha: 1,
            y: 0,
            duration: Math.min(duration, 0.55),
            ease: "power3.out",
            stagger: Math.min(stagger, 0.05),
            clearProps: "transform",
          }
        )
        return
      }

      gsap.set(targets, { autoAlpha: 0, y })

      const observer = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return
          observer.disconnect()
          hasEnteredRef.current = true
          if (entry.boundingClientRect.bottom < 0) {
            gsap.set(targets, { autoAlpha: 1, y: 0, clearProps: "transform" })
            return
          }
          gsap.to(targets, {
            autoAlpha: 1,
            y: 0,
            duration,
            ease: "power3.out",
            stagger,
            clearProps: "transform",
          })
        },
        { rootMargin: "100000px 0px -10% 0px" }
      )
      observer.observe(el)
      return () => observer.disconnect()
    },
    { scope: ref, dependencies: [triggerKey], revertOnUpdate: false }
  )
}
