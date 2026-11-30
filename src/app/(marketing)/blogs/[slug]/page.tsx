import { redirect } from "next/navigation"

export default async function BlogAlias({ params }: PageProps<"/blogs/[slug]">) {
  const { slug } = await params
  redirect(`/journal/${slug}`)
}
