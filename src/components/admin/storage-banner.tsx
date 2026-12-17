import { AlertTriangle, Download, HardDrive } from "lucide-react"
import Link from "next/link"

import { cn } from "@/lib/utils"
import type { DatabaseStorageStats } from "@/services/storage.service"

/**
 * Shown across every /admin/* page whenever MongoDB storage crosses
 * 75% (amber warning) or 90% (red critical).
 */
export function StorageWarningBanner({ stats }: { stats: DatabaseStorageStats }) {
  if (stats.level === "ok") return null

  const isCritical = stats.level === "critical"
  const pct = stats.percent.toFixed(1)

  return (
    <div
      role="alert"
      className={cn(
        "border-b px-4 py-2.5 text-xs lg:px-8",
        isCritical
          ? "border-destructive/30 bg-destructive/10 text-destructive dark:bg-destructive/15"
          : "border-amber-500/35 bg-amber-500/12 text-amber-950 dark:bg-amber-500/15 dark:text-amber-200"
      )}
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
        <span className="flex items-center gap-2">
          <AlertTriangle className="size-4 shrink-0" aria-hidden="true" />
          <span>
            <strong className="font-semibold">
              {isCritical ? "Database almost full:" : "Database storage warning:"}
            </strong>{" "}
            {stats.usedMB.toFixed(1)} MB of {stats.quotaMB} MB used ({pct}%). Export leads
            or remove unused records to avoid write limits.
          </span>
        </span>

        <span className="flex shrink-0 items-center gap-3 font-medium">
          <a
            href="/api/admin/leads/export"
            download
            className="inline-flex items-center gap-1 underline-offset-4 hover:underline"
          >
            <Download className="size-3.5" />
            Export leads (.xlsx)
          </a>
          <Link
            href="/admin#database-storage"
            className="inline-flex items-center gap-1 underline-offset-4 hover:underline"
          >
            <HardDrive className="size-3.5" />
            View breakdown
          </Link>
        </span>
      </div>
    </div>
  )
}
