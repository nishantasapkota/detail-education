"use client"

import {
  Activity,
  Check,
  Clock,
  MessageSquarePlus,
  Send,
  Trash2,
  UserRound,
  XCircle,
} from "lucide-react"
import { useRouter } from "next/navigation"
import { useRef, useState, useTransition } from "react"
import { toast } from "sonner"

import {
  addLeadNoteAction,
  deleteLeadAction,
  updateLeadAction,
} from "@/app/admin/leads/actions"
import { selectClass } from "@/components/admin/cms/field-input"
import { ConfirmDialog } from "@/components/admin/confirm-dialog"
import {
  AvatarInitials,
  formatDate,
  Panel,
  PanelHeader,
} from "@/components/admin/page-parts"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"
import type { LeadDetail } from "@/services/lead.service"

const ACTIVE_STAGES = [
  "new",
  "contacted",
  "counselling",
  "applied",
  "enrolled",
] as const

/** Visual pipeline stage stepper, assignment, and structured notes/events timeline. */
export function LeadWorkspace({
  lead,
  staff,
}: {
  lead: LeadDetail
  staff: { id: string; name: string }[]
}) {
  const router = useRouter()
  const [pending, start] = useTransition()
  const [confirmDelete, setConfirmDelete] = useState(false)
  const noteRef = useRef<HTMLTextAreaElement>(null)
  const formRef = useRef<HTMLFormElement>(null)

  const update = (patch: { status?: string; assignedTo?: string | null }) =>
    start(async () => {
      const res = await updateLeadAction(lead.id, patch)
      if (!res.success) return void toast.error(res.error.message)
      toast.success("Lead updated")
      router.refresh()
    })

  const addNote = (fd: FormData) =>
    start(async () => {
      const body = String(fd.get("body") ?? "").trim()
      if (!body) return
      const res = await addLeadNoteAction(lead.id, body)
      if (!res.success) return void toast.error(res.error.message)
      if (noteRef.current) noteRef.current.value = ""
      toast.success("Note added")
      router.refresh()
    })

  const handleDelete = () => {
    start(async () => {
      const res = await deleteLeadAction(lead.id)
      if (!res.success) return void toast.error(res.error.message)
      toast.success("Lead deleted")
      router.replace("/admin/leads")
    })
  }

  const currentStageIndex = ACTIVE_STAGES.indexOf(
    lead.status as (typeof ACTIVE_STAGES)[number]
  )
  const isLost = lead.status === "lost"

  return (
    <div className="space-y-6">
      {/* Pipeline & Counsellor card */}
      <Panel>
        <PanelHeader
          title="Stage & ownership"
          description="Click any stage to update the student’s progress"
          actions={
            <button
              type="button"
              disabled={pending}
              onClick={() => update({ status: isLost ? "contacted" : "lost" })}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors",
                isLost
                  ? "border-destructive/40 bg-destructive/10 text-destructive hover:bg-destructive/15"
                  : "border-border text-muted-foreground hover:border-destructive/40 hover:bg-destructive/8 hover:text-destructive"
              )}
            >
              <XCircle className="size-3.5" />
              {isLost ? "Reopen lead" : "Mark lost"}
            </button>
          }
        />

        <div className="space-y-5 p-5">
          {/* Interactive visual pipeline stepper */}
          <div
            role="group"
            aria-label="Lead pipeline stage"
            className="grid grid-cols-2 gap-1.5 sm:grid-cols-5"
          >
            {ACTIVE_STAGES.map((stage, idx) => {
              const isCurrent = lead.status === stage
              const isCompleted = !isLost && currentStageIndex > idx
              return (
                <button
                  key={stage}
                  type="button"
                  disabled={pending || isCurrent}
                  onClick={() => update({ status: stage })}
                  aria-pressed={isCurrent}
                  className={cn(
                    "flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-medium capitalize transition-all disabled:cursor-default",
                    isCurrent
                      ? "border-brand-forest bg-brand-forest text-white shadow-xs dark:border-brand-gold dark:bg-brand-gold dark:text-brand-forest"
                      : isCompleted
                        ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-800 hover:bg-emerald-500/15 dark:text-emerald-300"
                        : "border-border bg-background/60 text-muted-foreground hover:border-border hover:bg-muted hover:text-foreground"
                  )}
                >
                  {isCompleted ? (
                    <Check className="size-3.5 shrink-0" />
                  ) : (
                    <span className="text-[10px] opacity-60">{idx + 1}.</span>
                  )}
                  {stage}
                </button>
              )
            })}
          </div>

          {lead.autoDeleteAt && (
            <div className="flex items-start gap-2.5 rounded-lg border border-amber-500/30 bg-amber-500/8 px-3.5 py-2.5 text-xs text-amber-900 dark:text-amber-200">
              <Clock className="mt-0.5 size-3.5 shrink-0" />
              <span>
                Scheduled for automatic deletion on{" "}
                <strong className="font-semibold">
                  {formatDate(lead.autoDeleteAt, true)}
                </strong>{" "}
                (7 days after closing). Move back to an active stage to cancel, or export
                leads to Excel from the Leads page first.
              </span>
            </div>
          )}

          <div className="grid gap-1.5 border-t border-border/70 pt-4 sm:max-w-sm">
            <label
              htmlFor="lead-owner"
              className="flex items-center gap-1.5 text-xs font-medium text-foreground"
            >
              <UserRound className="size-3.5 text-muted-foreground" />
              Assigned counsellor
            </label>
            <select
              key={lead.assignedTo ?? "none"}
              id="lead-owner"
              className={selectClass}
              defaultValue={lead.assignedTo ?? ""}
              disabled={pending}
              onChange={(e) => update({ assignedTo: e.target.value || null })}
            >
              <option value="">Unassigned</option>
              {staff.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Panel>

      {/* Notes & Activity Timeline */}
      <Panel>
        <PanelHeader
          title="Notes & history"
          description="Log calls, documents needed, or counselling summaries. First note automatically moves a new lead to contacted."
        />

        <form
          ref={formRef}
          action={addNote}
          className="grid gap-3 border-b border-border/80 bg-muted/15 p-5"
        >
          <Textarea
            ref={noteRef}
            name="body"
            rows={3}
            required
            className="bg-card"
            placeholder="Write a counselling note, follow-up date, or call summary… (⌘+Enter to save)"
            aria-label="New note"
            onKeyDown={(e) => {
              if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                e.preventDefault()
                formRef.current?.requestSubmit()
              }
            }}
          />
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] text-muted-foreground">
              Press ⌘+Enter to post
            </span>
            <Button
              type="submit"
              size="sm"
              className="cursor-pointer"
              disabled={pending}
            >
              <Send className="size-3.5" />
              {pending ? "Saving…" : "Add note"}
            </Button>
          </div>
        </form>

        {lead.notes.length === 0 ? (
          <div className="flex flex-col items-center gap-1.5 px-5 py-12 text-center">
            <MessageSquarePlus className="size-6 text-muted-foreground/50" />
            <p className="text-sm font-medium">No notes yet</p>
            <p className="text-xs text-muted-foreground">
              Add your first note above after calling or messaging {lead.fullName}.
            </p>
          </div>
        ) : (
          <ol className="divide-y divide-border/70">
            {lead.notes.map((n) =>
              n.kind === "event" ? (
                <li
                  key={n.id}
                  className="flex items-start gap-3 bg-muted/20 px-5 py-3 text-xs"
                >
                  <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
                    <Activity className="size-3" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="whitespace-pre-wrap text-muted-foreground">
                      {n.body}
                    </p>
                    <p className="mt-1 text-[11px] text-muted-foreground/80">
                      {n.authorName} · {formatDate(n.createdAt, true)}
                    </p>
                  </div>
                </li>
              ) : (
                <li key={n.id} className="flex items-start gap-3 px-5 py-4">
                  <AvatarInitials name={n.authorName} className="mt-0.5 size-7 text-[11px]" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="text-xs font-semibold text-foreground">
                        {n.authorName}
                      </span>
                      <span className="text-[11px] text-muted-foreground">
                        {formatDate(n.createdAt, true)}
                      </span>
                    </div>
                    <p className="mt-1 text-sm leading-relaxed whitespace-pre-wrap text-foreground">
                      {n.body}
                    </p>
                  </div>
                </li>
              )
            )}
          </ol>
        )}
      </Panel>

      <div className="flex justify-end">
        <Button
          variant="destructive"
          size="sm"
          className="cursor-pointer"
          onClick={() => setConfirmDelete(true)}
          disabled={pending}
        >
          <Trash2 className="size-3.5" /> Delete lead
        </Button>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title={`Delete ${lead.fullName}?`}
        description="This permanently deletes the student lead and all counselling notes. This cannot be undone."
        confirmLabel="Delete lead"
        pending={pending}
        onConfirm={handleDelete}
      />
    </div>
  )
}
