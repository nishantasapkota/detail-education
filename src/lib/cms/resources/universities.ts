import { z } from "zod"

import {
  countryToSlug,
  DOCUMENTATION_COUNTRY_LABELS,
  DOCUMENTATION_COUNTRY_ORDER,
} from "@/config/documentation"
import {
  imageUrl,
  optionalText,
  order,
  slug,
  stringList,
  toOptions,
} from "@/lib/cms/fields"
import { defineResource } from "@/lib/cms/types"
import { UNIVERSITY_TYPES } from "@/lib/validations/university"

export const UNIVERSITY_COUNTRY_VALUES = DOCUMENTATION_COUNTRY_ORDER.map(
  (id) => DOCUMENTATION_COUNTRY_LABELS[id]
) as [string, ...string[]]

export const UNIVERSITY_COUNTRY_OPTIONS = toOptions(UNIVERSITY_COUNTRY_VALUES)

/**
 * Universities directory items shown on /universities (separate from homepage Partners).
 * Stored in the "universities" collection.
 */
export const universities = defineResource({
  key: "universities",
  collection: "universities",
  singular: "University",
  plural: "Universities",
  description:
    "Universities and institutions listed on /universities with country filtering and search.",
  permission: "content.manage",
  schema: z.object({
    name: z.string().trim().min(2).max(140),
    slug: slug(),
    country: z.enum(UNIVERSITY_COUNTRY_VALUES),
    city: z.string().trim().max(80).default(""),
    type: z.enum(["", ...UNIVERSITY_TYPES]).default(""),
    ranking: z.string().trim().max(80).default(""),
    tuition: z.string().trim().max(80).default(""),
    intakes: z.string().trim().max(80).default(""),
    summary: z.string().trim().max(320).default(""),
    programs: stringList(6, 50).default([]),
    scholarshipAvailable: z.boolean().default(false),
    website: optionalText(300).pipe(z.url().nullable()),
    logo: imageUrl().default(null),
    coverImage: imageUrl().default(null),
    order: order().default(0),
    featured: z.boolean().default(false),
    published: z.boolean().default(true),
  }),
  sections: [
    {
      title: "University",
      fields: [
        {
          type: "text",
          name: "name",
          label: "University name",
          required: true,
          wide: true,
          placeholder: "e.g. University of Toronto",
        },
        { type: "slug", name: "slug", label: "Slug", from: "name", required: true },
        {
          type: "select",
          name: "country",
          label: "Country",
          options: UNIVERSITY_COUNTRY_OPTIONS,
          required: true,
        },
        {
          type: "text",
          name: "city",
          label: "City / region",
          placeholder: "e.g. Toronto, Ontario",
        },
        {
          type: "select",
          name: "type",
          label: "Institution type",
          options: toOptions(UNIVERSITY_TYPES),
        },
        {
          type: "url",
          name: "website",
          label: "Official website",
          placeholder: "https://",
          wide: true,
        },
        {
          type: "textarea",
          name: "summary",
          label: "Short overview",
          rows: 3,
          wide: true,
          placeholder: "Key strengths, campus life, or why Nepali students choose this university.",
        },
      ],
    },
    {
      title: "Admissions & programs",
      description: "Optional highlights shown on the university card in /universities.",
      fields: [
        {
          type: "text",
          name: "ranking",
          label: "Ranking / highlight",
          placeholder: "e.g. QS Top 50 · Group of Eight",
        },
        {
          type: "text",
          name: "tuition",
          label: "Indicative tuition",
          placeholder: "e.g. CAD 32,000–48,000 / year",
        },
        {
          type: "text",
          name: "intakes",
          label: "Main intakes",
          placeholder: "e.g. September / January / May",
          wide: true,
        },
        {
          type: "list",
          name: "programs",
          label: "Popular programs",
          max: 6,
          wide: true,
          placeholder: "e.g. Computer Science",
          help: "Add up to 6 popular fields or degrees offered here.",
        },
        {
          type: "boolean",
          name: "scholarshipAvailable",
          label: "Scholarships available",
        },
      ],
    },
    {
      title: "Media & display",
      fields: [
        { type: "image", name: "logo", label: "University logo", wide: true },
        { type: "image", name: "coverImage", label: "Campus photo (optional)", wide: true },
        { type: "number", name: "order", label: "Display order", min: 0 },
        { type: "boolean", name: "featured", label: "Featured university" },
        { type: "boolean", name: "published", label: "Published" },
      ],
    },
  ],
  columns: [
    { name: "logo", label: "", kind: "image" },
    { name: "name", label: "University", kind: "title" },
    { name: "country", label: "Country" },
    { name: "city", label: "City" },
    { name: "order", label: "#", kind: "number" },
    { name: "published", label: "Live", kind: "boolean" },
  ],
  titleField: "name",
  searchFields: ["name", "country", "city", "ranking", "summary", "programs"],
  filter: {
    name: "country",
    label: "Country",
    options: UNIVERSITY_COUNTRY_OPTIONS,
  },
  defaultSort: { featured: -1, order: 1, name: 1 },
  uniqueField: "slug",
  publicPath: (d) =>
    d.published
      ? `/universities?country=${encodeURIComponent(countryToSlug(String(d.country ?? "")))}`
      : null,
  cacheTags: ["universities"],
  defaults: {
    country: "Canada",
    city: "",
    type: "",
    ranking: "",
    tuition: "",
    intakes: "",
    summary: "",
    programs: [],
    scholarshipAvailable: false,
    website: null,
    logo: null,
    coverImage: null,
    order: 0,
    featured: false,
    published: true,
  },
})
