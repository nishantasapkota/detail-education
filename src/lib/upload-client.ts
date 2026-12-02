import { UPLOAD } from "@/config/site"
import type {
  MediaResourceType,
  UploadedMedia,
  UploadTarget,
} from "@/lib/validations/upload"
import type { ApiResponse } from "@/types/api"

export class UploadError extends Error {}

const mb = (bytes: number) => Math.round(bytes / 1024 / 1024)

export function isVideoFile(file: File): boolean {
  return (UPLOAD.acceptedVideoTypes as readonly string[]).includes(file.type)
}

export function isImageFile(file: File): boolean {
  return (UPLOAD.acceptedTypes as readonly string[]).includes(file.type)
}

export function validateFile(
  file: File,
  maxBytes: number = UPLOAD.maxBytes
): string | null {
  if (!isImageFile(file)) {
    return "Unsupported file type. Use JPG, PNG, WebP, AVIF or GIF."
  }
  if (file.size > maxBytes) return `File is too large. Max ${mb(maxBytes)} MB.`
  return null
}

export function validateMediaFile(
  file: File,
  kind: "image" | "video" | "any" = "any"
): { error: string | null; resourceType: MediaResourceType } {
  if (isVideoFile(file)) {
    if (kind === "image") {
      return {
        error: "Unsupported file type. Use JPG, PNG, WebP, AVIF or GIF.",
        resourceType: "video",
      }
    }
    if (file.size > UPLOAD.maxVideoBytes) {
      return {
        error: `Video is too large. Max ${mb(UPLOAD.maxVideoBytes)} MB.`,
        resourceType: "video",
      }
    }
    return { error: null, resourceType: "video" }
  }

  if (isImageFile(file)) {
    if (kind === "video") {
      return {
        error: "Unsupported file type. Use MP4, WebM or MOV video.",
        resourceType: "image",
      }
    }
    if (file.size > UPLOAD.maxBytes) {
      return {
        error: `Image is too large. Max ${mb(UPLOAD.maxBytes)} MB.`,
        resourceType: "image",
      }
    }
    return { error: null, resourceType: "image" }
  }

  const hint =
    kind === "video"
      ? "Use MP4, WebM or MOV video."
      : kind === "image"
        ? "Use JPG, PNG, WebP, AVIF or GIF."
        : "Use JPG, PNG, WebP, AVIF, GIF, MP4, WebM or MOV."
  return { error: `Unsupported file type. ${hint}`, resourceType: "image" }
}

async function getUploadTarget(folder?: string): Promise<UploadTarget> {
  const res = await fetch("/api/upload/sign", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ folder }),
  })
  const json = (await res.json()) as ApiResponse<UploadTarget>
  if (!json.success) throw new UploadError(json.error.message)
  return json.data
}

/** POSTs a form with XHR (not fetch) so we get upload progress. */
function postWithProgress<T>(
  url: string,
  form: FormData,
  parse: (status: number, body: unknown) => T,
  options: { onProgress?: (percent: number) => void; signal?: AbortSignal }
): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open("POST", url)
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) options.onProgress?.(Math.round((e.loaded / e.total) * 100))
    }
    xhr.onload = () => {
      try {
        resolve(parse(xhr.status, JSON.parse(xhr.responseText)))
      } catch (error) {
        reject(
          error instanceof UploadError
            ? error
            : new UploadError("Unexpected response from the server")
        )
      }
    }
    xhr.onerror = () => reject(new UploadError("Network error during upload"))
    xhr.onabort = () => reject(new UploadError("Upload cancelled"))
    options.signal?.addEventListener("abort", () => xhr.abort())
    xhr.send(form)
  })
}

type CloudinaryUploadResponse = {
  public_id: string
  secure_url: string
  width?: number
  height?: number
  duration?: number
  resource_type?: string
  error?: { message: string }
}

/** Uploads an image or video straight to Cloudinary with a short-lived server signature. */
export async function uploadMedia(
  file: File,
  options: {
    folder?: string
    kind?: "image" | "video" | "any"
    onProgress?: (percent: number) => void
    signal?: AbortSignal
  } = {}
): Promise<UploadedMedia> {
  const { error, resourceType } = validateMediaFile(file, options.kind ?? "any")
  if (error) throw new UploadError(error)

  const target = await getUploadTarget(options.folder)
  const form = new FormData()
  form.append("file", file)
  form.append("api_key", target.apiKey)
  form.append("timestamp", String(target.timestamp))
  form.append("signature", target.signature)
  form.append("folder", target.folder)

  const endpoint = `https://api.cloudinary.com/v1_1/${target.cloudName}/${resourceType}/upload`
  const result = await postWithProgress(
    endpoint,
    form,
    (status, body) => {
      const json = body as CloudinaryUploadResponse
      if (status < 200 || status >= 300) {
        throw new UploadError(json.error?.message ?? "Upload failed")
      }
      return json
    },
    options
  )

  return {
    publicId: result.public_id,
    url: result.secure_url,
    resourceType,
    width: result.width,
    height: result.height,
    duration: typeof result.duration === "number" ? result.duration : undefined,
  }
}

/** Backwards-compatible wrapper for image-only uploads. */
export async function uploadImage(
  file: File,
  options: {
    folder?: string
    onProgress?: (percent: number) => void
    signal?: AbortSignal
  } = {}
): Promise<UploadedMedia> {
  return uploadMedia(file, { ...options, kind: "image" })
}
