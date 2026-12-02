import Image from "next/image"
import type { ImageProps } from "next/image"
import { CldImage } from "next-cloudinary"

/** Uses Cloudinary transformations for Cloudinary image URLs and Next Image for other sources (including Cloudinary video posters). */
export function MediaImage(props: Omit<ImageProps, "quality" | "src"> & { src: string }) {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME
  const isCloudinaryVideoPoster =
    props.src.startsWith("https://res.cloudinary.com/") &&
    props.src.includes("/video/upload/")
  const isCloudinaryImageUrl =
    props.src.startsWith("https://res.cloudinary.com/") && !isCloudinaryVideoPoster

  if (isCloudinaryVideoPoster) return <Image {...props} unoptimized />
  if (!isCloudinaryImageUrl || !cloudName) return <Image {...props} />

  return <CldImage {...props} config={{ cloud: { cloudName } }} />
}
