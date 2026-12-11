/** Blog posts live under /journal, long-lasting reference guides under /guides. */
export const ARTICLE_TYPES = ["blog", "guide"] as const
export type ArticleType = (typeof ARTICLE_TYPES)[number]

export const ARTICLE_BASE_PATH: Record<ArticleType, string> = {
  blog: "/journal",
  guide: "/guides",
}

/** Entries saved before types existed have none and count as blog posts. */
export function articleHref(article: { slug: string; type?: unknown }) {
  const type: ArticleType = article.type === "guide" ? "guide" : "blog"
  return `${ARTICLE_BASE_PATH[type]}/${article.slug}`
}
