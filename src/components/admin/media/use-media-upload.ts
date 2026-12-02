"use client"

import { useState } from "react"
import { toast } from "sonner"

import { addMediaAction } from "@/app/admin/media/actions"
import { isVideoFile, UploadError, uploadMedia } from "@/lib/upload-client"
import type { MediaItem } from "@/services/media.service"

/** Reads image dimensions or video dimensions + duration in the browser. */
function readMetadata(
  file: File
): Promise<{ width?: number; height?: number; duration?: number }> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file)
    if (isVideoFile(file)) {
      const video = document.createElement("video")
      video.preload = "metadata"
      video.onloadedmetadata = () => {
        resolve({
          width: video.videoWidth || undefined,
          height: video.videoHeight || undefined,
          duration: Number.isFinite(video.duration) ? video.duration : undefined,
        })
        URL.revokeObjectURL(url)
      }
      video.onerror = () => {
        resolve({})
        URL.revokeObjectURL(url)
      }
      video.src = url
      return
    }

    const img = new Image()
    img.onload = () => {
      resolve({ width: img.naturalWidth, height: img.naturalHeight })
      URL.revokeObjectURL(url)
    }
    img.onerror = () => {
      resolve({})
      URL.revokeObjectURL(url)
    }
    img.src = url
  })
}

/** Uploads images or videos to Cloudinary and adds them to the media library. */
export function useMediaUpload(
  onUploaded?: (item: MediaItem) => void,
  kind: "image" | "video" | "any" = "any"
) {
  const [progress, setProgress] = useState<number | null>(null)

  async function upload(files: FileList | File[]) {
    const list = Array.from(files)
    for (const [index, file] of list.entries()) {
      try {
        setProgress(0)
        const [meta, stored] = await Promise.all([
          readMetadata(file),
          uploadMedia(file, {
            folder: isVideoFile(file) ? "videos" : "media",
            kind,
            onProgress: (p) =>
              setProgress(Math.round(((index + p / 100) / list.length) * 100)),
          }),
        ])
        const result = await addMediaAction({
          ...stored,
          width: stored.width ?? meta.width,
          height: stored.height ?? meta.height,
          duration: stored.duration ?? meta.duration,
          name: file.name,
          size: file.size,
          mimeType: file.type,
        })
        if (!result.success) throw new UploadError(result.error.message)
        onUploaded?.(result.data)
      } catch (error) {
        toast.error(
          `${file.name}: ${error instanceof UploadError ? error.message : "Upload failed"}`
        )
      }
    }
    setProgress(null)
  }

  return { upload, progress, uploading: progress !== null }
}
