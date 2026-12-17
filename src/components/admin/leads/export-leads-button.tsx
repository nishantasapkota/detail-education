"use client"

import { ChevronDown, Download, FileSpreadsheet, Filter, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

type Props = {
  status?: string
  q?: string
  mine?: boolean
  totalAll: number
  totalFiltered: number
  totalClosed: number
}

function buildExportHref(params: { status?: string; q?: string; mine?: boolean }) {
  const sp = new URLSearchParams()
  if (params.status) sp.set("status", params.status)
  if (params.q) sp.set("q", params.q)
  if (params.mine) sp.set("mine", "1")
  const qs = sp.toString()
  return `/api/admin/leads/export${qs ? `?${qs}` : ""}`
}

/** Dropdown button on /admin/leads to download leads as a real Excel (.xlsx) workbook. */
export function ExportLeadsButton({
  status,
  q,
  mine,
  totalAll,
  totalFiltered,
  totalClosed,
}: Props) {
  const isFiltered = Boolean(status || q || mine)

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            type="button"
            variant="outline"
            disabled={totalAll === 0}
            className="cursor-pointer"
          />
        }
      >
        <FileSpreadsheet className="size-4 text-emerald-700 dark:text-emerald-400" />
        Export Excel
        <ChevronDown className="size-3.5 opacity-70" />
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-60">
        {isFiltered && (
          <>
            <DropdownMenuItem
              render={
                <a
                  href={buildExportHref({ status, q, mine })}
                  download
                  className="cursor-pointer"
                />
              }
            >
              <Filter className="size-4 text-muted-foreground" />
              <span className="flex-1">Current filtered view</span>
              <span className="text-xs text-muted-foreground tabular-nums">
                {totalFiltered}
              </span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
          </>
        )}

        <DropdownMenuItem
          render={<a href={buildExportHref({})} download className="cursor-pointer" />}
        >
          <Download className="size-4 text-muted-foreground" />
          <span className="flex-1">All leads (.xlsx)</span>
          <span className="text-xs text-muted-foreground tabular-nums">{totalAll}</span>
        </DropdownMenuItem>

        <DropdownMenuItem
          disabled={totalClosed === 0}
          render={
            <a
              href={buildExportHref({ status: "closed" })}
              download
              className="cursor-pointer"
            />
          }
        >
          <Trash2 className="size-4 text-muted-foreground" />
          <span className="flex-1">Lost &amp; enrolled (.xlsx)</span>
          <span className="text-xs text-muted-foreground tabular-nums">
            {totalClosed}
          </span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
