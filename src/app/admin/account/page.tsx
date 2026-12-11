import { LogOut, ShieldCheck } from "lucide-react"
import type { Metadata } from "next"

import { signOutAction } from "@/app/(auth)/actions"
import {
  AvatarInitials,
  PageHeader,
  Panel,
} from "@/components/admin/page-parts"
import { PushToggle } from "@/components/admin/push-toggle"
import { AccountForm } from "@/components/admin/staff/account-form"
import { Button } from "@/components/ui/button"
import { can, ROLE_DESCRIPTIONS, ROLE_LABELS } from "@/lib/auth/roles"
import { requireUserOrRedirect } from "@/lib/auth/session"
import { pushKeys } from "@/services/push.service"

export const metadata: Metadata = { title: "Profile & Account" }

export default async function AccountPage() {
  const me = await requireUserOrRedirect()
  return (
    <>
      <PageHeader
        title="Profile & account"
        description="Manage your display name, reset your sign-in password, and review your role permissions."
      />
      <div className="grid items-start gap-6 lg:grid-cols-[18rem_minmax(0,1fr)]">
        <Panel className="p-5">
          <div className="flex items-center gap-3">
            <AvatarInitials name={me.name} className="size-11 text-sm" />
            <div className="min-w-0">
              <p className="truncate font-semibold text-foreground">{me.name}</p>
              <p className="truncate text-xs text-muted-foreground">{me.email}</p>
            </div>
          </div>
          <div className="mt-4 rounded-lg border border-border/70 bg-muted/35 p-3">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
              <ShieldCheck className="size-3.5 text-brand-forest-mid dark:text-brand-gold" />
              {ROLE_LABELS[me.role]}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              {ROLE_DESCRIPTIONS[me.role]}
            </p>
          </div>

          <form action={signOutAction} className="mt-4 border-t border-border/70 pt-4">
            <Button
              type="submit"
              variant="destructive"
              size="sm"
              className="w-full cursor-pointer"
            >
              <LogOut className="size-3.5" />
              Log out
            </Button>
          </form>
        </Panel>

        <div className="space-y-6">
          {can(me.role, "leads.manage") && (
            <PushToggle publicKey={pushKeys()?.publicKey ?? null} />
          )}
          <AccountForm name={me.name} />
        </div>
      </div>
    </>
  )
}
