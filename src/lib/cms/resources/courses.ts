import { z } from "zod"

import { COURSE_FIELDS } from "@/data/seed-courses"
import { imageUrl, optionalText, order, slug, toOptions } from "@/lib/cms/fields"
import { defineResource } from "@/lib/cms/types"

/**
 * Study abroad academic courses (Data Science, Nursing, MBA, etc.) shown on
 * /courses and /courses/[slug]. Stored in "study_courses" separately from
 * test prep cohorts.
 */
export const courses = defineResource({
  key: "courses",
  collection: "study_courses",
  singular: "Course",
  plural: "Courses",
  description:
    "Popular study abroad degree courses (e.g. Data Science, Nursing, MBA) listed on /courses with rich detail pages.",
  permission: "content.manage",
  schema: z.object({
    title: z.string().trim().min(2).max(100),
    slug: slug(),
    field: z.enum(COURSE_FIELDS),
    level: z.string().trim().max(60).default("Bachelor's & Master's"),
    duration: z.string().trim().max(40).default("2–4 years"),
    destinations: z.array(z.string().trim().min(1).max(40)).max(6).default([]),
    summary: z.string().trim().min(20).max(320),
    highlights: z.array(z.string().trim().min(1).max(100)).max(6).default([]),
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
      title: "Course",
      fields: [
        {
          type: "text",
          name: "title",
          label: "Course title",
          required: true,
          wide: true,
          placeholder: "e.g. Data Science & Analytics",
        },
        { type: "slug", name: "slug", label: "Slug", from: "title", required: true },
        {
          type: "select",
          name: "field",
          label: "Field of study",
          options: toOptions(COURSE_FIELDS),
          required: true,
        },
        {
          type: "text",
          name: "level",
          label: "Degree level",
          placeholder: "e.g. Bachelor's & Master's",
        },
        {
          type: "text",
          name: "duration",
          label: "Typical duration",
          placeholder: "e.g. 2–4 years",
        },
        {
          type: "list",
          name: "destinations",
          label: "Popular destinations",
          max: 6,
          wide: true,
          placeholder: "e.g. Australia, USA, UK, Canada",
          help: "Countries where this degree is popular with Nepali students.",
        },
        {
          type: "textarea",
          name: "summary",
          label: "Summary",
          rows: 3,
          wide: true,
          required: true,
          help: "Shown on the course card in /courses and as the detail intro.",
        },
        {
          type: "list",
          name: "highlights",
          label: "Key highlights",
          max: 6,
          wide: true,
          placeholder: "e.g. Clinical hospital placements included",
          help: "Short bullet points shown on the card and detail sidebar.",
        },
        {
          type: "richtext",
          name: "body",
          label: "Course details",
          rows: 18,
          wide: true,
          help: "Full curriculum overview, entry requirements, and career outcomes.",
        },
      ],
    },
    {
      title: "Display & media",
      fields: [
        { type: "image", name: "coverImage", label: "Cover image", wide: true },
        { type: "number", name: "order", label: "Order", min: 0 },
        { type: "boolean", name: "featured", label: "Featured course" },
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
    { name: "title", label: "Course", kind: "title" },
    { name: "field", label: "Field", kind: "badge" },
    { name: "level", label: "Level" },
    { name: "published", label: "Live", kind: "boolean" },
  ],
  titleField: "title",
  searchFields: ["title", "field", "level", "summary"],
  filter: {
    name: "field",
    label: "Field",
    options: toOptions(COURSE_FIELDS),
  },
  defaultSort: { order: 1 },
  uniqueField: "slug",
  publicPath: (d) => (d.published ? `/courses/${d.slug}` : null),
  cacheTags: ["study-courses"],
  defaults: {
    field: "Technology & Data",
    level: "Bachelor's & Master's",
    duration: "2–4 years",
    destinations: [],
    highlights: [],
    body: "",
    coverImage: null,
    order: 0,
    featured: false,
    published: true,
  },
})
