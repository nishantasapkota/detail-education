"use client"

import { Copy, Mail, MessageCircle, Phone } from "lucide-react"
import { toast } from "sonner"

import { Panel, PanelHeader } from "@/components/admin/page-parts"
import type { LeadDetail } from "@/services/lead.service"

/** Contact details card with one-click copy and direct WhatsApp / Call / Email actions. */
export function LeadContactCard({ lead }: { lead: LeadDetail }) {
  const digits = lead.phone.replace(/\D/g, "")

  const copy = (value: string, label: string) => {
    void navigator.clipboard.writeText(value)
    toast.success(`${label} copied`)
  }

  return (
    <Panel className="lg:sticky lg:top-6">
      <PanelHeader title="Student details" description={`Source: ${lead.source}`} />
      <div className="p-5">
        <dl className="space-y-3.5 text-sm">
          <div>
            <dt className="text-xs text-muted-foreground">Phone</dt>
            <dd className="mt-0.5 flex items-center justify-between gap-2 font-medium">
              <span>{lead.phone || "Not provided"}</span>
              {lead.phone && (
                <button
                  type="button"
                  onClick={() => copy(lead.phone, "Phone number")}
                  aria-label="Copy phone number"
                  className="cursor-pointer rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <Copy className="size-3.5" />
                </button>
              )}
            </dd>
          </div>
          {lead.email && (
            <div>
              <dt className="text-xs text-muted-foreground">Email</dt>
              <dd className="mt-0.5 flex items-center justify-between gap-2 font-medium">
                <span className="break-all">{lead.email}</span>
                <button
                  type="button"
                  onClick={() => copy(lead.email!, "Email address")}
                  aria-label="Copy email address"
                  className="shrink-0 cursor-pointer rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <Copy className="size-3.5" />
                </button>
              </dd>
            </div>
          )}
          <div className="grid grid-cols-2 gap-3 border-t border-border/70 pt-3.5">
            <div>
              <dt className="text-xs text-muted-foreground">Destination</dt>
              <dd className="mt-0.5 font-medium">{lead.country}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Study level</dt>
              <dd className="mt-0.5 font-medium">{lead.studyLevel}</dd>
            </div>
            {lead.intake && (
              <div>
                <dt className="text-xs text-muted-foreground">Intake</dt>
                <dd className="mt-0.5 font-medium">{lead.intake}</dd>
              </div>
            )}
            {lead.enquiryType && (
              <div>
                <dt className="text-xs text-muted-foreground">Enquiry type</dt>
                <dd className="mt-0.5 font-medium">{lead.enquiryType}</dd>
              </div>
            )}
            {lead.campaign && (
              <div>
                <dt className="text-xs text-muted-foreground">Campaign</dt>
                <dd className="mt-0.5 font-medium break-words">{lead.campaign}</dd>
              </div>
            )}
          </div>
        </dl>

        <div className="mt-5 grid gap-2 border-t border-border/70 pt-4">
          {lead.phone && (
            <>
              <a
                href={`https://wa.me/${digits}`}
                target="_blank"
                rel="noreferrer"
                className="flex h-9 items-center justify-center gap-2 rounded-lg bg-brand-forest-mid px-3 text-sm font-medium text-white transition-colors hover:bg-brand-forest"
              >
                <MessageCircle className="size-4" /> Message on WhatsApp
              </a>
              <a
                href={`tel:${lead.phone}`}
                className="flex h-9 items-center justify-center gap-2 rounded-lg border border-border bg-card px-3 text-sm font-medium transition-colors hover:bg-muted"
              >
                <Phone className="size-4" /> Call student
              </a>
            </>
          )}
          {lead.email && (
            <a
              href={`mailto:${lead.email}`}
              className="flex h-9 items-center justify-center gap-2 rounded-lg border border-border bg-card px-3 text-sm font-medium transition-colors hover:bg-muted"
            >
              <Mail className="size-4" /> Send email
            </a>
          )}
        </div>
      </div>
    </Panel>
  )
}
