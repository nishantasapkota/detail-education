"use client"

import {
  Copy,
  KeyRound,
  MoreHorizontal,
  Plus,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserX,
} from "lucide-react"
import { useRouter } from "next/navigation"
import { useState, useTransition } from "react"
import { toast } from "sonner"

import {
  createStaffAction,
  deleteStaffAction,
  resetStaffPasswordAction,
  updateStaffAction,
} from "@/app/admin/staff/actions"
import { selectClass } from "@/components/admin/cms/field-input"
import { ConfirmDialog } from "@/components/admin/confirm-dialog"
import {
  AvatarInitials,
  formatDate,
  Panel,
  PanelHeader,
  StatusPill,
} from "@/components/admin/page-parts"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ROLE_DESCRIPTIONS, ROLE_LABELS, ROLES, type Role } from "@/lib/auth/roles"
import { cn } from "@/lib/utils"
import type { StaffRow } from "@/services/staff.service"

type SecretModal = { name: string; email?: string; password: string } | null

/** Header trigger button for adding a new staff member. */
export function AddStaffButton() {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [secret, setSecret] = useState<SecretModal>(null)

  return (
    <>
      <Button className="cursor-pointer" onClick={() => setOpen(true)}>
        <Plus /> Add staff
      </Button>
      <AddStaffDialog
        open={open}
        onOpenChange={setOpen}
        onCreated={(name, email, password) => {
          setOpen(false)
          setSecret({ name, email, password })
          router.refresh()
        }}
      />
      <TempPasswordDialog secret={secret} onClose={() => setSecret(null)} />
    </>
  )
}

export function StaffManager({ staff, meId }: { staff: StaffRow[]; meId: string }) {
  const router = useRouter()
  const [pending, start] = useTransition()
  const [secret, setSecret] = useState<SecretModal>(null)
  const [removing, setRemoving] = useState<StaffRow | null>(null)

  const run = (
    fn: () => Promise<{ success: boolean; error?: { message: string } }>,
    ok: string
  ) =>
    start(async () => {
      const res = await fn()
      if (!res.success) return void toast.error(res.error?.message ?? "Something went wrong")
      toast.success(ok)
      router.refresh()
    })

  return (
    <>
      <Panel className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/80 bg-muted/35 text-left text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                <th className="px-5 py-2.5 font-semibold">Member</th>
                <th className="px-4 py-2.5 font-semibold">Role</th>
                <th className="px-4 py-2.5 font-semibold">Status</th>
                <th className="px-4 py-2.5 font-semibold">Last sign-in</th>
                <th className="w-12 px-3 py-2.5" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {staff.map((s) => {
                const isMe = s.id === meId
                return (
                  <tr
                    key={s.id}
                    className={cn(
                      "transition-colors hover:bg-muted/35",
                      !s.active && "opacity-60"
                    )}
                  >
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <AvatarInitials name={s.name} />
                        <div className="min-w-0">
                          <span className="flex items-center gap-1.5 font-medium text-foreground">
                            <span className="truncate">{s.name}</span>
                            {isMe && (
                              <span className="rounded-full bg-muted px-2 py-0.2 text-[10px] font-medium text-muted-foreground">
                                You
                              </span>
                            )}
                          </span>
                          <span className="block truncate text-xs text-muted-foreground">
                            {s.email}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        aria-label={`Role for ${s.name}`}
                        className={cn(selectClass, "w-44")}
                        defaultValue={s.role}
                        disabled={isMe || pending}
                        title={isMe ? "You cannot change your own role" : undefined}
                        onChange={(e) =>
                          run(
                            () => updateStaffAction(s.id, { role: e.target.value as Role }),
                            "Role updated"
                          )
                        }
                      >
                        {ROLES.map((r) => (
                          <option key={r} value={r}>
                            {ROLE_LABELS[r]}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <StatusPill status={s.active ? "active" : "inactive"} />
                    </td>
                    <td className="px-4 py-3 text-xs whitespace-nowrap text-muted-foreground">
                      {s.lastLoginAt ? formatDate(s.lastLoginAt, true) : "Never signed in"}
                    </td>
                    <td className="px-3 py-3 text-right">
                      {!isMe && (
                        <DropdownMenu>
                          <DropdownMenuTrigger
                            render={
                              <Button
                                variant="ghost"
                                size="icon-sm"
                                className="cursor-pointer"
                                aria-label={`Actions for ${s.name}`}
                              />
                            }
                          >
                            <MoreHorizontal />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              className="cursor-pointer"
                              onClick={() =>
                                start(async () => {
                                  const res = await resetStaffPasswordAction(s.id)
                                  if (!res.success) return void toast.error(res.error.message)
                                  setSecret({
                                    name: res.data.name,
                                    password: res.data.tempPassword,
                                  })
                                })
                              }
                            >
                              <KeyRound /> Reset password
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              className="cursor-pointer"
                              onClick={() =>
                                run(
                                  () => updateStaffAction(s.id, { active: !s.active }),
                                  s.active ? "Account deactivated" : "Account reactivated"
                                )
                              }
                            >
                              {s.active ? <UserX /> : <UserCheck />}{" "}
                              {s.active ? "Deactivate" : "Reactivate"}
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              variant="destructive"
                              className="cursor-pointer"
                              onClick={() => setRemoving(s)}
                            >
                              <Trash2 /> Remove account
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Panel>

      <Panel className="mt-6">
        <PanelHeader
          title="Role permissions"
          description="What each staff role can view and edit in the admin console"
        />
        <dl className="grid gap-4 p-5 text-sm sm:grid-cols-3">
          {ROLES.map((r) => (
            <div
              key={r}
              className="rounded-lg border border-border/70 bg-background/50 p-3.5"
            >
              <dt className="flex items-center gap-1.5 font-semibold text-foreground">
                <ShieldCheck className="size-4 text-brand-forest-mid dark:text-brand-gold" />
                {ROLE_LABELS[r]}
              </dt>
              <dd className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                {ROLE_DESCRIPTIONS[r]}
              </dd>
            </div>
          ))}
        </dl>
      </Panel>

      <TempPasswordDialog secret={secret} onClose={() => setSecret(null)} />

      <ConfirmDialog
        open={!!removing}
        onOpenChange={(open) => !open && setRemoving(null)}
        title={`Remove ${removing?.name ?? "staff member"}?`}
        description="Deactivating preserves their activity history; removing permanently deletes their admin account."
        confirmLabel="Remove account"
        pending={pending}
        onConfirm={() => {
          if (removing) run(() => deleteStaffAction(removing.id), "Staff account removed")
        }}
      />
    </>
  )
}

function TempPasswordDialog({
  secret,
  onClose,
}: {
  secret: SecretModal
  onClose: () => void
}) {
  return (
    <Dialog open={!!secret} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Temporary password for {secret?.name}</DialogTitle>
          <DialogDescription>
            Share this privately. It is shown only once; ask them to update it from “My
            account” after signing in.
          </DialogDescription>
        </DialogHeader>
        <div className="rounded-xl border border-border bg-muted/50 p-4 text-center font-mono text-lg tracking-wide select-all">
          {secret?.password}
        </div>
        {secret?.email && (
          <p className="text-xs text-muted-foreground">
            Sign-in email: <span className="font-medium text-foreground">{secret.email}</span>
          </p>
        )}
        <DialogFooter>
          <Button
            variant="outline"
            className="cursor-pointer"
            onClick={() => {
              if (secret) void navigator.clipboard.writeText(secret.password)
              toast.success("Password copied")
            }}
          >
            <Copy className="size-3.5" /> Copy password
          </Button>
          <Button className="cursor-pointer" onClick={onClose}>
            Done
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function AddStaffDialog({
  open,
  onOpenChange,
  onCreated,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  onCreated: (name: string, email: string, password: string) => void
}) {
  const [errors, setErrors] = useState<Record<string, string[]>>({})
  const [pending, start] = useTransition()

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add a staff member</DialogTitle>
          <DialogDescription>
            They will receive a one-time temporary password to sign in with.
          </DialogDescription>
        </DialogHeader>
        <form
          noValidate
          className="grid gap-4"
          action={(fd) =>
            start(async () => {
              const res = await createStaffAction(Object.fromEntries(fd))
              if (!res.success) {
                setErrors(res.error.fieldErrors ?? {})
                return void toast.error(res.error.message)
              }
              setErrors({})
              onCreated(res.data.user.name, res.data.user.email, res.data.tempPassword)
            })
          }
        >
          <div className="grid gap-1.5">
            <Label htmlFor="s-name">Name</Label>
            <Input
              id="s-name"
              name="name"
              className="h-9"
              required
              aria-invalid={!!errors.name || undefined}
            />
            {errors.name && (
              <p className="text-xs font-medium text-destructive">{errors.name[0]}</p>
            )}
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="s-email">Email</Label>
            <Input
              id="s-email"
              name="email"
              type="email"
              className="h-9"
              required
              aria-invalid={!!errors.email || undefined}
            />
            {errors.email && (
              <p className="text-xs font-medium text-destructive">{errors.email[0]}</p>
            )}
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="s-role">Role</Label>
            <select
              id="s-role"
              name="role"
              defaultValue="counsellor"
              className={selectClass}
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {ROLE_LABELS[r]} — {ROLE_DESCRIPTIONS[r]}
                </option>
              ))}
            </select>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="ghost"
              className="cursor-pointer"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" className="cursor-pointer" disabled={pending}>
              {pending ? "Adding…" : "Add staff member"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
