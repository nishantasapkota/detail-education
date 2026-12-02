"use client"

import { Check, Eye, EyeOff, KeyRound } from "lucide-react"
import { useState, useTransition } from "react"
import { toast } from "sonner"

import { changeOwnPasswordAction } from "@/app/admin/account/actions"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"

/** Self-service password reset/change dialog accessible from the topbar profile menu. */
export function ResetPasswordDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showCurrent, setShowCurrent] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [errors, setErrors] = useState<Record<string, string[]>>({})
  const [pending, start] = useTransition()

  const resetForm = () => {
    setCurrentPassword("")
    setNewPassword("")
    setConfirmPassword("")
    setShowCurrent(false)
    setShowNew(false)
    setShowConfirm(false)
    setErrors({})
  }

  const handleOpenChange = (next: boolean) => {
    onOpenChange(next)
    if (!next) resetForm()
  }

  const hasLength = newPassword.length >= 8
  const hasLetter = /[a-zA-Z]/.test(newPassword)
  const hasNumber = /[0-9]/.test(newPassword)
  const matches = confirmPassword.length > 0 && newPassword === confirmPassword

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    start(async () => {
      const res = await changeOwnPasswordAction({
        currentPassword,
        newPassword,
        confirmPassword,
      })
      if (!res.success) {
        setErrors(res.error.fieldErrors ?? {})
        toast.error(res.error.message)
        return
      }
      toast.success("Password updated successfully")
      resetForm()
      onOpenChange(false)
    })
  }

  const err = (k: string) =>
    errors[k]?.[0] && (
      <p className="text-xs font-medium text-destructive">{errors[k][0]}</p>
    )

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <KeyRound className="size-4 text-brand-forest-mid dark:text-brand-gold" />
            Reset password
          </DialogTitle>
          <DialogDescription>
            Enter your current password and choose a strong new password for your admin
            account.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} noValidate className="grid gap-4">
          <div className="grid gap-1.5">
            <Label htmlFor="rp-current">Current password</Label>
            <div className="relative">
              <Input
                id="rp-current"
                type={showCurrent ? "text" : "password"}
                autoComplete="current-password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="h-9 pr-9"
                aria-invalid={!!errors.currentPassword || undefined}
                required
              />
              <button
                type="button"
                onClick={() => setShowCurrent((v) => !v)}
                aria-label={showCurrent ? "Hide current password" : "Show current password"}
                className="absolute top-1/2 right-2 flex size-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded text-muted-foreground hover:text-foreground"
              >
                {showCurrent ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
              </button>
            </div>
            {err("currentPassword")}
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="rp-new">New password</Label>
            <div className="relative">
              <Input
                id="rp-new"
                type={showNew ? "text" : "password"}
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="h-9 pr-9"
                aria-invalid={!!errors.newPassword || undefined}
                required
              />
              <button
                type="button"
                onClick={() => setShowNew((v) => !v)}
                aria-label={showNew ? "Hide new password" : "Show new password"}
                className="absolute top-1/2 right-2 flex size-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded text-muted-foreground hover:text-foreground"
              >
                {showNew ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
              </button>
            </div>
            <ul className="mt-0.5 flex flex-wrap gap-x-3 gap-y-1 text-[11px]">
              <Requirement met={hasLength} label="8+ characters" />
              <Requirement met={hasLetter} label="At least 1 letter" />
              <Requirement met={hasNumber} label="At least 1 number" />
            </ul>
            {err("newPassword")}
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="rp-confirm">Confirm new password</Label>
            <div className="relative">
              <Input
                id="rp-confirm"
                type={showConfirm ? "text" : "password"}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="h-9 pr-9"
                aria-invalid={!!errors.confirmPassword || undefined}
                required
              />
              <button
                type="button"
                onClick={() => setShowConfirm((v) => !v)}
                aria-label={
                  showConfirm ? "Hide confirm password" : "Show confirm password"
                }
                className="absolute top-1/2 right-2 flex size-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded text-muted-foreground hover:text-foreground"
              >
                {showConfirm ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
              </button>
            </div>
            {confirmPassword.length > 0 && !errors.confirmPassword && (
              <p
                className={cn(
                  "text-[11px]",
                  matches
                    ? "text-emerald-700 dark:text-emerald-400"
                    : "text-muted-foreground"
                )}
              >
                {matches ? "Passwords match" : "Must match your new password"}
              </p>
            )}
            {err("confirmPassword")}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="ghost"
              className="cursor-pointer"
              onClick={() => handleOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" className="cursor-pointer" disabled={pending}>
              {pending ? "Updating…" : "Update password"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function Requirement({ met, label }: { met: boolean; label: string }) {
  return (
    <li
      className={cn(
        "inline-flex items-center gap-1 transition-colors",
        met ? "text-emerald-700 dark:text-emerald-400" : "text-muted-foreground"
      )}
    >
      <Check className={cn("size-3", met ? "opacity-100" : "opacity-35")} />
      {label}
    </li>
  )
}
