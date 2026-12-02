"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { Trash2 } from "lucide-react"
import { useRouter } from "next/navigation"
import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react"
import { useForm, type FieldValues, type Resolver } from "react-hook-form"
import { toast } from "sonner"

import { deleteItemAction, saveItemAction } from "@/app/admin/cms-actions"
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
import { ConfirmDialog } from "@/components/admin/confirm-dialog"
import { Panel } from "@/components/admin/page-parts"
import { Button } from "@/components/ui/button"
import { getResource } from "@/lib/cms/registry"
import type { CmsDoc } from "@/lib/cms/serialize"
import type { Field } from "@/lib/cms/types"
import { cn } from "@/lib/utils"

const pad = (n: number) => String(n).padStart(2, "0")

/** Stored values → what each <input> expects (dates as local strings, etc.). */
export function toFormValue(field: Field, value: unknown): unknown {
  if (value === undefined || value === null) {
    if (field.type === "boolean") return false
    if (field.type === "list" || field.type === "checkboxes" || field.type === "repeater")
      return []
    if (field.type === "image" || field.type === "video") return null
    return ""
  }
  if (field.type === "date" || field.type === "datetime") {
    const d = new Date(value as string)
    if (Number.isNaN(d.getTime())) return ""
    const day = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
    return field.type === "date"
      ? day
      : `${day}T${pad(d.getHours())}:${pad(d.getMinutes())}`
  }
  return value
}

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)

/** Create/edit form for any CMS resource, driven by its definition. */
export function ResourceForm({
  resourceKey,
  item,
}: {
  resourceKey: string
  item: CmsDoc | null
}) {
  const def = getResource(resourceKey)!
  const router = useRouter()
  const [saving, startSave] = useTransition()
  const [deleting, startDelete] = useTransition()
  const [confirmDelete, setConfirmDelete] = useState(false)
  const fields = useMemo(() => def.sections.flatMap((s) => s.fields), [def])

  const defaultValues = useMemo(() => {
    const source = { ...def.defaults, ...(item ?? {}) }
    return Object.fromEntries(fields.map((f) => [f.name, toFormValue(f, source[f.name])]))
  }, [def, fields, item])

  const form = useForm<FieldValues>({
    resolver: zodResolver(def.schema) as unknown as Resolver<FieldValues>,
    defaultValues,
  })
  const { errors, isDirty } = form.formState

  // Auto-fill slugs from their source field while creating, until edited by hand.
  const slugTouched = useRef(!!item)
  const slugFields = useMemo(
    () => fields.filter((f): f is Extract<Field, { type: "slug" }> => f.type === "slug"),
    [fields]
  )
  useEffect(() => {
    if (slugFields.length === 0) return
    const sub = form.watch((values, { name }) => {
      for (const f of slugFields) {
        if (name === f.name) slugTouched.current = true
        if (name === f.from && !slugTouched.current) {
          form.setValue(f.name, slugify(String(values[f.from] ?? "")), {
            shouldValidate: false,
          })
        }
      }
    })
    return () => sub.unsubscribe()
  }, [form, slugFields])

  // Warn before leaving with unsaved edits.
  useEffect(() => {
    if (!isDirty) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener("beforeunload", warn)
    return () => window.removeEventListener("beforeunload", warn)
  }, [isDirty])

  const submitForm = useCallback(() => {
    void form.handleSubmit(
      (data) =>
        startSave(async () => {
          const result = await saveItemAction(def.key, item?.id ?? null, data)
          if (!result.success) {
            for (const [name, messages] of Object.entries(result.error.fieldErrors ?? {})) {
              form.setError(name, { message: messages[0] })
            }
            toast.error(result.error.message)
            return
          }
          toast.success(item ? "Changes saved" : `${def.singular} created`)
          form.reset(data)
          router.replace(`/admin/${def.key}`)
          router.refresh()
        }),
      (errs) => {
        toast.error("Please fix the highlighted fields")
        scrollToFirstError(errs)
      }
    )()
  }, [def.key, def.singular, form, item, router])

  useSaveShortcut(submitForm, !saving)

  const handleDelete = () => {
    if (!item) return
    startDelete(async () => {
      const result = await deleteItemAction(def.key, item.id)
      if (!result.success) return void toast.error(result.error.message)
      toast.success(`${def.singular} deleted`)
      router.replace(`/admin/${def.key}`)
    })
  }

  const publicHref = item ? def.publicPath?.(item) : null
  const hasOutline = def.sections.length >= 3

  return (
    <>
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
                      error={errors[field.name]?.message as string | undefined}
                    />
                  ))}
                </div>
              </Panel>
            ))}
          </div>

          <FormSectionSidebar sections={def.sections} errors={errors} />
        </div>

        <FormStickyBar
          publicHref={publicHref}
          isDirty={isDirty}
          savedLabel={item ? "All changes saved" : ""}
          left={
            item && (
              <Button
                type="button"
                variant="destructive"
                size="sm"
                className="cursor-pointer"
                onClick={() => setConfirmDelete(true)}
                disabled={deleting}
              >
                <Trash2 className="size-3.5" />
                {deleting ? "Deleting…" : "Delete"}
              </Button>
            )
          }
          right={
            <>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="cursor-pointer"
                onClick={() => router.push(`/admin/${def.key}`)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                className="cursor-pointer px-4"
                disabled={saving}
              >
                {saving
                  ? "Saving…"
                  : item
                    ? "Save changes"
                    : `Create ${def.singular.toLowerCase()}`}
              </Button>
            </>
          }
        />
      </form>

      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title={`Delete this ${def.singular.toLowerCase()}?`}
        description="This permanently removes it from the website and cannot be undone."
        confirmLabel="Delete"
        pending={deleting}
        onConfirm={handleDelete}
      />
    </>
  )
}
