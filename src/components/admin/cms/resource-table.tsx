"use client"

import { ChevronRight, ExternalLink, ImageIcon } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useOptimistic, useTransition } from "react"
import { toast } from "sonner"

import { toggleItemAction } from "@/app/admin/cms-actions"
import { formatDate, StatusPill } from "@/components/admin/page-parts"
import { MediaImage } from "@/components/ui/media-image"
import { Switch } from "@/components/ui/switch"
import { getResource } from "@/lib/cms/registry"
import type { CmsDoc } from "@/lib/cms/serialize"
import type { Column } from "@/lib/cms/types"
import { cn } from "@/lib/utils"

/** List view for any CMS resource. Boolean columns toggle in place. */
export function ResourceTable({
  resourceKey,
  items,
}: {
  resourceKey: string
  items: CmsDoc[]
}) {
  const def = getResource(resourceKey)!
  const router = useRouter()

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border/80 bg-muted/35 text-left text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
            {def.columns.map((c) => (
              <th
                key={c.name}
                className={cn("px-4 py-2.5 font-semibold", c.kind === "image" && "w-16")}
              >
                {c.label}
              </th>
            ))}
            <th className="w-20 px-4 py-2.5 text-right font-semibold">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/70">
          {items.map((item) => {
            const publicHref = def.publicPath?.(item)
            return (
              <tr
                key={item.id}
                onClick={(e) => {
                  if ((e.target as HTMLElement).closest("a,button,[role=switch]")) return
                  router.push(`/admin/${def.key}/${item.id}`)
                }}
                className="group cursor-pointer transition-colors hover:bg-muted/45"
              >
                {def.columns.map((c) => (
                  <td key={c.name} className={cn("px-4 py-3 align-middle", c.className)}>
                    <Cell column={c} item={item} resourceKey={def.key} />
                  </td>
                ))}
                <td className="px-4 py-3 text-right align-middle whitespace-nowrap">
                  <div className="inline-flex items-center justify-end gap-1">
                    {publicHref && (
                      <a
                        href={publicHref}
                        target="_blank"
                        rel="noreferrer"
                        title="View live on site"
                        aria-label="View live on site"
                        className="inline-flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                      >
                        <ExternalLink className="size-3.5" />
                      </a>
                    )}
                    <Link
                      href={`/admin/${def.key}/${item.id}`}
                      aria-label={`Edit ${String(item[def.titleField] ?? def.singular)}`}
                      className="inline-flex size-7 items-center justify-center rounded-md text-muted-foreground/60 transition-all group-hover:translate-x-0.5 group-hover:text-foreground"
                    >
                      <ChevronRight className="size-4" />
                    </Link>
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

function Cell({
  column,
  item,
  resourceKey,
}: {
  column: Column
  item: CmsDoc
  resourceKey: string
}) {
  const value = item[column.name]
  switch (column.kind) {
    case "title":
      return (
        <Link
          href={`/admin/${resourceKey}/${item.id}`}
          className="font-medium text-foreground transition-colors group-hover:text-brand-forest-mid group-hover:underline dark:group-hover:text-brand-gold"
        >
          {String(value ?? "Untitled")}
        </Link>
      )
    case "image":
      return (
        <span className="relative flex size-10 items-center justify-center overflow-hidden rounded-lg border border-border/70 bg-muted text-muted-foreground/50">
          {typeof value === "string" && value ? (
            <MediaImage src={value} alt="" fill sizes="40px" className="object-cover" />
          ) : (
            <ImageIcon className="size-4" />
          )}
        </span>
      )
    case "badge":
      return value ? <StatusPill status={String(value)} /> : null
    case "date":
      return (
        <span className="whitespace-nowrap text-muted-foreground">
          {formatDate(value as string)}
        </span>
      )
    case "boolean":
      return (
        <ToggleCell
          resourceKey={resourceKey}
          id={item.id}
          field={column.name}
          value={!!value}
        />
      )
    case "list":
      return (
        <span className="text-muted-foreground">
          {Array.isArray(value) ? value.join(", ") : ""}
        </span>
      )
    case "number":
      return (
        <span className="font-mono text-xs tabular-nums text-muted-foreground">
          {String(value ?? "")}
        </span>
      )
    default:
      return <span className="text-muted-foreground">{String(value ?? "")}</span>
  }
}

function ToggleCell({
  resourceKey,
  id,
  field,
  value,
}: {
  resourceKey: string
  id: string
  field: string
  value: boolean
}) {
  const [optimistic, setOptimistic] = useOptimistic(value)
  const [, start] = useTransition()
  return (
    <Switch
      checked={optimistic}
      className="cursor-pointer"
      aria-label={`Toggle ${field}`}
      onCheckedChange={() =>
        start(async () => {
          setOptimistic(!optimistic)
          const res = await toggleItemAction(resourceKey, id, field)
          if (!res.success) toast.error(res.error.message)
        })
      }
    />
  )
}
