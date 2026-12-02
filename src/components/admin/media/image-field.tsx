"use client"

import { ImageIcon, Trash2, Upload } from "lucide-react"
import { useState } from "react"

import { MediaPicker } from "@/components/admin/media/media-picker"
import { Button } from "@/components/ui/button"
import { MediaImage } from "@/components/ui/media-image"

/** Form control for an image: preview, choose from the library, remove. */
export function ImageField({
  id,
  value,
  onChange,
}: {
  id: string
  value: string | null
  onChange: (url: string | null) => void
}) {
  const [open, setOpen] = useState(false)

  return (
    <div className="flex flex-wrap items-center gap-4 rounded-xl border border-border/90 bg-background/50 p-3.5">
      <button
        id={id}
        type="button"
        onClick={() => setOpen(true)}
        className="group relative flex aspect-[4/3] w-36 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-lg border border-border/80 bg-muted text-muted-foreground transition-colors hover:border-brand-forest-mid/50"
        aria-label={value ? "Change image" : "Choose image"}
      >
        {value ? (
          <MediaImage
            src={value}
            alt=""
            fill
            sizes="144px"
            className="object-cover transition-transform duration-200 group-hover:scale-105"
          />
        ) : (
          <span className="flex flex-col items-center gap-1 text-xs">
            <ImageIcon className="size-5" />
            <span>No image</span>
          </span>
        )}
      </button>

      <div className="flex flex-col items-start gap-2">
        <p className="text-xs text-muted-foreground">
          {value
            ? "Image selected from library."
            : "Pick an existing image or upload a new one."}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="cursor-pointer"
            onClick={() => setOpen(true)}
          >
            <Upload className="size-3.5" />
            {value ? "Replace image" : "Choose image"}
          </Button>
          {value && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="cursor-pointer text-muted-foreground hover:text-destructive"
              onClick={() => onChange(null)}
            >
              <Trash2 className="size-3.5" />
              Remove
            </Button>
          )}
        </div>
      </div>

      <MediaPicker
        open={open}
        onOpenChange={setOpen}
        onSelect={(item) => onChange(item.url)}
      />
    </div>
  )
}
