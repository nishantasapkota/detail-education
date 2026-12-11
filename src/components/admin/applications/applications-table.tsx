"use client"

import { ChevronRight, FileText, Mail, MessageCircle } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"

import {
  AvatarInitials,
  formatDate,
  StatusPill,
} from "@/components/admin/page-parts"
import type { ApplicationRow } from "@/services/application.service"

/** Interactive table for Online Applications; clicking a row opens the full review screen. */
export function ApplicationsTable({ items }: { items: ApplicationRow[] }) {
  const router = useRouter()

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border/80 bg-muted/35 text-left text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
            <th className="px-4 py-2.5 font-semibold">Applicant</th>
            <th className="px-4 py-2.5 font-semibold">Target</th>
            <th className="px-4 py-2.5 font-semibold">Documents</th>
            <th className="px-4 py-2.5 font-semibold">Stage</th>
            <th className="px-4 py-2.5 font-semibold">Counsellor</th>
            <th className="px-4 py-2.5 font-semibold">Submitted</th>
            <th className="w-20 px-4 py-2.5 text-right font-semibold">
              <span className="sr-only">Open</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/70">
          {items.map((app) => {
            const digits = app.contact.replace(/\D/g, "")
            return (
              <tr
                key={app.id}
                onClick={(e) => {
                  if ((e.target as HTMLElement).closest("a,button")) return
                  router.push(`/admin/online-applications/${app.id}`)
                }}
                className="group cursor-pointer transition-colors hover:bg-muted/45"
              >
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <AvatarInitials name={app.fullName} />
                    <div className="min-w-0">
                      <Link
                        href={`/admin/online-applications/${app.id}`}
                        className="block truncate font-medium text-foreground transition-colors group-hover:text-brand-forest-mid group-hover:underline dark:group-hover:text-brand-gold"
                      >
                        {app.fullName}
                      </Link>
                      <span className="block truncate text-xs text-muted-foreground">
                        {app.email}
                      </span>
                      <span className="block truncate text-[11px] text-muted-foreground">
                        {app.contact}
                      </span>
                    </div>
                  </div>
                </td>

                <td className="px-4 py-3">
                  <span className="block font-medium text-foreground">
                    {app.interestedCountry || "Country not specified"}
                  </span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {[app.interestedCourse, app.university].filter(Boolean).join(" · ") ||
                      app.lastAcademicQualification ||
                      "—"}
                  </span>
                </td>

                <td className="px-4 py-3 whitespace-nowrap">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-foreground">
                    <FileText className="size-3.5 text-brand-forest-mid dark:text-brand-gold" />
                    {app.documentCount} / 9
                  </span>
                </td>

                <td className="px-4 py-3">
                  <StatusPill status={app.status} />
                </td>

                <td className="px-4 py-3">
                  {app.assignedName ? (
                    <span className="text-foreground">{app.assignedName}</span>
                  ) : (
                    <span className="inline-flex items-center rounded-md bg-amber-500/10 px-2 py-0.5 text-xs font-medium text-amber-800 dark:text-amber-300">
                      Unassigned
                    </span>
                  )}
                </td>

                <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                  <span className="block text-xs font-medium text-foreground">
                    {formatDate(app.createdAt)}
                  </span>
                  {app.intake && (
                    <span className="block text-[11px] text-muted-foreground">
                      {app.intake}
                    </span>
                  )}
                </td>

                <td className="px-4 py-3 text-right whitespace-nowrap">
                  <div className="inline-flex items-center justify-end gap-1">
                    {digits.length >= 7 && (
                      <a
                        href={`https://wa.me/${digits}`}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`WhatsApp ${app.fullName}`}
                        className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-emerald-500/10 hover:text-emerald-700 dark:hover:text-emerald-300"
                      >
                        <MessageCircle className="size-4" />
                      </a>
                    )}
                    <a
                      href={`mailto:${app.email}`}
                      aria-label={`Email ${app.fullName}`}
                      className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    >
                      <Mail className="size-4" />
                    </a>
                    <ChevronRight className="size-4 text-muted-foreground/60 transition-transform group-hover:translate-x-0.5 group-hover:text-foreground" />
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
