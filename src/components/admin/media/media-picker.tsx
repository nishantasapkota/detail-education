"use client"

import { Check, Film, Play, Search, Upload } from "lucide-react"
import { useCallback, useEffect, useRef, useState } from "react"
import { toast } from "sonner"

import { listMediaAction } from "@/app/admin/media/actions"
import { useMediaUpload } from "@/components/admin/media/use-media-upload"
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
import { MediaImage } from "@/components/ui/media-image"
import { UPLOAD } from "@/config/site"
import { formatVideoDuration, getCloudinaryVideoPoster } from "@/lib/cloudinary/video"
import { cn } from "@/lib/utils"
import type { MediaItem } from "@/services/media.service"

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSelect: (item: MediaItem) => void
  mediaType?: "image" | "video"
}

/** Choose an image or video from the library, or upload a new one to Cloudinary and pick it. */
export function MediaPicker({
  open,
  onOpenChange,
  onSelect,
  mediaType = "image",
}: Props) {
  const [items, setItems] = useState<MediaItem[]>([])
  const [q, setQ] = useState("")
  const [loading, setLoading] = useState(false)
  const [selected, setSelected] = useState<MediaItem | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const isVideoMode = mediaType === "video"
  const accept = isVideoMode
    ? UPLOAD.acceptedVideoTypes.join(",")
    : UPLOAD.acceptedTypes.join(",")

  const load = useCallback(
    async (query: string) => {
      setLoading(true)
      const res = await listMediaAction({ q: query, type: mediaType })
      setLoading(false)
      if (res.success) setItems(res.data.items)
      else toast.error(res.error.message)
    },
    [mediaType]
  )

  useEffect(() => {
    if (!open) return
    const t = setTimeout(() => void load(q), q ? 250 : 0)
    return () => clearTimeout(t)
  }, [open, q, load])

  const { upload, progress, uploading } = useMediaUpload((item) => {
    setItems((prev) => [item, ...prev])
    setSelected(item)
  }, mediaType)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[85dvh] flex-col sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>{isVideoMode ? "Video library" : "Media library"}</DialogTitle>
          <DialogDescription>
            {isVideoMode
              ? "Pick a video from Cloudinary or upload a new MP4 / WebM / MOV file."
              : "Pick an image or upload a new one to Cloudinary."}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-48 flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={
                isVideoMode
                  ? "Search videos by file name or caption"
                  : "Search by name or alt text"
              }
              className="h-9 pl-9"
            />
          </div>
          <Button
            type="button"
            variant="outline"
            className="h-9 cursor-pointer"
            disabled={uploading}
            onClick={() => fileRef.current?.click()}
          >
            <Upload />{" "}
            {uploading
              ? `Uploading ${progress}%`
              : isVideoMode
                ? "Upload video"
                : "Upload"}
          </Button>
          <input
            ref={fileRef}
            type="file"
            multiple
            accept={accept}
            className="hidden"
            onChange={(e) => {
              if (e.target.files?.length) void upload(e.target.files)
              e.target.value = ""
            }}
          />
        </div>

        <div className="-mx-1 min-h-48 flex-1 overflow-y-auto px-1">
          {items.length === 0 ? (
            <p className="py-16 text-center text-sm text-muted-foreground">
              {loading
                ? "Loading…"
                : q
                  ? `No ${isVideoMode ? "videos" : "images"} match.`
                  : `No ${isVideoMode ? "videos" : "images"} yet. Upload one to start.`}
            </p>
          ) : (
            <ul
              className={cn(
                "grid gap-2.5",
                isVideoMode
                  ? "grid-cols-2 sm:grid-cols-3"
                  : "grid-cols-3 sm:grid-cols-4 md:grid-cols-5"
              )}
            >
              {items.map((item) => {
                const on = selected?.id === item.id
                const poster = isVideoMode ? getCloudinaryVideoPoster(item.url) : null
                const duration = isVideoMode ? formatVideoDuration(item.duration) : null
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => setSelected(item)}
                      onDoubleClick={() => {
                        onSelect(item)
                        onOpenChange(false)
                      }}
                      aria-pressed={on}
                      title={item.name}
                      className={cn(
                        "relative block w-full cursor-pointer overflow-hidden rounded-lg border-2 bg-muted text-left",
                        isVideoMode ? "aspect-video" : "aspect-square",
                        on
                          ? "border-brand-gold"
                          : "border-transparent hover:border-border"
                      )}
                    >
                      {isVideoMode ? (
                        <>
                          {poster ? (
                            <MediaImage
                              src={poster}
                              alt={item.alt || item.name}
                              fill
                              sizes="240px"
                              className="object-cover"
                            />
                          ) : (
                            <span className="flex h-full w-full items-center justify-center bg-brand-forest text-brand-gold">
                              <Film className="size-7" />
                            </span>
                          )}
                          <span className="absolute inset-0 flex items-center justify-center bg-black/25">
                            <span className="flex size-9 items-center justify-center rounded-full bg-brand-forest/90 text-brand-gold">
                              <Play className="ml-0.5 size-4 fill-current" />
                            </span>
                          </span>
                          <span className="absolute inset-x-0 bottom-0 truncate bg-gradient-to-t from-black/80 to-transparent px-2 pt-5 pb-1.5 text-[11px] font-medium text-white">
                            {item.name}
                            {duration ? ` · ${duration}` : ""}
                          </span>
                        </>
                      ) : (
                        <MediaImage
                          src={item.url}
                          alt={item.alt}
                          fill
                          sizes="160px"
                          className="object-cover"
                        />
                      )}
                      {on && (
                        <span className="absolute top-1.5 right-1.5 flex size-5 items-center justify-center rounded-full bg-brand-gold text-brand-forest">
                          <Check className="size-3.5" />
                        </span>
                      )}
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        <DialogFooter>
          <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            type="button"
            disabled={!selected}
            onClick={() => {
              if (!selected) return
              onSelect(selected)
              onOpenChange(false)
            }}
          >
            {isVideoMode ? "Use video" : "Use image"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
