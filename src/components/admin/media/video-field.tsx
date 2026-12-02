"use client"

import { Film, Play, Trash2, Upload } from "lucide-react"
import { useState } from "react"

import { MediaPicker } from "@/components/admin/media/media-picker"
import { Button } from "@/components/ui/button"
import { MediaImage } from "@/components/ui/media-image"
import { getCloudinaryVideoPoster } from "@/lib/cloudinary/video"

/** Form control for a Cloudinary video: preview, pick/upload from media library, remove. */
export function VideoField({
  id,
  value,
  onChange,
}: {
  id: string
  value: string | null
  onChange: (url: string | null) => void
}) {
  const [open, setOpen] = useState(false)
  const poster = value ? getCloudinaryVideoPoster(value) : null

  return (
    <div className="flex flex-wrap items-center gap-4 rounded-xl border border-border/90 bg-background/50 p-3.5">
      <button
        id={id}
        type="button"
        onClick={() => setOpen(true)}
        className="group relative flex aspect-video w-40 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-lg border border-border/80 bg-brand-forest text-brand-gold"
        aria-label={value ? "Change video" : "Choose video"}
      >
        {value ? (
          <>
            {poster ? (
              <MediaImage
                src={poster}
                alt=""
                fill
                sizes="160px"
                className="object-cover transition-transform duration-200 group-hover:scale-105"
              />
            ) : (
              <video
                src={value}
                muted
                preload="metadata"
                className="h-full w-full object-cover"
              />
            )}
            <span className="absolute inset-0 flex items-center justify-center bg-black/25">
              <span className="flex size-8 items-center justify-center rounded-full bg-brand-forest/90 text-brand-gold shadow-sm">
                <Play className="ml-0.5 size-3.5 fill-current" />
              </span>
            </span>
          </>
        ) : (
          <span className="flex flex-col items-center gap-1 text-xs text-white/75">
            <Film className="size-5 text-brand-gold" />
            <span>No video</span>
          </span>
        )}
      </button>

      <div className="flex flex-col items-start gap-2">
        <p className="text-xs text-muted-foreground">
          {value
            ? "Video attached from Cloudinary."
            : "Pick a video or upload MP4 / WebM / MOV."}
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
            {value ? "Replace video" : "Choose video"}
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
        mediaType="video"
        onSelect={(item) => onChange(item.url)}
      />
    </div>
  )
}
