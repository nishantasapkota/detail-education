"use client"

import { ChevronLeft, ChevronRight } from "lucide-react"

export function DirectoryPagination({
  page,
  pageSize,
  total,
  itemLabel,
  onPageChange,
}: {
  page: number
  pageSize: number
  total: number
  itemLabel: string
  onPageChange: (page: number) => void
}) {
  if (total <= pageSize) return null

  const totalPages = Math.ceil(total / pageSize)
  const start = (page - 1) * pageSize + 1
  const end = Math.min(page * pageSize, total)

  return (
    <nav
      aria-label={`${itemLabel} pages`}
      className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-brand-forest/10 pt-6 sm:flex-row"
    >
      <p className="text-xs text-brand-muted">
        Showing {start}–{end} of {total} {itemLabel}
      </p>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onPageChange(Math.max(1, page - 1))}
          disabled={page === 1}
          aria-label={`Previous ${itemLabel} page`}
          className="flex size-10 items-center justify-center rounded-full border border-brand-border bg-white text-brand-forest transition hover:border-brand-gold disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft className="size-4" />
        </button>
        {Array.from({ length: totalPages }, (_, index) => index + 1).map((pageNumber) => (
          <button
            key={pageNumber}
            type="button"
            onClick={() => onPageChange(pageNumber)}
            aria-label={`Go to ${itemLabel} page ${pageNumber}`}
            aria-current={page === pageNumber ? "page" : undefined}
            className={`flex size-10 items-center justify-center rounded-full border text-xs font-semibold transition ${
              page === pageNumber
                ? "border-brand-forest bg-brand-forest text-white"
                : "border-brand-border bg-white text-brand-forest hover:border-brand-gold"
            }`}
          >
            {pageNumber}
          </button>
        ))}
        <button
          type="button"
          onClick={() => onPageChange(Math.min(totalPages, page + 1))}
          disabled={page === totalPages}
          aria-label={`Next ${itemLabel} page`}
          className="flex size-10 items-center justify-center rounded-full border border-brand-border bg-white text-brand-forest transition hover:border-brand-gold disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronRight className="size-4" />
        </button>
      </div>
    </nav>
  )
}
