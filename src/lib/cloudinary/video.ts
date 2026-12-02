/**
 * Client-safe helpers for Cloudinary video URLs (posters, formatting).
 */

/**
 * Derives an auto-optimized JPEG poster image URL from a Cloudinary video URL.
 * Returns null for non-Cloudinary URLs.
 */
export function getCloudinaryVideoPoster(videoUrl: string): string | null {
  if (!videoUrl.startsWith("https://res.cloudinary.com/")) return null
  if (!videoUrl.includes("/video/upload/")) return null
  const withoutExt = videoUrl.replace(/\.[a-z0-9]{2,5}(?:[?#].*)?$/i, "")
  return (
    withoutExt.replace("/video/upload/", "/video/upload/so_0,f_auto,q_auto/") + ".jpg"
  )
}

/** Formats duration in seconds as m:ss (e.g. 95 -> "1:35"). */
export function formatVideoDuration(seconds: number | null | undefined): string | null {
  if (
    seconds === null ||
    seconds === undefined ||
    !Number.isFinite(seconds) ||
    seconds <= 0
  ) {
    return null
  }
  const total = Math.round(seconds)
  const mins = Math.floor(total / 60)
  const secs = total % 60
  return `${mins}:${String(secs).padStart(2, "0")}`
}
