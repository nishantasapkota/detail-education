"use client"

import { Copy, Film, ImageIcon, Play, Trash2, Upload } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useRef, useState, useTransition } from "react"
import { toast } from "sonner"

import { deleteMediaAction, updateMediaAltAction } from "@/app/admin/media/actions"
import { ConfirmDialog } from "@/components/admin/confirm-dialog"
import { ListToolbar } from "@/components/admin/list-toolbar"
import { useMediaUpload } from "@/components/admin/media/use-media-upload"
import { EmptyState, formatDate, Panel } from "@/components/admin/page-parts"
import { Pagination } from "@/components/admin/pagination"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { MediaImage } from "@/components/ui/media-image"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { UPLOAD } from "@/config/site"
import { formatVideoDuration, getCloudinaryVideoPoster } from "@/lib/cloudinary/video"
import { cn } from "@/lib/utils"
import type { MediaItem } from "@/services/media.service"

type Data = { items: MediaItem[]; page: number; totalPages: number; total: number }
type MediaFilterType = "all" | "image" | "video"

const kb = (n: number) =>
  n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.round(n / 1024)} KB`

const ALL_ACCEPT = [...UPLOAD.acceptedTypes, ...UPLOAD.acceptedVideoTypes].join(",")

export function MediaLibrary({
  initial,
  query,
  mediaType,
}: {
  initial: Data
  query: string
  mediaType: MediaFilterType
}) {
  const router = useRouter()
  const fileRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const [active, setActive] = useState<MediaItem | null>(null)
  const { upload, progress, uploading } = useMediaUpload(() => router.refresh(), "any")

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragging(false)
    if (e.dataTransfer.files.length) void upload(e.dataTransfer.files)
  }

  const filterHref = (nextType: MediaFilterType) => {
    const params = new URLSearchParams()
    if (query) params.set("q", query)
    if (nextType !== "all") params.set("type", nextType)
    const qs = params.toString()
    return qs ? `/admin/media?${qs}` : "/admin/media"
  }

  return (
    <Panel
      onDragOver={(e) => {
        e.preventDefault()
        setDragging(true)
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
      className={cn(
        "overflow-hidden transition-all",
        dragging && "ring-2 ring-brand-gold"
      )}
    >
      {/* Top bar: dropzone hint + type filter + Upload CTA */}
      <div className="flex flex-wrap items-center gap-3 border-b border-border/80 px-4 py-3.5">
        <div className="mr-auto flex items-center gap-2 text-xs text-muted-foreground">
          <Upload className="size-4 text-brand-forest-mid dark:text-brand-gold" />
          <span>
            Drag &amp; drop images or videos anywhere here, or upload from your device.
          </span>
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-border bg-muted/40 p-0.5 text-xs">
          {(
            [
              { id: "all", label: "All" },
              { id: "image", label: "Images" },
              { id: "video", label: "Videos" },
            ] as const
          ).map((tab) => (
            <Link
              key={tab.id}
              href={filterHref(tab.id)}
              className={cn(
                "rounded-md px-3 py-1 font-medium transition-colors",
                mediaType === tab.id
                  ? "bg-brand-forest text-white shadow-2xs dark:bg-brand-gold dark:text-brand-forest"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {tab.label}
            </Link>
          ))}
        </div>

        <Button
          disabled={uploading}
          className="cursor-pointer"
          onClick={() => fileRef.current?.click()}
        >
          <Upload /> {uploading ? `Uploading ${progress}%` : "Upload media"}
        </Button>

        <input
          ref={fileRef}
          type="file"
          multiple
          accept={ALL_ACCEPT}
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.length) void upload(e.target.files)
            e.target.value = ""
          }}
        />
      </div>

      <ListToolbar placeholder="Search by file name or caption…" />

      {initial.items.length === 0 ? (
        <EmptyState
          icon={mediaType === "video" ? Film : ImageIcon}
          title={
            query
              ? "No media matches your search"
              : mediaType === "video"
                ? "No videos yet"
                : "No media uploaded yet"
          }
          description={
            query
              ? "Try a different filename or clear the search."
              : "Upload photos or MP4/WebM student story videos to Cloudinary."
          }
          action={
            !query && (
              <Button
                variant="outline"
                className="cursor-pointer"
                onClick={() => fileRef.current?.click()}
              >
                <Upload /> Upload your first file
              </Button>
            )
          }
        />
      ) : (
        <ul className="grid grid-cols-2 gap-3.5 p-4 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
          {initial.items.map((item) => {
            const isVideo = item.resourceType === "video"
            const poster = isVideo ? getCloudinaryVideoPoster(item.url) : null
            const duration = isVideo ? formatVideoDuration(item.duration) : null

            return (
              <li key={item.id} className="group relative">
                <button
                  type="button"
                  onClick={() => setActive(item)}
                  className="block w-full cursor-pointer text-left"
                >
                  <span className="relative block aspect-square overflow-hidden rounded-xl border border-border/80 bg-muted transition-colors group-hover:border-brand-forest-mid/50 dark:group-hover:border-brand-gold/50">
                    {isVideo ? (
                      <>
                        {poster ? (
                          <MediaImage
                            src={poster}
                            alt={item.alt || item.name}
                            fill
                            sizes="220px"
                            className="object-cover transition-transform duration-200 group-hover:scale-105"
                          />
                        ) : (
                          <span className="flex h-full w-full items-center justify-center bg-brand-forest text-brand-gold">
                            <Film className="size-8" />
                          </span>
                        )}
                        <span className="absolute inset-0 flex items-center justify-center bg-black/20">
                          <span className="flex size-10 items-center justify-center rounded-full bg-brand-forest/85 text-brand-gold shadow-md backdrop-blur-xs">
                            <Play className="ml-0.5 size-4 fill-current" />
                          </span>
                        </span>
                        <span className="absolute right-2 bottom-2 rounded bg-black/75 px-1.5 py-0.5 font-mono text-[10px] text-white">
                          {duration ?? "VIDEO"}
                        </span>
                      </>
                    ) : (
                      <MediaImage
                        src={item.url}
                        alt={item.alt}
                        fill
                        sizes="220px"
                        className="object-cover transition-transform duration-200 group-hover:scale-105"
                      />
                    )}
                  </span>
                  <span className="mt-1.5 block truncate text-xs font-medium text-foreground">
                    {item.name}
                  </span>
                  <span className="block text-[11px] text-muted-foreground">
                    {isVideo ? "Video · " : ""}
                    {item.width && item.height ? `${item.width}×${item.height} · ` : ""}
                    {kb(item.size)}
                  </span>
                </button>

                <button
                  type="button"
                  title="Copy link"
                  aria-label={`Copy link for ${item.name}`}
                  onClick={(e) => {
                    e.stopPropagation()
                    void navigator.clipboard.writeText(
                      new URL(item.url, location.origin).toString()
                    )
                    toast.success("Link copied")
                  }}
                  className="absolute top-2 right-2 flex size-7 cursor-pointer items-center justify-center rounded-md bg-black/65 text-white opacity-0 backdrop-blur-xs transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
                >
                  <Copy className="size-3.5" />
                </button>
              </li>
            )
          })}
        </ul>
      )}

      <Pagination
        basePath="/admin/media"
        params={{
          q: query || undefined,
          type: mediaType !== "all" ? mediaType : undefined,
        }}
        page={initial.page}
        totalPages={initial.totalPages}
        total={initial.total}
      />

      <Sheet open={!!active} onOpenChange={(o) => !o && setActive(null)}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-md">
          {active && (
            <MediaDetails
              key={active.id}
              item={active}
              onDone={() => setActive(null)}
            />
          )}
        </SheetContent>
      </Sheet>
    </Panel>
  )
}

function MediaDetails({ item, onDone }: { item: MediaItem; onDone: () => void }) {
  const router = useRouter()
  const [alt, setAlt] = useState(item.alt)
  const [pending, start] = useTransition()
  const [confirmDelete, setConfirmDelete] = useState(false)
  const isVideo = item.resourceType === "video"
  const duration = formatVideoDuration(item.duration)

  const handleDelete = () => {
    start(async () => {
      const res = await deleteMediaAction(item.id)
      if (!res.success) return void toast.error(res.error.message)
      toast.success(isVideo ? "Video deleted" : "Image deleted")
      onDone()
      router.refresh()
    })
  }

  return (
    <>
      <SheetHeader>
        <SheetTitle className="truncate pr-8">{item.name}</SheetTitle>
        <SheetDescription>
          Uploaded {formatDate(item.createdAt)}
          {item.uploadedByName && ` by ${item.uploadedByName}`}
        </SheetDescription>
      </SheetHeader>
      <div className="space-y-5 px-4 pb-6">
        <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-border bg-black/90">
          {isVideo ? (
            <video
              src={item.url}
              poster={getCloudinaryVideoPoster(item.url) ?? undefined}
              controls
              playsInline
              preload="metadata"
              className="h-full w-full object-contain"
            />
          ) : (
            <MediaImage
              src={item.url}
              alt={item.alt}
              fill
              sizes="400px"
              className="bg-muted object-contain"
            />
          )}
        </div>

        <dl className="grid grid-cols-2 gap-y-2 rounded-xl border border-border/80 bg-muted/25 p-3.5 text-xs">
          <dt className="text-muted-foreground">Kind</dt>
          <dd className="font-medium capitalize">{item.resourceType}</dd>
          <dt className="text-muted-foreground">Size</dt>
          <dd className="font-medium">{kb(item.size)}</dd>
          <dt className="text-muted-foreground">Dimensions</dt>
          <dd className="font-medium">
            {item.width && item.height ? `${item.width} × ${item.height}` : "—"}
          </dd>
          {isVideo && (
            <>
              <dt className="text-muted-foreground">Duration</dt>
              <dd className="font-medium">{duration ?? "—"}</dd>
            </>
          )}
          <dt className="text-muted-foreground">Type</dt>
          <dd className="font-mono text-[11px]">{item.mimeType}</dd>
        </dl>

        <div className="grid gap-2">
          <label htmlFor="media-alt" className="text-xs font-medium">
            {isVideo ? "Caption / title" : "Alt text"}
          </label>
          <Input
            id="media-alt"
            className="h-9"
            value={alt}
            onChange={(e) => setAlt(e.target.value)}
            placeholder={
              isVideo
                ? "Short title or description for this video"
                : "Describe the image for screen readers"
            }
          />
          <Button
            size="sm"
            variant="outline"
            className="cursor-pointer justify-self-start"
            disabled={pending || alt === item.alt}
            onClick={() =>
              start(async () => {
                const res = await updateMediaAltAction(item.id, alt)
                if (!res.success) return void toast.error(res.error.message)
                toast.success(isVideo ? "Caption saved" : "Alt text saved")
                router.refresh()
              })
            }
          >
            {isVideo ? "Save caption" : "Save alt text"}
          </Button>
        </div>

        <div className="flex flex-wrap gap-2 border-t border-border/80 pt-4">
          <Button
            variant="outline"
            size="sm"
            className="cursor-pointer"
            onClick={() => {
              void navigator.clipboard.writeText(
                new URL(item.url, location.origin).toString()
              )
              toast.success("Link copied")
            }}
          >
            <Copy /> Copy link
          </Button>
          <Button
            variant="destructive"
            size="sm"
            className="cursor-pointer"
            disabled={pending}
            onClick={() => setConfirmDelete(true)}
          >
            <Trash2 /> Delete
          </Button>
        </div>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title={`Delete this ${item.resourceType}?`}
        description="Pages or articles that reference this file will no longer display it."
        confirmLabel="Delete file"
        pending={pending}
        onConfirm={handleDelete}
      />
    </>
  )
}
