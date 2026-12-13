"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { ChevronDown, X } from "lucide-react"

import { WhatsAppIcon } from "@/components/marketing/whatsapp-icon"
import { cn } from "@/lib/utils"
import { withWhatsAppText } from "@/lib/whatsapp"

type Faq = { question: string; answer: string; link: string }

/** The chat button and its panel of ready-made answers. */
export function ChatHelp({
  greeting,
  faqs,
  whatsappUrl,
  buttonClassName,
}: {
  greeting: string
  faqs: Faq[]
  whatsappUrl: string
  buttonClassName: string
}) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState<number | null>(null)
  const button = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return
      setOpen(false)
      button.current?.focus()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open])

  // Staff can see which question the visitor was reading.
  const chatUrl =
    active === null || !faqs[active]
      ? whatsappUrl
      : withWhatsAppText(
          whatsappUrl,
          `Hello Detail Education, I have a question about: ${faqs[active].question}`
        )

  return (
    <>
      {open && (
        <div
          id="chat-help"
          role="dialog"
          aria-label="Common questions"
          data-lenis-prevent
          className="fixed right-4 bottom-[calc(5.25rem+env(safe-area-inset-bottom))] z-50 flex max-h-[min(32rem,calc(100dvh-7rem))] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-2xl border border-brand-forest/15 bg-white text-brand-charcoal shadow-2xl sm:right-6"
        >
          <p className="bg-brand-forest px-5 py-4 text-sm font-semibold text-white">
            {greeting}
          </p>
          <ul className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
            {faqs.map((faq, index) => (
              <li key={index} className="border-b border-brand-forest/10">
                <button
                  type="button"
                  aria-expanded={active === index}
                  onClick={() => setActive(active === index ? null : index)}
                  className="flex w-full cursor-pointer items-center justify-between gap-3 px-5 py-3 text-left text-sm font-medium text-brand-forest hover:bg-brand-cream focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-gold"
                >
                  {faq.question}
                  <ChevronDown
                    aria-hidden
                    className={cn("size-4 shrink-0", active === index && "rotate-180")}
                  />
                </button>
                {active === index && (
                  <div className="px-5 pb-4 text-sm leading-relaxed text-brand-muted">
                    <p className="whitespace-pre-line">{faq.answer}</p>
                    {faq.link && (
                      <Link
                        href={faq.link}
                        onClick={() => setOpen(false)}
                        className="mt-2 inline-block font-semibold text-brand-forest underline underline-offset-4"
                      >
                        Read more
                      </Link>
                    )}
                  </div>
                )}
              </li>
            ))}
          </ul>
          <div className="grid gap-2 p-4">
            <a
              href={chatUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 rounded-full bg-brand-forest px-4 py-3 text-sm font-semibold text-white hover:bg-brand-forest-dark"
            >
              <WhatsAppIcon className="size-4" /> Chat on WhatsApp
            </a>
            <Link
              href="/online-consultation"
              onClick={() => setOpen(false)}
              className="rounded-full border border-brand-forest/20 px-4 py-2.5 text-center text-sm font-semibold text-brand-forest hover:bg-brand-cream"
            >
              Ask us to contact you
            </Link>
          </div>
        </div>
      )}
      <button
        ref={button}
        type="button"
        aria-label={open ? "Close chat" : "Questions and WhatsApp chat"}
        aria-expanded={open}
        aria-controls="chat-help"
        onClick={() => setOpen(!open)}
        className={buttonClassName}
      >
        {open ? <X aria-hidden className="size-6" /> : <WhatsAppIcon className="size-7" />}
      </button>
    </>
  )
}
