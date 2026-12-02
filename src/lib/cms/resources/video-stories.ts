import { z } from "zod"

import { imageUrl, optionalText, order, videoUrl } from "@/lib/cms/fields"
import { DESTINATION_COUNTRY_OPTIONS } from "@/lib/cms/resources/destinations"
import { defineResource } from "@/lib/cms/types"

/**
 * Student success story videos uploaded to Cloudinary via the Media Library
 * and showcased on /success-stories.
 */
export const videoStories = defineResource({
  key: "video-stories",
  collection: "video_stories",
  singular: "Video story",
  plural: "Video stories",
  description:
    "Student success story videos stored in Cloudinary and featured on the Success Stories page.",
  permission: "content.manage",
  schema: z.object({
    title: z.string().trim().min(2).max(100),
    studentName: z.string().trim().min(2).max(60),
    country: z.string().trim().max(40).default(""),
    university: optionalText(120),
    intake: optionalText(40),
    summary: optionalText(240),
    video: videoUrl().refine((v) => !!v, "Pick or upload a video"),
    thumbnail: imageUrl().default(null),
    featured: z.boolean().default(false),
    order: order().default(0),
    published: z.boolean().default(true),
  }),
  sections: [
    {
      title: "Student story",
      fields: [
        {
          type: "text",
          name: "title",
          label: "Video title",
          required: true,
          wide: true,
          placeholder: "e.g. From Kathmandu to Monash University",
        },
        {
          type: "text",
          name: "studentName",
          label: "Student name",
          required: true,
          placeholder: "e.g. Anisha S.",
        },
        {
          type: "select",
          name: "country",
          label: "Destination country",
          options: DESTINATION_COUNTRY_OPTIONS,
        },
        { type: "text", name: "university", label: "University (optional)" },
        {
          type: "text",
          name: "intake",
          label: "Intake (optional)",
          placeholder: "e.g. Feb 2026",
        },
        {
          type: "textarea",
          name: "summary",
          label: "Short highlight (optional)",
          rows: 2,
          wide: true,
          help: "One or two sentences shown beneath the video card.",
        },
      ],
    },
    {
      title: "Cloudinary media",
      fields: [
        {
          type: "video",
          name: "video",
          label: "Story video",
          wide: true,
          required: true,
          help: "Uploads directly to Cloudinary (MP4, WebM or MOV up to 100 MB).",
        },
        {
          type: "image",
          name: "thumbnail",
          label: "Custom poster thumbnail (optional)",
          wide: true,
          help: "Leave empty to automatically use a frame from the Cloudinary video.",
        },
      ],
    },
    {
      title: "Display",
      fields: [
        { type: "boolean", name: "featured", label: "Feature first" },
        { type: "boolean", name: "published", label: "Published" },
        { type: "number", name: "order", label: "Order", min: 0 },
      ],
    },
  ],
  columns: [
    { name: "thumbnail", label: "", kind: "image" },
    { name: "title", label: "Title", kind: "title" },
    { name: "studentName", label: "Student" },
    { name: "country", label: "Country" },
    { name: "published", label: "Live", kind: "boolean" },
  ],
  titleField: "title",
  searchFields: ["title", "studentName", "country", "university"],
  filter: {
    name: "country",
    label: "Country",
    options: DESTINATION_COUNTRY_OPTIONS,
  },
  defaultSort: { featured: -1, order: 1, createdAt: -1 },
  publicPath: () => "/success-stories#videos",
  cacheTags: ["video-stories"],
  defaults: {
    country: "",
    university: null,
    intake: null,
    summary: null,
    video: null,
    thumbnail: null,
    featured: false,
    order: 0,
    published: true,
  },
})
