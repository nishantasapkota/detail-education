"use client"

import { RotateCcw, Search, X } from "lucide-react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useEffect, useState, useTransition } from "react"

import { selectClass } from "@/components/admin/cms/field-input"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { Option } from "@/lib/cms/types"
import { cn } from "@/lib/utils"

/** Search box + optional filter synced to URL params (?q=&filter=), so lists are linkable. */
export function ListToolbar({
  placeholder = "Search",
  filter,
  filterParam = "filter",
  extra,
}: {
  placeholder?: string
  filter?: { label: string; options: readonly Option[] }
  filterParam?: string
  extra?: React.ReactNode
}) {
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()
  const urlQ = params.get("q") ?? ""
  const urlFilter = params.get(filterParam) ?? ""
  const [q, setQ] = useState(urlQ)
  const [pending, start] = useTransition()

  // Keep local search input synced if the URL changes externally (e.g. Reset button).
  useEffect(() => {
    setQ(urlQ)
  }, [urlQ])

  const push = (patch: Record<string, string>) => {
    const next = new URLSearchParams(params)
    for (const [k, v] of Object.entries(patch)) {
      if (v) next.set(k, v)
      else next.delete(k)
    }
    next.delete("page")
    start(() => router.replace(`${pathname}${next.size ? `?${next}` : ""}`))
  }

  useEffect(() => {
    if (q === urlQ) return
    const t = setTimeout(() => push({ q }), 280)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q])

  const hasFilters = Boolean(urlQ || urlFilter)

  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-2.5 border-b border-border/80 bg-muted/20 p-3.5 transition-opacity",
        pending && "opacity-70"
      )}
    >
      <div className="relative min-w-0 flex-1 basis-52">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={placeholder}
          className="h-9 bg-card pr-8 pl-9"
          aria-label="Search"
        />
        {q && (
          <button
            type="button"
            onClick={() => {
              setQ("")
              push({ q: "" })
            }}
            aria-label="Clear search"
            className="absolute top-1/2 right-2 flex size-5 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <X className="size-3.5" />
          </button>
        )}
      </div>

      {filter && (
        <select
          aria-label={filter.label}
          className={cn(selectClass, "w-auto min-w-44 bg-card")}
          value={urlFilter}
          onChange={(e) => push({ [filterParam]: e.target.value })}
        >
          <option value="">All {filter.label.toLowerCase()}s</option>
          {filter.options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      )}

      {hasFilters && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-9 cursor-pointer text-xs text-muted-foreground"
          onClick={() => {
            setQ("")
            push({ q: "", [filterParam]: "" })
          }}
        >
          <RotateCcw className="size-3.5" />
          Reset
        </Button>
      )}

      {extra && <div className="flex items-center gap-2">{extra}</div>}
    </div>
  )
}
