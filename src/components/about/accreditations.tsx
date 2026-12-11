import { BadgeCheck } from "lucide-react"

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
              className="flex gap-3 rounded-2xl border border-brand-border bg-brand-cream/60 p-5"
            >
              <BadgeCheck aria-hidden className="size-5 shrink-0 text-amber-700" />
              <div>
                <p className="font-medium text-brand-forest">{item.name}</p>
                {item.reference && (
                  <p className="mt-1 text-sm text-brand-muted">{item.reference}</p>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
