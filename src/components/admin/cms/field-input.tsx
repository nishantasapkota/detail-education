"use client"

import { ArrowDown, ArrowUp, Plus, Trash2, X } from "lucide-react"
import { useState } from "react"
import {
  Controller,
  type Control,
  type FieldValues,
  type UseFormRegister,
} from "react-hook-form"

import { RichTextInput } from "@/components/admin/cms/rich-text-input"
import { ImageField } from "@/components/admin/media/image-field"
import { VideoField } from "@/components/admin/media/video-field"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import type { Field, RepeaterSubField } from "@/lib/cms/types"
import { cn } from "@/lib/utils"

export const selectClass =
  "h-9 w-full cursor-pointer rounded-lg border border-input bg-card px-3 text-sm text-foreground transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40 aria-invalid:border-destructive disabled:cursor-not-allowed disabled:opacity-50 dark:bg-input/30"

type Props = {
  field: Field
  control: Control<FieldValues>
  register: UseFormRegister<FieldValues>
  error?: string
}

/** Renders one CMS field: label, the right input, help text and error. */
export function FieldInput({ field, control, register, error }: Props) {
  const id = `f-${field.name}`
  const describedBy = error ? `${id}-error` : field.help ? `${id}-help` : undefined
  const common = {
    id,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": describedBy,
  }

  return (
    <div className={cn("grid content-start gap-1.5", field.wide && "sm:col-span-2")}>
      {field.type !== "boolean" && (
        <label htmlFor={id} className="text-xs font-medium text-foreground">
          {field.label}
          {field.required && <span className="text-destructive"> *</span>}
        </label>
      )}
      {renderInput()}
      {field.type !== "boolean" && field.help && !error && (
        <p id={`${id}-help`} className="text-xs leading-relaxed text-muted-foreground">
          {field.help}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="text-xs font-medium text-destructive">
          {error}
        </p>
      )}
    </div>
  )

  function renderInput() {
    switch (field.type) {
      case "text":
      case "email":
      case "url":
      case "tel":
        return (
          <Input
            type={field.type}
            className="h-9 bg-card"
            placeholder={field.placeholder}
            {...common}
            {...register(field.name)}
          />
        )
      case "slug":
        return (
          <Input
            className="h-9 bg-muted/35 font-mono text-xs"
            {...common}
            {...register(field.name)}
          />
        )
      case "number":
        return (
          <Input
            type="number"
            className="h-9 bg-card"
            min={field.min}
            max={field.max}
            {...common}
            {...register(field.name)}
          />
        )
      case "date":
        return (
          <Input
            type="date"
            className="h-9 bg-card"
            {...common}
            {...register(field.name)}
          />
        )
      case "datetime":
        return (
          <Input
            type="datetime-local"
            className="h-9 bg-card"
            {...common}
            {...register(field.name)}
          />
        )
      case "textarea":
        return (
          <Textarea
            className="bg-card"
            rows={field.rows ?? 3}
            placeholder={field.placeholder}
            {...common}
            {...register(field.name)}
          />
        )
      case "richtext":
        return (
          <Controller
            control={control}
            name={field.name}
            render={({ field: f }) => (
              <RichTextInput
                id={id}
                rows={field.rows}
                value={f.value ?? ""}
                onChange={f.onChange}
                invalid={!!error}
              />
            )}
          />
        )
      case "select":
        return (
          <select className={selectClass} {...common} {...register(field.name)}>
            {!field.required && <option value="">— Select —</option>}
            {field.options.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        )
      case "checkboxes":
        return (
          <Controller
            control={control}
            name={field.name}
            render={({ field: f }) => {
              const value: string[] = f.value ?? []
              return (
                <div
                  id={id}
                  className="flex flex-wrap gap-2"
                  role="group"
                  aria-describedby={describedBy}
                >
                  {field.options.map((o) => {
                    const on = value.includes(o.value)
                    return (
                      <button
                        key={o.value}
                        type="button"
                        aria-pressed={on}
                        onClick={() =>
                          f.onChange(
                            on ? value.filter((v) => v !== o.value) : [...value, o.value]
                          )
                        }
                        className={cn(
                          "cursor-pointer rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                          on
                            ? "border-brand-forest bg-brand-forest text-white dark:border-brand-gold dark:bg-brand-gold dark:text-brand-forest"
                            : "border-border bg-card text-foreground hover:bg-muted"
                        )}
                      >
                        {o.label}
                      </button>
                    )
                  })}
                </div>
              )
            }}
          />
        )
      case "boolean":
        return (
          <Controller
            control={control}
            name={field.name}
            render={({ field: f }) => {
              const on = !!f.value
              return (
                <label
                  htmlFor={id}
                  className={cn(
                    "flex cursor-pointer items-center justify-between gap-3 rounded-lg border px-3.5 py-3 transition-colors",
                    on
                      ? "border-brand-forest-mid/40 bg-brand-forest-mid/[0.04] dark:border-brand-gold/40 dark:bg-brand-gold/[0.06]"
                      : "border-border bg-card hover:bg-muted/40"
                  )}
                >
                  <span className="min-w-0">
                    <span className="block text-sm font-medium text-foreground">
                      {field.label}
                    </span>
                    {field.help && (
                      <span
                        id={`${id}-help`}
                        className="mt-0.5 block text-xs text-muted-foreground"
                      >
                        {field.help}
                      </span>
                    )}
                  </span>
                  <Switch
                    id={id}
                    checked={on}
                    onCheckedChange={f.onChange}
                    aria-describedby={describedBy}
                    className="cursor-pointer"
                  />
                </label>
              )
            }}
          />
        )
      case "image":
        return (
          <Controller
            control={control}
            name={field.name}
            render={({ field: f }) => (
              <ImageField id={id} value={f.value ?? null} onChange={f.onChange} />
            )}
          />
        )
      case "video":
        return (
          <Controller
            control={control}
            name={field.name}
            render={({ field: f }) => (
              <VideoField id={id} value={f.value ?? null} onChange={f.onChange} />
            )}
          />
        )
      case "repeater":
        return (
          <Controller
            control={control}
            name={field.name}
            render={({ field: f }) => (
              <RepeaterInput
                id={id}
                value={f.value ?? []}
                onChange={f.onChange}
                fields={field.fields}
                itemLabel={field.itemLabel}
                max={field.max}
              />
            )}
          />
        )
      case "list":
        return (
          <Controller
            control={control}
            name={field.name}
            render={({ field: f }) => (
              <ListInput
                id={id}
                value={f.value ?? []}
                onChange={f.onChange}
                max={field.max}
                placeholder={field.placeholder}
              />
            )}
          />
        )
    }
  }
}

function ListInput({
  id,
  value,
  onChange,
  max,
  placeholder,
}: {
  id: string
  value: string[]
  onChange: (v: string[]) => void
  max?: number
  placeholder?: string
}) {
  const [draft, setDraft] = useState("")
  const full = max !== undefined && value.length >= max

  const add = () => {
    const v = draft.trim()
    if (!v || full || value.includes(v)) return
    onChange([...value, v])
    setDraft("")
  }

  return (
    <div className="grid gap-2.5">
      {value.length > 0 && (
        <ul className="flex flex-wrap gap-1.5">
          {value.map((item, i) => (
            <li
              key={`${item}-${i}`}
              className="flex items-center gap-1 rounded-full border border-border/80 bg-muted/70 py-1 pr-1.5 pl-3 text-xs font-medium text-foreground"
            >
              <span>{item}</span>
              <button
                type="button"
                aria-label={`Remove ${item}`}
                onClick={() => onChange(value.filter((_, j) => j !== i))}
                className="cursor-pointer rounded-full p-0.5 text-muted-foreground transition-colors hover:bg-background hover:text-foreground"
              >
                <X className="size-3" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="flex gap-2">
        <Input
          id={id}
          value={draft}
          disabled={full}
          className="h-9 bg-card"
          placeholder={
            full
              ? `Maximum ${max} items reached`
              : (placeholder ?? "Add an item and press Enter")
          }
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault()
              add()
            }
          }}
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-9 shrink-0 cursor-pointer px-3"
          disabled={full || !draft.trim()}
          onClick={add}
        >
          <Plus className="size-3.5" /> Add
        </Button>
      </div>
    </div>
  )
}

type Row = Record<string, string>

function RepeaterInput({
  id,
  value,
  onChange,
  fields,
  itemLabel,
  max,
}: {
  id: string
  value: Row[]
  onChange: (v: Row[]) => void
  fields: RepeaterSubField[]
  itemLabel: string
  max?: number
}) {
  const set = (i: number, name: string, v: string) =>
    onChange(value.map((row, j) => (j === i ? { ...row, [name]: v } : row)))
  const move = (i: number, d: -1 | 1) => {
    const next = [...value]
    ;[next[i], next[i + d]] = [next[i + d], next[i]]
    onChange(next)
  }
  const blank = Object.fromEntries(fields.map((f) => [f.name, ""]))

  const previewOf = (row: Row) => {
    for (const f of fields) {
      if (f.type === "image") continue
      const text = (row[f.name] ?? "").trim()
      if (text) return text.length > 48 ? `${text.slice(0, 48)}…` : text
    }
    return null
  }

  return (
    <div id={id} className="grid gap-3">
      {value.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border bg-muted/20 px-4 py-6 text-center text-xs text-muted-foreground">
          No {itemLabel.toLowerCase()}s added yet.
        </div>
      ) : (
        value.map((row, i) => {
          const preview = previewOf(row)
          return (
            <div
              key={i}
              className="overflow-hidden rounded-xl border border-border/90 bg-background/40"
            >
              <div className="flex items-center justify-between gap-2 border-b border-border/70 bg-muted/35 px-3.5 py-2">
                <span className="flex min-w-0 items-center gap-2 text-xs">
                  <span className="font-semibold text-foreground">
                    {itemLabel} {i + 1}
                  </span>
                  {preview && (
                    <span className="truncate text-muted-foreground">— {preview}</span>
                  )}
                </span>
                <div className="flex shrink-0 items-center gap-0.5">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    className="cursor-pointer"
                    aria-label={`Move ${itemLabel.toLowerCase()} ${i + 1} up`}
                    disabled={i === 0}
                    onClick={() => move(i, -1)}
                  >
                    <ArrowUp />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    className="cursor-pointer"
                    aria-label={`Move ${itemLabel.toLowerCase()} ${i + 1} down`}
                    disabled={i === value.length - 1}
                    onClick={() => move(i, 1)}
                  >
                    <ArrowDown />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    className="cursor-pointer text-muted-foreground hover:text-destructive"
                    aria-label={`Remove ${itemLabel.toLowerCase()} ${i + 1}`}
                    onClick={() => onChange(value.filter((_, j) => j !== i))}
                  >
                    <Trash2 />
                  </Button>
                </div>
              </div>
              <div className="grid gap-3.5 p-3.5 sm:grid-cols-2">
                {fields.map((sf) => (
                  <div
                    key={sf.name}
                    className={cn(
                      "grid gap-1",
                      (sf.wide || sf.type === "textarea") && "sm:col-span-2"
                    )}
                  >
                    <label
                      htmlFor={`${id}-${i}-${sf.name}`}
                      className="text-xs font-medium text-foreground"
                    >
                      {sf.label}
                    </label>
                    {sf.type === "image" ? (
                      <ImageField
                        id={`${id}-${i}-${sf.name}`}
                        value={row[sf.name] || null}
                        onChange={(url) => set(i, sf.name, url ?? "")}
                      />
                    ) : sf.type === "textarea" ? (
                      <Textarea
                        id={`${id}-${i}-${sf.name}`}
                        className="bg-card"
                        rows={2}
                        value={row[sf.name] ?? ""}
                        onChange={(e) => set(i, sf.name, e.target.value)}
                      />
                    ) : (
                      <Input
                        id={`${id}-${i}-${sf.name}`}
                        className="h-9 bg-card"
                        value={row[sf.name] ?? ""}
                        onChange={(e) => set(i, sf.name, e.target.value)}
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )
        })
      )}
      {(max === undefined || value.length < max) && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-9 cursor-pointer justify-self-start"
          onClick={() => onChange([...value, blank])}
        >
          <Plus className="size-3.5" /> Add {itemLabel.toLowerCase()}
        </Button>
      )}
    </div>
  )
}
