import { ArrowRight, ExternalLink, FileText, Layers } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"

import { groupTabsForPath } from "@/components/admin/nav"
import {
  formatDate,
  PageHeader,
  Panel,
  SectionTabs,
} from "@/components/admin/page-parts"
import { requireUserOrRedirect } from "@/lib/auth/session"
import { PAGES } from "@/lib/cms/singletons"
import { readSingleton } from "@/services/singleton.service"

export const metadata: Metadata = { title: "Site pages" }

export default async function PagesPage() {
  const user = await requireUserOrRedirect("content.manage")
  const pages = await Promise.all(
    Object.values(PAGES).map(async (def) => ({ def, meta: await readSingleton(def) }))
  )
  const tabs = groupTabsForPath("/admin/pages", user.role)

  return (
    <>
      <PageHeader
        title="Site pages"
        description="Edit headlines, copy, quiz hooks and SEO details for the Home, About, Eligibility Quiz and legal pages."
        badge={
          <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium tabular-nums text-muted-foreground">
            {pages.length}
          </span>
        }
      />

      <SectionTabs items={tabs} activeHref="/admin/pages" />

      <div className="grid gap-4 sm:grid-cols-2">
        {pages.map(({ def, meta }) => (
          <Panel
            key={def.key}
            className="group flex flex-col justify-between p-5 transition-all duration-150 hover:border-brand-forest-mid/50 hover:shadow-sm dark:hover:border-brand-gold/50"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-brand-forest-mid dark:text-brand-gold">
                  <FileText className="size-4.5" />
                </span>
                <div className="flex items-center gap-1.5">
                  {def.publicPath && (
                    <a
                      href={def.publicPath}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-md border border-border bg-background/70 px-2 py-0.5 font-mono text-[11px] text-muted-foreground transition-colors hover:border-border hover:bg-muted hover:text-foreground"
                    >
                      {def.publicPath}
                      <ExternalLink className="size-3" />
                    </a>
                  )}
                </div>
              </div>

              <Link href={`/admin/pages/${def.key}`} className="mt-3.5 block">
                <h2 className="text-base font-semibold tracking-tight text-foreground group-hover:text-brand-forest-mid dark:group-hover:text-brand-gold">
                  {def.title}
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  {def.description}
                </p>
              </Link>
            </div>

            <div className="mt-5 flex items-center justify-between gap-2 border-t border-border/70 pt-3.5 text-xs text-muted-foreground">
              <span className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <Layers className="size-3.5 opacity-70" />
                  {def.sections.length}{" "}
                  {def.sections.length === 1 ? "section" : "sections"}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {meta.updatedAt
                    ? `Edited ${formatDate(meta.updatedAt)}${meta.updatedByName ? ` by ${meta.updatedByName}` : ""}`
                    : "Default copy"}
                </span>
              </span>
              <Link
                href={`/admin/pages/${def.key}`}
                className="inline-flex shrink-0 items-center gap-1 font-medium text-foreground transition-colors hover:text-brand-forest-mid dark:hover:text-brand-gold"
              >
                Edit
                <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </Panel>
        ))}
      </div>
    </>
  )
}
