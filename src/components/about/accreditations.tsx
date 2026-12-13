import { BadgeCheck } from "lucide-react"

import { MediaImage } from "@/components/ui/media-image"
import type { BusinessContent } from "@/services/content.service"

/** Registration and approvals entered in Admin → Business. Hidden when empty. */
export function Accreditations({ items }: { items: BusinessContent["accreditations"] }) {
  const listed = items.filter((item) => item.name)
  if (listed.length === 0) return null

  return (
    <section aria-labelledby="accreditations-heading" className="bg-white py-16 lg:py-20">
      <div className="mx-auto max-w-7xl px-6 lg:px-12">
        <h2 id="accreditations-heading" className="font-serif text-3xl text-brand-forest">
          Registration and accreditation
        </h2>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {listed.map((item) => (
            <li
              key={item.name + item.reference}
              className="rounded-2xl border border-brand-border bg-brand-cream/60 p-5"
            >
              <div className="flex gap-3">
                <BadgeCheck aria-hidden className="size-5 shrink-0 text-amber-700" />
                <div>
                  <p className="font-medium text-brand-forest">{item.name}</p>
                  {item.reference && (
                    <p className="mt-1 text-sm text-brand-muted">{item.reference}</p>
                  )}
                </div>
              </div>
              {item.image && (
                <a
                  href={item.image}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`View the ${item.name} certificate in full`}
                  className="relative mt-4 block aspect-[4/3] overflow-hidden rounded-lg border border-brand-border bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold"
                >
                  <MediaImage
                    src={item.image}
                    alt={`${item.name} certificate`}
                    fill
                    sizes="(min-width: 1024px) 360px, (min-width: 640px) 45vw, 90vw"
                    className="object-contain"
                  />
                </a>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
