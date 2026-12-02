import type { Metadata } from "next"

import { MediaLibrary } from "@/components/admin/media/media-library"
import { groupTabsForPath } from "@/components/admin/nav"
import { PageHeader, SectionTabs } from "@/components/admin/page-parts"
import { requireUserOrRedirect } from "@/lib/auth/session"
import { listMedia } from "@/services/media.service"

export const metadata: Metadata = { title: "Media library" }

export default async function MediaPage({ searchParams }: PageProps<"/admin/media">) {
  const user = await requireUserOrRedirect("media.manage")
  const sp = await searchParams
  const q = typeof sp.q === "string" ? sp.q : undefined
  const rawType = typeof sp.type === "string" ? sp.type : "all"
  const type = rawType === "image" || rawType === "video" ? rawType : "all"
  const page = Math.max(Number(sp.page) || 1, 1)
  const data = await listMedia({ q, type, page, limit: 30 })
  const tabs = groupTabsForPath("/admin/media", user.role)

  return (
    <>
      <PageHeader
        title="Media library"
        description="Upload and organise images and videos stored in Cloudinary for use across the site."
        badge={
          <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium tabular-nums text-muted-foreground">
            {data.total}
          </span>
        }
      />
      <SectionTabs items={tabs} activeHref="/admin/media" />
      <MediaLibrary initial={data} query={q ?? ""} mediaType={type} />
    </>
  )
}
