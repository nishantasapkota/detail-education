"use client"

import {
  Download,
  ExternalLink,
  FileText,
  GraduationCap,
  Image as ImageIcon,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  Target,
  Trash2,
} from "lucide-react"
import { useRouter } from "next/navigation"
import { useState, useTransition } from "react"
import { toast } from "sonner"

import {
  addApplicationNoteAction,
  deleteApplicationAction,
  updateApplicationAction,
} from "@/app/admin/online-applications/actions"
import { ConfirmDialog } from "@/components/admin/confirm-dialog"
import { formatDate, Panel } from "@/components/admin/page-parts"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import {
  APPLICATION_STATUSES,
  type ApplicationDocument,
} from "@/lib/validations/application"
import type { ApplicationDetail } from "@/services/application.service"

type StaffOption = { id: string; name: string }

function formatBytes(bytes: number) {
  if (!bytes) return ""
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
        {label}
      </dt>
      <dd className="mt-1 text-sm font-medium text-foreground">{value || "—"}</dd>
    </div>
  )
}

function DocumentCard({
  applicationId,
  doc,
}: {
  applicationId: string
  doc: ApplicationDocument
}) {
  const isImage = doc.resourceType === "image"
  const viewHref = `/api/admin/applications/${applicationId}/documents/${doc.slot}`
  const downloadHref = `${viewHref}?download=1`

  return (
    <div className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-card p-4 transition-colors hover:border-brand-forest-mid/40 dark:hover:border-brand-gold/40">
      <div className="flex items-start gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-brand-forest-mid dark:text-brand-gold">
          {isImage ? (
            <ImageIcon className="size-4.5" />
          ) : (
            <FileText className="size-4.5" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold text-foreground">{doc.label}</p>
          <p
            className="mt-0.5 truncate text-xs text-muted-foreground"
            title={doc.originalName}
          >
            {doc.originalName}
          </p>
          <p className="mt-1 text-[11px] text-muted-foreground uppercase">
            {[doc.format || "file", formatBytes(doc.bytes)].filter(Boolean).join(" · ")}
          </p>
        </div>
      </div>

      {isImage && (
        <a
          href={viewHref}
          target="_blank"
          rel="noreferrer"
          className="block overflow-hidden rounded-lg border border-border bg-muted/40"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={viewHref}
            alt={doc.label}
            className="h-32 w-full object-cover transition-transform duration-200 hover:scale-[1.02]"
          />
        </a>
      )}

      <div className="flex items-center gap-2 border-t border-border/70 pt-3">
        <a
          href={viewHref}
          target="_blank"
          rel="noreferrer"
          className="inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-lg border border-border bg-background px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted"
        >
          <ExternalLink className="size-3.5" />
          View
        </a>
        <a
          href={downloadHref}
          className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg bg-brand-forest px-3 text-xs font-medium text-white transition-colors hover:bg-brand-forest-dark dark:bg-brand-gold dark:text-brand-forest"
        >
          <Download className="size-3.5" />
          Download
        </a>
      </div>
    </div>
  )
}

export function ApplicationWorkspace({
  application,
  staff,
}: {
  application: ApplicationDetail
  staff: StaffOption[]
}) {
  const router = useRouter()
  const [note, setNote] = useState("")
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [pending, start] = useTransition()

  const handleUpdate = (patch: { status?: string; assignedTo?: string | null }) => {
    start(async () => {
      const res = await updateApplicationAction(application.id, patch)
      if (!res.success) return void toast.error(res.error.message)
      toast.success("Application updated")
      router.refresh()
    })
  }

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault()
    if (!note.trim()) return
    start(async () => {
      const res = await addApplicationNoteAction(application.id, note)
      if (!res.success) return void toast.error(res.error.message)
      setNote("")
      toast.success("Note added")
      router.refresh()
    })
  }

  const handleDelete = () => {
    start(async () => {
      const res = await deleteApplicationAction(application.id)
      if (!res.success) return void toast.error(res.error.message)
      toast.success("Application deleted")
      router.push("/admin/online-applications")
      router.refresh()
    })
  }

  const digits = application.contact.replace(/\D/g, "")

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      {/* Left: Documents + Profile Details + Notes Timeline */}
      <div className="space-y-6">
        {/* Uploaded Documents (Cloudinary) */}
        <Panel className="overflow-hidden">
          <div className="flex items-center justify-between gap-3 border-b border-border/80 px-5 py-4">
            <div>
              <h2 className="text-sm font-semibold tracking-tight text-foreground">
                Uploaded Documents
              </h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Stored securely in Cloudinary ({application.documents.length} of 9 slots
                uploaded)
              </p>
            </div>
            <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium tabular-nums text-foreground">
              {application.documents.length} file
              {application.documents.length === 1 ? "" : "s"}
            </span>
          </div>

          <div className="p-5">
            {application.documents.length === 0 ? (
              <p className="rounded-xl border border-dashed border-border py-8 text-center text-sm text-muted-foreground">
                No documents were attached to this application yet.
              </p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {application.documents.map((doc) => (
                  <DocumentCard
                    key={`${doc.slot}-${doc.publicId}`}
                    applicationId={application.id}
                    doc={doc}
                  />
                ))}
              </div>
            )}
          </div>
        </Panel>

        {/* Academic Details */}
        <Panel className="overflow-hidden">
          <div className="flex items-center gap-2 border-b border-border/80 px-5 py-4">
            <GraduationCap className="size-4 text-brand-forest-mid dark:text-brand-gold" />
            <h2 className="text-sm font-semibold tracking-tight text-foreground">
              Academic &amp; English Records
            </h2>
          </div>
          <dl className="grid gap-5 p-5 sm:grid-cols-2 lg:grid-cols-3">
            <DetailRow
              label="Last qualification"
              value={application.lastAcademicQualification}
            />
            <DetailRow label="Academic score" value={application.academicScores} />
            <DetailRow label="Passed year" value={application.passedYear} />
            <DetailRow label="English test" value={application.englishTest} />
            <DetailRow label="English score" value={application.englishScores} />
            <DetailRow label="Planned intake year" value={application.yearIntake} />
          </dl>
        </Panel>

        {/* Study Targets */}
        <Panel className="overflow-hidden">
          <div className="flex items-center gap-2 border-b border-border/80 px-5 py-4">
            <Target className="size-4 text-brand-forest-mid dark:text-brand-gold" />
            <h2 className="text-sm font-semibold tracking-tight text-foreground">
              Study Plan &amp; Targets
            </h2>
          </div>
          <dl className="grid gap-5 p-5 sm:grid-cols-2">
            <DetailRow label="Interested country" value={application.interestedCountry} />
            <DetailRow label="Preferred university" value={application.university} />
            <DetailRow label="Target intake" value={application.intake} />
            <DetailRow label="Interested course" value={application.interestedCourse} />
          </dl>
        </Panel>

        {/* Notes & Activity Timeline */}
        <Panel className="overflow-hidden">
          <div className="border-b border-border/80 px-5 py-4">
            <h2 className="text-sm font-semibold tracking-tight text-foreground">
              Counsellor notes &amp; timeline
            </h2>
          </div>

          <form
            onSubmit={handleAddNote}
            className="border-b border-border/80 bg-muted/25 p-5"
          >
            <Textarea
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Add an internal review note, missing document follow-up, or university shortlist…"
            />
            <div className="mt-3 flex justify-end">
              <Button
                type="submit"
                size="sm"
                disabled={pending || !note.trim()}
                className="cursor-pointer gap-1.5"
              >
                <Send className="size-3.5" />
                Add note
              </Button>
            </div>
          </form>

          <ul className="divide-y divide-border/70">
            {application.notes.map((entry) => (
              <li key={entry.id} className="px-5 py-4">
                <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                  <span className="font-medium text-foreground">{entry.authorName}</span>
                  <span>{formatDate(entry.createdAt, true)}</span>
                </div>
                <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">
                  {entry.body}
                </p>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      {/* Right: Contact & Stage Controls */}
      <div className="space-y-5">
        <Panel className="p-5">
          <h2 className="text-sm font-semibold tracking-tight text-foreground">
            Applicant contact
          </h2>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex items-start gap-2.5">
              <Phone className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
              <span className="break-all text-foreground">{application.contact}</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Mail className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
              <a
                href={`mailto:${application.email}`}
                className="break-all text-foreground hover:underline"
              >
                {application.email}
              </a>
            </li>
            {application.address && (
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <span className="text-foreground">{application.address}</span>
              </li>
            )}
          </ul>

          <div className="mt-5 flex flex-col gap-2">
            {digits.length >= 7 && (
              <a
                href={`https://wa.me/${digits}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-[#14845b] px-3 text-xs font-semibold text-white transition hover:bg-[#0f704c]"
              >
                <MessageCircle className="size-3.5" />
                Open WhatsApp
              </a>
            )}
            <a
              href={`mailto:${application.email}`}
              className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-border px-3 text-xs font-medium text-foreground transition hover:bg-muted"
            >
              <Mail className="size-3.5" />
              Send email
            </a>
          </div>
        </Panel>

        <Panel className="space-y-4 p-5">
          <h2 className="text-sm font-semibold tracking-tight text-foreground">
            Application status
          </h2>

          <div>
            <label
              htmlFor="app-status-select"
              className="mb-1.5 block text-xs font-medium text-muted-foreground"
            >
              Stage
            </label>
            <select
              id="app-status-select"
              value={application.status}
              disabled={pending}
              onChange={(e) => handleUpdate({ status: e.target.value })}
              className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm capitalize text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {APPLICATION_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="app-assignee-select"
              className="mb-1.5 block text-xs font-medium text-muted-foreground"
            >
              Assigned counsellor
            </label>
            <select
              id="app-assignee-select"
              value={application.assignedTo ?? ""}
              disabled={pending}
              onChange={(e) =>
                handleUpdate({ assignedTo: e.target.value || null })
              }
              className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="">Unassigned</option>
              {staff.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.name}
                </option>
              ))}
            </select>
          </div>

          <div className="border-t border-border/70 pt-4">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={pending}
              onClick={() => setConfirmDelete(true)}
              className="w-full cursor-pointer gap-1.5 text-destructive hover:bg-destructive/10 hover:text-destructive"
            >
              <Trash2 className="size-3.5" />
              Delete application
            </Button>
          </div>
        </Panel>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title="Delete this application?"
        description="This permanently removes the application record and deletes its uploaded documents from Cloudinary."
        confirmLabel="Delete application"
        destructive
        onConfirm={handleDelete}
      />
    </div>
  )
}
