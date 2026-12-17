import { Database, Download, HardDrive } from "lucide-react"

import { Panel, PanelHeader } from "@/components/admin/page-parts"
import { cn } from "@/lib/utils"
import {
  STORAGE_CRITICAL_PERCENT,
  STORAGE_WARNING_PERCENT,
  type DatabaseStorageStats,
} from "@/services/storage.service"

function formatBytes(bytes: number): string {
  if (bytes >= 1_048_576) return `${(bytes / 1_048_576).toFixed(2)} MB`
  if (bytes >= 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${bytes} B`
}

/** Database capacity meter and per-collection breakdown for the /admin dashboard. */
export function DatabaseStorageCard({ stats }: { stats: DatabaseStorageStats }) {
  const isCritical = stats.level === "critical"
  const isWarning = stats.level === "warning"

  const barColor = isCritical
    ? "bg-destructive"
    : isWarning
      ? "bg-amber-500"
      : "bg-emerald-600 dark:bg-emerald-500"

  const badgeTone = isCritical
    ? "bg-destructive/12 text-destructive"
    : isWarning
      ? "bg-amber-500/15 text-amber-900 dark:text-amber-300"
      : "bg-emerald-500/12 text-emerald-800 dark:text-emerald-300"

  const badgeDot = isCritical
    ? "bg-destructive"
    : isWarning
      ? "bg-amber-500"
      : "bg-emerald-500"

  const statusText = isCritical
    ? "Critical (≥90%)"
    : isWarning
      ? "Warning (≥75%)"
      : "Healthy"

  const maxColBytes = Math.max(1, ...stats.topCollections.map((c) => c.totalBytes))
  const pctLabel =
    stats.percent < 1 && stats.percent > 0
      ? stats.percent.toFixed(2)
      : stats.percent.toFixed(1)

  return (
    <Panel id="database-storage" className="scroll-mt-6">
      <PanelHeader
        title="Database storage"
        description={`MongoDB "${stats.dbName}" · ${stats.collectionsCount} collections · ${stats.objectsCount.toLocaleString()} documents`}
        actions={
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium",
              badgeTone
            )}
          >
            <span className={cn("size-1.5 rounded-full", badgeDot)} aria-hidden="true" />
            {statusText}
          </span>
        }
      />

      <div className="space-y-5 p-5">
        {/* Quota meter */}
        <div>
          <div className="mb-2 flex items-baseline justify-between gap-2">
            <span className="flex items-center gap-2 text-sm font-medium text-foreground">
              <HardDrive className="size-4 text-muted-foreground" />
              <span className="tabular-nums">
                {stats.usedMB.toFixed(2)} MB{" "}
                <span className="font-normal text-muted-foreground">
                  / {stats.quotaMB} MB
                </span>
              </span>
            </span>
            <span className="font-mono text-xs font-semibold text-foreground tabular-nums">
              {pctLabel}%
            </span>
          </div>

          <div
            className="relative h-2.5 overflow-hidden rounded-full bg-muted"
            role="progressbar"
            aria-label="Database storage usage"
            aria-valuenow={Math.round(stats.percent)}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className={cn("h-full rounded-full transition-all duration-300", barColor)}
              style={{ width: `${Math.max(stats.usedMB > 0 ? 1.5 : 0, stats.percent)}%` }}
            />
            {/* 75% warning and 90% critical markers */}
            <span
              aria-hidden="true"
              title={`Warning threshold (${STORAGE_WARNING_PERCENT}%)`}
              className="absolute top-0 bottom-0 w-px bg-amber-600/50"
              style={{ left: `${STORAGE_WARNING_PERCENT}%` }}
            />
            <span
              aria-hidden="true"
              title={`Critical threshold (${STORAGE_CRITICAL_PERCENT}%)`}
              className="absolute top-0 bottom-0 w-px bg-destructive/60"
              style={{ left: `${STORAGE_CRITICAL_PERCENT}%` }}
            />
          </div>

          <div className="mt-2.5 grid grid-cols-3 gap-2 rounded-lg border border-border/70 bg-muted/25 px-3 py-2 text-xs">
            <div>
              <p className="text-[11px] text-muted-foreground">Raw data</p>
              <p className="mt-0.5 font-medium text-foreground tabular-nums">
                {formatBytes(stats.dataBytes)}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-muted-foreground">Storage</p>
              <p className="mt-0.5 font-medium text-foreground tabular-nums">
                {formatBytes(stats.storageBytes)}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-muted-foreground">Indexes</p>
              <p className="mt-0.5 font-medium text-foreground tabular-nums">
                {formatBytes(stats.indexBytes)}
              </p>
            </div>
          </div>
        </div>

        {/* Largest collections breakdown */}
        {stats.topCollections.length > 0 && (
          <div>
            <p className="mb-2.5 flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
              <Database className="size-3.5" />
              Largest collections
            </p>
            <ul className="space-y-2.5">
              {stats.topCollections.slice(0, 6).map((col) => {
                const widthPct = Math.max(4, (col.totalBytes / maxColBytes) * 100)
                return (
                  <li key={col.name}>
                    <div className="mb-1 flex items-center justify-between gap-2 text-xs">
                      <span className="min-w-0 truncate font-medium text-foreground">
                        {col.label}
                        <span className="ml-1.5 font-normal text-muted-foreground">
                          ({col.count.toLocaleString()})
                        </span>
                      </span>
                      <span className="shrink-0 font-mono text-[11px] text-muted-foreground tabular-nums">
                        {formatBytes(col.totalBytes)}
                      </span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-brand-forest-mid/75 dark:bg-brand-gold/80"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </li>
                )
              })}
            </ul>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-3.5 text-xs text-muted-foreground">
          <span>Alerts trigger automatically at 75% &amp; 90%.</span>
          <a
            href="/api/admin/leads/export"
            download
            className="inline-flex items-center gap-1 font-medium text-brand-forest-mid underline-offset-4 hover:underline dark:text-brand-gold"
          >
            <Download className="size-3.5" />
            Export leads (.xlsx)
          </a>
        </div>
      </div>
    </Panel>
  )
}
