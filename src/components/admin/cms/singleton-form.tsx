"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useRouter } from "next/navigation"
import { useCallback, useEffect, useMemo, useTransition } from "react"
import { useForm, type FieldValues, type Resolver } from "react-hook-form"
import { toast } from "sonner"

import { saveSingletonAction } from "@/app/admin/pages/actions"
import { FieldInput } from "@/components/admin/cms/field-input"
import {
  FormErrorBanner,
  FormSectionPills,
  FormSectionSidebar,
  FormStickyBar,
  scrollToFirstError,
  sectionAnchorId,
  useSaveShortcut,
} from "@/components/admin/cms/form-shell"
import { toFormValue } from "@/components/admin/cms/resource-form"
import { Panel } from "@/components/admin/page-parts"
import { Button } from "@/components/ui/button"
import { getSingleton } from "@/lib/cms/singletons"
import { cn } from "@/lib/utils"

/** Edit form for a single document (a page's copy, business details). */
export function SingletonForm({
  singletonKey,
  values,
}: {
  singletonKey: string
  values: Record<string, unknown>
}) {
  const def = getSingleton(singletonKey)!
  const router = useRouter()
  const [saving, start] = useTransition()
  const fields = useMemo(() => def.sections.flatMap((s) => s.fields), [def])
  const defaultValues = useMemo(
    () =>
      Object.fromEntries(fields.map((f) => [f.name, toFormValue(f, values[f.name])])),
    [fields, values]
  )

  const form = useForm<FieldValues>({
    resolver: zodResolver(def.schema) as unknown as Resolver<FieldValues>,
    defaultValues,
  })
  const { errors, isDirty } = form.formState

  useEffect(() => {
    if (!isDirty) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener("beforeunload", warn)
    return () => window.removeEventListener("beforeunload", warn)
  }, [isDirty])

  const submitForm = useCallback(() => {
    void form.handleSubmit(
      (data) =>
        start(async () => {
          const res = await saveSingletonAction(def.key, data)
          if (!res.success) {
            for (const [name, messages] of Object.entries(res.error.fieldErrors ?? {})) {
              form.setError(name, { message: messages[0] })
            }
            return void toast.error(res.error.message)
          }
          toast.success("Saved. The live site has been updated.")
          form.reset(data)
          router.refresh()
        }),
      (errs) => {
        toast.error("Please fix the highlighted fields")
        scrollToFirstError(errs)
      }
    )()
  }, [def.key, form, router])

  useSaveShortcut(submitForm, !saving)

  const errorOf = (name: string) => {
    const e = errors[name]
    if (!e) return undefined
    return (
      (e.message as string | undefined) ??
      "Check the items above: each needs its fields filled in"
    )
  }

  const hasOutline = def.sections.length >= 3

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        submitForm()
      }}
      noValidate
      className="pb-24"
    >
      <div className="mb-4 space-y-3">
        <FormErrorBanner errors={errors} sections={def.sections} />
        <FormSectionPills sections={def.sections} errors={errors} />
      </div>

      <div
        className={cn(
          "grid items-start gap-6",
          hasOutline && "xl:grid-cols-[minmax(0,1fr)_14.5rem]"
        )}
      >
        <div className="space-y-6">
          {def.sections.map((section, index) => (
            <Panel
              key={section.title}
              id={sectionAnchorId(index)}
              className="scroll-mt-6"
            >
              <div className="border-b border-border/80 px-5 py-4">
                <h2 className="text-sm font-semibold tracking-tight text-foreground">
                  {section.title}
                </h2>
                {section.description && (
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {section.description}
                  </p>
                )}
              </div>
              <div className="grid gap-5 p-5 sm:grid-cols-2">
                {section.fields.map((field) => (
                  <FieldInput
                    key={field.name}
                    field={field}
                    control={form.control}
                    register={form.register}
                    error={errorOf(field.name)}
                  />
                ))}
              </div>
            </Panel>
          ))}
        </div>

        <FormSectionSidebar sections={def.sections} errors={errors} />
      </div>

      <FormStickyBar
        publicHref={def.publicPath}
        isDirty={isDirty}
        right={
          <>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="cursor-pointer"
              disabled={!isDirty}
              onClick={() => form.reset(defaultValues)}
            >
              Discard
            </Button>
            <Button
              type="submit"
              size="sm"
              className="cursor-pointer px-4"
              disabled={saving}
            >
              {saving ? "Saving…" : "Save changes"}
            </Button>
          </>
        }
      />
    </form>
  )
}
