import { ChevronLeft, ChevronRight } from "lucide-react"
import Link from "next/link"

import { buttonVariants } from "@/components/ui/button"

/** Unified table/grid pagination footer that preserves current query params. */
export function Pagination({
  basePath,
  params,
  page,
  totalPages,
  total,
}: {
  basePath: string
  params: Record<string, string | undefined>
  page: number
  totalPages: number
  total: number
}) {
  const href = (p: number) => {
    const sp = new URLSearchParams(
      Object.entries({ ...params, page: p > 1 ? String(p) : undefined }).filter(
        (e): e is [string, string] => !!e[1]
      )
    )
    return `${basePath}${sp.size ? `?${sp}` : ""}`
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/80 bg-muted/15 px-4 py-3 text-xs text-muted-foreground">
      <span className="tabular-nums">
        {totalPages > 1
          ? `Page ${page} of ${totalPages} · ${total} total`
          : `${total} ${total === 1 ? "item" : "items"}`}
      </span>
      {totalPages > 1 && (
        <div className="flex items-center gap-1.5">
          {page > 1 ? (
            <Link
              href={href(page - 1)}
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              <ChevronLeft className="size-3.5" />
              Previous
            </Link>
          ) : (
            <span className="inline-flex h-7 items-center gap-1 rounded-lg border border-border/50 px-2.5 text-xs text-muted-foreground/50">
              <ChevronLeft className="size-3.5" />
              Previous
            </span>
          )}
          {page < totalPages ? (
            <Link
              href={href(page + 1)}
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              Next
              <ChevronRight className="size-3.5" />
            </Link>
          ) : (
            <span className="inline-flex h-7 items-center gap-1 rounded-lg border border-border/50 px-2.5 text-xs text-muted-foreground/50">
              Next
              <ChevronRight className="size-3.5" />
            </span>
          )}
        </div>
      )}
    </div>
  )
}
