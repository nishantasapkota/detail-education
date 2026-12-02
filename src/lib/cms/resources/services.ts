import { z } from "zod"

import { SERVICE_CATEGORIES } from "@/data/seed-services"
import { imageUrl, optionalText, order, slug, toOptions } from "@/lib/cms/fields"
import { defineResource } from "@/lib/cms/types"

/**
 * Dedicated consultancy services shown on /services and /services/[slug].
 * Stored in "offering_services" so the home page's 5 process steps stay separate.
 */
export const services = defineResource({
  key: "services",
  collection: "offering_services",
  singular: "Service",
  plural: "Services",
  description:
    "Full study abroad services listed on /services, each with its own rich detail page.",
  permission: "content.manage",
  schema: z.object({
    title: z.string().trim().min(2).max(100),
    slug: slug(),
    category: z.enum(SERVICE_CATEGORIES),
    tagline: z.string().trim().max(120).default(""),
    summary: z.string().trim().min(20).max(320),
    highlights: z.array(z.string().trim().min(1).max(90)).max(6).default([]),
    body: z.string().trim().max(50_000).default(""),
    coverImage: imageUrl().default(null),
    order: order().default(0),
    featured: z.boolean().default(false),
    published: z.boolean().default(true),
    seoTitle: optionalText(70),
    seoDescription: optionalText(160),
  }),
  sections: [
    {
      title: "Service",
      fields: [
        { type: "text", name: "title", label: "Title", required: true, wide: true },
        { type: "slug", name: "slug", label: "Slug", from: "title", required: true },
        {
          type: "select",
          name: "category",
          label: "Category",
          options: toOptions(SERVICE_CATEGORIES),
          required: true,
        },
        {
          type: "text",
          name: "tagline",
          label: "Tagline",
          wide: true,
          help: "Short subtitle shown on the service detail header.",
        },
        {
          type: "textarea",
          name: "summary",
          label: "Summary",
          rows: 3,
          wide: true,
          required: true,
          help: "Shown on the service card in /services and as the intro paragraph.",
        },
        {
          type: "list",
          name: "highlights",
          label: "Key inclusions",
          max: 6,
          wide: true,
          placeholder: "e.g. Personalized Career Assessment",
          help: "Short bullet points shown on the service card and detail sidebar.",
        },
        {
          type: "richtext",
          name: "body",
          label: "Service details",
          rows: 18,
          wide: true,
          help: "Full content for the service detail page (supports headings, lists, links and images).",
        },
      ],
    },
    {
      title: "Display & media",
      fields: [
        { type: "image", name: "coverImage", label: "Cover image", wide: true },
        { type: "number", name: "order", label: "Order", min: 0 },
        { type: "boolean", name: "featured", label: "Featured service" },
        { type: "boolean", name: "published", label: "Published" },
      ],
    },
    {
      title: "Search engines",
      description: "Leave empty to use the title and summary.",
      fields: [
        { type: "text", name: "seoTitle", label: "SEO title", wide: true },
        {
          type: "textarea",
          name: "seoDescription",
          label: "SEO description",
          rows: 2,
          wide: true,
        },
      ],
    },
  ],
  columns: [
    { name: "order", label: "#", kind: "number" },
    { name: "coverImage", label: "", kind: "image" },
    { name: "title", label: "Service", kind: "title" },
    { name: "category", label: "Category", kind: "badge" },
    { name: "published", label: "Live", kind: "boolean" },
  ],
  titleField: "title",
  searchFields: ["title", "tagline", "summary"],
  filter: {
    name: "category",
    label: "Category",
    options: toOptions(SERVICE_CATEGORIES),
  },
  defaultSort: { order: 1 },
  uniqueField: "slug",
  publicPath: (d) => (d.published ? `/services/${d.slug}` : null),
  cacheTags: ["offering-services"],
  defaults: {
    category: "Planning & Advisory",
    tagline: "",
    highlights: [],
    body: "",
    coverImage: null,
    order: 0,
    featured: false,
    published: true,
  },
})
