"use client"

import { Eye, EyeOff } from "lucide-react"
import { useRouter } from "next/navigation"
import { useRef, useState, useTransition } from "react"
import { toast } from "sonner"

import { updateAccountAction } from "@/app/admin/account/actions"
import { Panel, PanelHeader } from "@/components/admin/page-parts"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export function AccountForm({ name }: { name: string }) {
  const router = useRouter()
  const formRef = useRef<HTMLFormElement>(null)
  const [errors, setErrors] = useState<Record<string, string[]>>({})
  const [showCurrent, setShowCurrent] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [pending, start] = useTransition()
  const err = (k: string) =>
    errors[k]?.[0] && (
      <p className="text-xs font-medium text-destructive">{errors[k][0]}</p>
    )

  return (
    <Panel>
      <PanelHeader
        title="Profile & password"
        description="Leave the password fields blank if you only want to update your name."
      />
      <form
        ref={formRef}
        noValidate
        className="grid gap-5 p-5"
        action={(fd) =>
          start(async () => {
            const res = await updateAccountAction(Object.fromEntries(fd))
            if (!res.success) {
              setErrors(res.error.fieldErrors ?? {})
              return void toast.error(res.error.message)
            }
            setErrors({})
            toast.success(
              res.data.passwordChanged
                ? "Saved. Your password has been updated."
                : "Profile saved"
            )
            for (const k of ["currentPassword", "newPassword", "confirmPassword"]) {
              const input = formRef.current?.elements.namedItem(k) as
                | HTMLInputElement
                | null
              if (input) input.value = ""
            }
            router.refresh()
          })
        }
      >
        <div className="grid gap-1.5 sm:max-w-md">
          <Label htmlFor="a-name">Display name</Label>
          <Input
            id="a-name"
            name="name"
            className="h-9"
            defaultValue={name}
            required
            autoComplete="name"
          />
          {err("name")}
        </div>

        <fieldset
          id="password"
          className="grid gap-4 border-t border-border/80 pt-5 sm:max-w-md"
        >
          <legend className="mb-1 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            Reset password (optional)
          </legend>
          <div className="grid gap-1.5">
            <Label htmlFor="a-current">Current password</Label>
            <div className="relative">
              <Input
                id="a-current"
                name="currentPassword"
                type={showCurrent ? "text" : "password"}
                className="h-9 pr-9"
                autoComplete="current-password"
                aria-invalid={!!errors.currentPassword || undefined}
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
            <Label htmlFor="a-new">New password</Label>
            <div className="relative">
              <Input
                id="a-new"
                name="newPassword"
                type={showNew ? "text" : "password"}
                className="h-9 pr-9"
                autoComplete="new-password"
                aria-invalid={!!errors.newPassword || undefined}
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
            <p className="text-xs text-muted-foreground">
              At least 8 characters, with a letter and a number.
            </p>
            {err("newPassword")}
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="a-confirm">Confirm new password</Label>
            <div className="relative">
              <Input
                id="a-confirm"
                name="confirmPassword"
                type={showConfirm ? "text" : "password"}
                className="h-9 pr-9"
                autoComplete="new-password"
                aria-invalid={!!errors.confirmPassword || undefined}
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
            {err("confirmPassword")}
          </div>
        </fieldset>

        <div className="border-t border-border/80 pt-4">
          <Button type="submit" className="cursor-pointer" disabled={pending}>
            {pending ? "Saving…" : "Save changes"}
          </Button>
        </div>
      </form>
    </Panel>
  )
}
