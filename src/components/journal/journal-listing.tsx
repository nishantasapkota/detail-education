import Link from "next/link"

import { JournalGrid } from "@/components/journal/journal-grid"
import { Reveal } from "@/components/motion/reveal"
import type { ArticleType } from "@/lib/article-types"
import type { JournalDirectoryPage } from "@/types/journal"

/** Header, search and card grid shared by the journal and the guides. */
export function JournalListing({
  type,
  kicker,
  title,
  intro,
  initialData,
}: {
  type: ArticleType
  kicker: string
  title: string
  intro: string
  initialData: JournalDirectoryPage
}) {
  return (
    <div className="bg-brand-cream/60">
      <header className="bg-brand-forest pt-20 pb-16 text-white">
        <Reveal stagger={0.08} y={20} className="mx-auto max-w-7xl px-6 lg:px-12">
          <span className="mb-3 block text-[11px] font-semibold tracking-wider text-brand-gold uppercase">
            {kicker}
          </span>
          <h1 className="font-serif text-4xl tracking-tight sm:text-5xl">{title}</h1>
          <p className="mt-4 max-w-2xl text-emerald-100/80">{intro}</p>
        </Reveal>
      </header>
      <div className="mx-auto max-w-7xl px-6 py-16 lg:px-12">
        {initialData.total === 0 ? (
          <div className="py-16 text-center">
            <p className="font-serif text-2xl text-brand-forest">
              New guides are on their way.
            </p>
            <p className="mt-2 text-gray-600">
              Questions in the meantime?{" "}
              <Link
                href="/#consultation"
                className="text-brand-forest underline underline-offset-4"
              >
                Talk to a counsellor
              </Link>
              .
            </p>
          </div>
        ) : (
          <JournalGrid initialData={initialData} type={type} />
        )}
      </div>
    </div>
  )
}
