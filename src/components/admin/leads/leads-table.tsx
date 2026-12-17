"use client"

import { ChevronRight, MessageCircle } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"

import {
  AvatarInitials,
  formatDate,
  StatusPill,
} from "@/components/admin/page-parts"
import type { LeadRow } from "@/services/lead.service"

/** Unified interactive table for Leads; clicking anywhere on a row opens the lead workspace. */
export function LeadsTable({ items }: { items: LeadRow[] }) {
  const router = useRouter()

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border/80 bg-muted/35 text-left text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
            <th className="px-4 py-2.5 font-semibold">Student</th>
            <th className="px-4 py-2.5 font-semibold">Interested in</th>
            <th className="px-4 py-2.5 font-semibold">Stage</th>
            <th className="px-4 py-2.5 font-semibold">Counsellor</th>
            <th className="px-4 py-2.5 font-semibold">Received</th>
            <th className="w-16 px-4 py-2.5 text-right font-semibold">
              <span className="sr-only">Open</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/70">
          {items.map((lead) => {
            const digits = lead.phone.replace(/\D/g, "")
            return (
              <tr
                key={lead.id}
                onClick={(e) => {
                  if ((e.target as HTMLElement).closest("a,button")) return
                  router.push(`/admin/leads/${lead.id}`)
                }}
                className="group cursor-pointer transition-colors hover:bg-muted/45"
              >
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <AvatarInitials name={lead.fullName} />
                    <div className="min-w-0">
                      <Link
                        href={`/admin/leads/${lead.id}`}
                        className="block truncate font-medium text-foreground transition-colors group-hover:text-brand-forest-mid group-hover:underline dark:group-hover:text-brand-gold"
                      >
                        {lead.fullName}
                      </Link>
                      {(lead.phone || lead.email) && (
                        <span className="block truncate text-xs text-muted-foreground">
                          {lead.phone || lead.email}
                        </span>
                      )}
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className="font-medium text-foreground">{lead.country}</span>
                  <span className="block text-xs text-muted-foreground">
                    {lead.studyLevel}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <StatusPill status={lead.status} />
                  {lead.autoDeleteAt && (
                    <span className="mt-1 block text-[11px] text-muted-foreground">
                      Deletes {formatDate(lead.autoDeleteAt)}
                    </span>
                  )}
                </td>
                <td className="px-4 py-3">
                  {lead.assignedName ? (
                    <span className="text-foreground">{lead.assignedName}</span>
                  ) : (
                    <span className="inline-flex items-center rounded-md bg-amber-500/10 px-2 py-0.5 text-xs font-medium text-amber-800 dark:text-amber-300">
                      Unassigned
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                  <span className="block text-xs font-medium text-foreground">
                    {formatDate(lead.createdAt)}
                  </span>
                  <span className="block text-[11px] capitalize text-muted-foreground">
                    {lead.source}
                  </span>
                </td>
                <td className="px-4 py-3 text-right whitespace-nowrap">
                  <div className="inline-flex items-center justify-end gap-1">
                    {digits && (
                      <a
                        href={`https://wa.me/${digits}`}
                        target="_blank"
                        rel="noreferrer"
                        title="Message on WhatsApp"
                        aria-label={`Message ${lead.fullName} on WhatsApp`}
                        className="inline-flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-emerald-500/12 hover:text-emerald-700 dark:hover:text-emerald-300"
                      >
                        <MessageCircle className="size-3.5" />
                      </a>
                    )}
                    <Link
                      href={`/admin/leads/${lead.id}`}
                      aria-label={`Open ${lead.fullName}`}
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
