"use client"

import { AlertCircle, CheckCircle2, ExternalLink } from "lucide-react"
import { useEffect } from "react"
import type { FieldErrors, FieldValues } from "react-hook-form"

import { buttonVariants } from "@/components/ui/button"
import type { FieldSection } from "@/lib/cms/types"
import { cn } from "@/lib/utils"

export function sectionAnchorId(index: number) {
  return `form-section-${index}`
}

/** Count how many fields inside a section currently have validation errors. */
export function countSectionErrors(
  section: FieldSection,
  errors: FieldErrors<FieldValues>
): number {
  let count = 0
  for (const field of section.fields) {
    if (errors[field.name]) count += 1
  }
  return count
}

/** Smoothly scroll to the first invalid field inside a form. */
export function scrollToFirstError(errors: FieldErrors<FieldValues>) {
  const firstKey = Object.keys(errors)[0]
  if (!firstKey) return
  const el = document.getElementById(`f-${firstKey}`)
  if (el) {
    el.scrollIntoView({ behavior: "smooth", block: "center" })
    if ("focus" in el && typeof el.focus === "function") {
      el.focus({ preventScroll: true })
    }
  }
}

/** Bind Cmd+S / Ctrl+S to submit the form cleanly. */
export function useSaveShortcut(onSave: () => void, enabled = true) {
  useEffect(() => {
    if (!enabled) return
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault()
        onSave()
      }
    }
    window.addEventListener("keydown", handler)
    return () => window.removeEventListener("keydown", handler)
  }, [onSave, enabled])
}

/** Inline summary banner shown when form submission has validation errors. */
export function FormErrorBanner({
  errors,
  sections,
}: {
  errors: FieldErrors<FieldValues>
  sections: FieldSection[]
}) {
  const total = Object.keys(errors).length
  if (total === 0) return null

  const brokenSections = sections
    .map((section, index) => ({
      title: section.title,
      index,
      count: countSectionErrors(section, errors),
    }))
    .filter((s) => s.count > 0)

  return (
    <div
      role="alert"
      className="flex flex-wrap items-start gap-3 rounded-xl border border-destructive/35 bg-destructive/8 px-4 py-3 text-sm text-destructive"
    >
      <AlertCircle className="mt-0.5 size-4 shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="font-medium">
          {total === 1
            ? "1 field needs your attention before saving."
            : `${total} fields need your attention before saving.`}
        </p>
        {brokenSections.length > 0 && (
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {brokenSections.map((s) => (
              <a
                key={s.index}
                href={`#${sectionAnchorId(s.index)}`}
                className="inline-flex items-center gap-1 rounded-md bg-destructive/12 px-2 py-0.5 text-xs font-medium underline-offset-2 hover:underline"
              >
                {s.title} ({s.count})
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

/** Horizontal jump strip for <xl viewports when a form has 3+ sections. */
export function FormSectionPills({
  sections,
  errors,
}: {
  sections: FieldSection[]
  errors: FieldErrors<FieldValues>
}) {
  if (sections.length < 3) return null

  return (
    <nav
      aria-label="Form sections"
      className="no-scrollbar -mx-1 flex items-center gap-1.5 overflow-x-auto pb-1 xl:hidden"
    >
      {sections.map((section, index) => {
        const errCount = countSectionErrors(section, errors)
        return (
          <a
            key={section.title}
            href={`#${sectionAnchorId(index)}`}
            className={cn(
              "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors",
              errCount > 0
                ? "border-destructive/50 bg-destructive/10 text-destructive"
                : "border-border bg-card text-muted-foreground hover:border-brand-forest-mid/50 hover:text-foreground dark:hover:border-brand-gold/50"
            )}
          >
            <span className="text-[10px] opacity-60">{index + 1}.</span>
            {section.title}
            {errCount > 0 && (
              <span className="rounded-full bg-destructive px-1.5 text-[10px] text-white">
                {errCount}
              </span>
            )}
          </a>
        )
      })}
    </nav>
  )
}

/** Sticky desktop right-hand outline for multi-section forms (3+ sections). */
export function FormSectionSidebar({
  sections,
  errors,
}: {
  sections: FieldSection[]
  errors: FieldErrors<FieldValues>
}) {
  if (sections.length < 3) return null

  return (
    <aside className="hidden xl:block">
      <div className="sticky top-6 rounded-xl border border-border/90 bg-card p-4 shadow-xs">
        <p className="mb-2.5 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
          Sections ({sections.length})
        </p>
        <ol className="space-y-1">
          {sections.map((section, index) => {
            const errCount = countSectionErrors(section, errors)
            return (
              <li key={section.title}>
                <a
                  href={`#${sectionAnchorId(index)}`}
                  className={cn(
                    "flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-xs transition-colors",
                    errCount > 0
                      ? "bg-destructive/10 font-medium text-destructive"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span className="w-4 shrink-0 font-mono text-[10px] text-muted-foreground/70">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="truncate">{section.title}</span>
                  </span>
                  {errCount > 0 && (
                    <span className="rounded-full bg-destructive px-1.5 py-0.2 text-[10px] font-semibold text-white">
                      {errCount}
                    </span>
                  )}
                </a>
              </li>
            )
          })}
        </ol>
      </div>
    </aside>
  )
}

/** Unified sticky bottom save bar for both ResourceForm and SingletonForm. */
export function FormStickyBar({
  left,
  publicHref,
  isDirty,
  savedLabel = "All changes saved",
  right,
}: {
  left?: React.ReactNode
  publicHref?: string | null
  isDirty: boolean
  savedLabel?: string
  right: React.ReactNode
}) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border/90 bg-card/95 shadow-[0_-4px_20px_-8px_rgba(0,0,0,0.08)] backdrop-blur-md lg:left-64">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 px-4 py-3 lg:px-8">
        <div className="flex items-center gap-1.5">
          {left}
          {publicHref && (
            <a
              href={publicHref}
              target="_blank"
              rel="noreferrer"
              className={cn(
                buttonVariants({ variant: "ghost", size: "sm" }),
                "hidden sm:inline-flex"
              )}
            >
              View live <ExternalLink className="size-3.5" />
            </a>
          )}
        </div>

        <div className="ml-auto flex items-center gap-3">
          <span className="hidden items-center gap-1.5 text-xs sm:inline-flex">
            {isDirty ? (
              <>
                <span className="size-2 rounded-full bg-amber-500" aria-hidden="true" />
                <span className="font-medium text-amber-800 dark:text-amber-300">
                  Unsaved changes
                </span>
              </>
            ) : savedLabel ? (
              <>
                <CheckCircle2 className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                <span className="text-muted-foreground">{savedLabel}</span>
              </>
            ) : null}
          </span>
          <div className="flex items-center gap-2">{right}</div>
        </div>
      </div>
    </div>
  )
}
