import type { Metadata } from "next"
import { Suspense } from "react"

import { ArticleView, articleMetadata } from "@/components/journal/article-view"

export async function generateMetadata({
  params,
}: PageProps<"/guides/[slug]">): Promise<Metadata> {
  return articleMetadata((await params).slug)
}

export default function GuidePage({ params }: PageProps<"/guides/[slug]">) {
  return (
    <Suspense fallback={<div className="min-h-[60vh] bg-brand-cream/60" />}>
      <ArticleView params={params} type="guide" />
    </Suspense>
  )
}
