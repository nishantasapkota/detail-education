import { z } from "zod"

import { imageUrl, optionalText } from "@/lib/cms/fields"
import { defineSingleton, type SingletonDef } from "@/lib/cms/types"

const text = (max: number) => z.string().trim().min(1, "Required").max(max)
const url = () =>
  optionalText(300).pipe(z.url("Enter a full link starting with https://").nullable())

export const home = defineSingleton({
  key: "home",
  title: "Home page",
  description:
    "Headlines and copy for every section of the home page. Lists (destinations, steps, courses…) have their own screens.",
  permission: "content.manage",
  publicPath: "/",
  cacheTags: ["page-home"],
  schema: z.object({
    heroEyebrow: z.string().trim().max(60).default(""),
    heroTitle: text(120),
    heroSubtitle: text(240),
    heroPrimaryCta: text(40),
    heroSecondaryCta: text(40),
    heroNote: text(100),
    mapCardTitle: text(60),
    mapCardText: text(80),
    stats: z
      .array(
        z.object({ value: text(6), line1: text(20), line2: z.string().trim().max(20) })
      )
      .max(4),
    destTitle: text(60),
    destTitleAccent: z.string().trim().max(30),
    destIntro: text(240),
    processTitleBefore: z.string().trim().max(60),
    processTitleHighlight: z.string().trim().max(40),
    processTitleAfter: z.string().trim().max(40),
    processIntro: text(240),
    trustPoints: z.array(z.string().trim().min(1).max(50)).max(6),
    aboutTitle: text(100),
    aboutPoints: z.array(z.object({ title: text(60), body: text(200) })).max(6),
    testprepTitle: text(100),
    testprepIntro: text(400),
    diagnosticTitle: text(100),
    diagnosticText: text(300),
    diagnosticCta: text(40),
    journalKicker: text(80),
    journalTitle: text(80),
    journalIntro: text(240),
    partnersKicker: text(60),
    partnersTitle: text(100),
    visasKicker: text(40),
    visasTitle: text(80),
    visasIntro: z.string().trim().max(240).default(""),
    storiesKicker: text(40),
    storiesTitle: text(80),
    consultTitle: text(80),
    consultIntro: text(240),
    visitTitle: text(80),
    visitText: text(160),
    seoTitle: text(70),
    seoDescription: text(160),
  }),
  sections: [
    {
      title: "Hero",
      fields: [
        {
          type: "text",
          name: "heroEyebrow",
          label: "Label above headline",
          wide: true,
          help: "Small gold caps line. Leave empty to hide.",
        },
        {
          type: "textarea",
          name: "heroTitle",
          label: "Headline",
          rows: 2,
          wide: true,
          help: "Wrap words in *asterisks* to set them in gold italic with an underline, e.g. handled in *detail.*",
        },
        {
          type: "textarea",
          name: "heroSubtitle",
          label: "Subheading",
          rows: 2,
          wide: true,
        },
        { type: "text", name: "heroPrimaryCta", label: "Main button" },
        { type: "text", name: "heroSecondaryCta", label: "Second button" },
        { type: "text", name: "heroNote", label: "Note under the buttons", wide: true },
        { type: "text", name: "mapCardTitle", label: "Map card title" },
        { type: "text", name: "mapCardText", label: "Map card text" },
      ],
    },
    {
      title: "Numbers bar",
      fields: [
        {
          type: "repeater",
          name: "stats",
          label: "Stats",
          itemLabel: "Stat",
          max: 4,
          wide: true,
          fields: [
            { name: "value", label: "Number", type: "text" },
            { name: "line1", label: "Label line 1", type: "text" },
            { name: "line2", label: "Label line 2", type: "text" },
          ],
        },
      ],
    },
    {
      title: "Destinations",
      fields: [
        { type: "text", name: "destTitle", label: "Heading" },
        { type: "text", name: "destTitleAccent", label: "Heading accent (italic)" },
        { type: "textarea", name: "destIntro", label: "Intro", rows: 2, wide: true },
      ],
    },
    {
      title: "Process",
      description: "The steps themselves are edited under Process steps.",
      fields: [
        { type: "text", name: "processTitleBefore", label: "Heading start" },
        { type: "text", name: "processTitleHighlight", label: "Circled words" },
        { type: "text", name: "processTitleAfter", label: "Heading end" },
        { type: "textarea", name: "processIntro", label: "Intro", rows: 2, wide: true },
        { type: "list", name: "trustPoints", label: "Trust points", max: 6, wide: true },
      ],
    },
    {
      title: "Personal attention",
      description: "The quote card shows the featured member from Team.",
      fields: [
        { type: "text", name: "aboutTitle", label: "Heading", wide: true },
        {
          type: "repeater",
          name: "aboutPoints",
          label: "Points",
          itemLabel: "Point",
          max: 6,
          wide: true,
          fields: [
            { name: "title", label: "Title", type: "text", wide: true },
            { name: "body", label: "Text", type: "textarea" },
          ],
        },
      ],
    },
    {
      title: "Test prep",
      description: "Courses are edited under Test prep.",
      fields: [
        { type: "text", name: "testprepTitle", label: "Heading", wide: true },
        { type: "textarea", name: "testprepIntro", label: "Intro", rows: 3, wide: true },
        {
          type: "text",
          name: "diagnosticTitle",
          label: "Diagnostic box title",
          wide: true,
        },
        {
          type: "textarea",
          name: "diagnosticText",
          label: "Diagnostic box text",
          rows: 2,
          wide: true,
        },
        { type: "text", name: "diagnosticCta", label: "Diagnostic button" },
      ],
    },
    {
      title: "Partners & visa wins",
      description: "Logos come from Partners; photos come from Visa success.",
      fields: [
        { type: "text", name: "partnersKicker", label: "Partners kicker" },
        { type: "text", name: "partnersTitle", label: "Partners heading" },
        { type: "text", name: "visasKicker", label: "Visa wins kicker" },
        { type: "text", name: "visasTitle", label: "Visa wins heading" },
        {
          type: "textarea",
          name: "visasIntro",
          label: "Visa wins intro",
          rows: 2,
          wide: true,
        },
      ],
    },
    {
      title: "Journal & stories",
      fields: [
        { type: "text", name: "journalKicker", label: "Journal kicker", wide: true },
        { type: "text", name: "journalTitle", label: "Journal heading" },
        {
          type: "textarea",
          name: "journalIntro",
          label: "Journal intro",
          rows: 2,
          wide: true,
        },
        { type: "text", name: "storiesKicker", label: "Stories kicker" },
        { type: "text", name: "storiesTitle", label: "Stories heading" },
      ],
    },
    {
      title: "Consultation",
      description: "Address and hours come from Business details.",
      fields: [
        { type: "text", name: "consultTitle", label: "Heading" },
        { type: "textarea", name: "consultIntro", label: "Intro", rows: 2, wide: true },
        { type: "text", name: "visitTitle", label: "Visit card heading" },
        { type: "text", name: "visitText", label: "Visit card text" },
      ],
    },
    {
      title: "Search engines",
      fields: [
        {
          type: "text",
          name: "seoTitle",
          label: "Page title",
          wide: true,
          help: "Up to 70 characters.",
        },
        {
          type: "textarea",
          name: "seoDescription",
          label: "Description",
          rows: 2,
          wide: true,
          help: "Up to 160 characters.",
        },
      ],
    },
  ],
})

export const business = defineSingleton({
  key: "business",
  title: "Business details",
  description:
    "Contact details, branch locations and social links used across the public site.",
  permission: "settings.manage",
  cacheTags: ["business"],
  schema: z.object({
    name: text(80),
    tagline: text(240),
    whatsappNumber: z
      .string()
      .trim()
      .transform((v) => v.replace(/[^\d]/g, ""))
      .pipe(
        z
          .string()
          .regex(/^\d{8,15}$/, "Digits only, with country code, e.g. 9779812345678")
      ),
    phone: z.string().trim().max(40).default(""),
    email: z.union([z.literal(""), z.email()]).default(""),
    address: text(200),
    hours: text(120),
    mapUrl: url(),
    branches: z
      .array(
        z.object({
          name: text(80),
          address: text(240),
          emails: z.string().trim().max(500).default(""),
          phones: z.string().trim().max(500).default(""),
          hours: text(120),
          mapUrl: url(),
        })
      )
      .max(12)
      .default([]),
    accreditations: z
      .array(z.object({ name: text(120), reference: text(80), image: imageUrl().default(null) }))
      .max(12)
      .default([]),
    facebook: url(),
    instagram: url(),
    youtube: url(),
    tiktok: url(),
    linkedin: url(),
  }),
  sections: [
    {
      title: "Business",
      fields: [
        { type: "text", name: "name", label: "Business name", wide: true },
        {
          type: "textarea",
          name: "tagline",
          label: "Footer tagline",
          rows: 2,
          wide: true,
        },
      ],
    },
    {
      title: "Contact",
      fields: [
        {
          type: "tel",
          name: "whatsappNumber",
          label: "WhatsApp number",
          help: "With country code, e.g. 9779812345678",
        },
        { type: "tel", name: "phone", label: "Office phone" },
        { type: "email", name: "email", label: "Email" },
        {
          type: "url",
          name: "mapUrl",
          label: "Google Maps link",
          placeholder: "https://maps.app.goo.gl/…",
        },
        { type: "textarea", name: "address", label: "Address", rows: 2, wide: true },
        { type: "text", name: "hours", label: "Opening hours", wide: true },
      ],
    },
    {
      title: "Branches",
      description:
        "These locations appear on the contact page. Add multiple emails or phone numbers on separate lines.",
      fields: [
        {
          type: "repeater",
          name: "branches",
          label: "Branches",
          itemLabel: "Branch",
          max: 12,
          wide: true,
          fields: [
            { name: "name", label: "Branch name", type: "text" },
            { name: "hours", label: "Opening hours", type: "text" },
            { name: "address", label: "Address", type: "textarea", wide: true },
            { name: "phones", label: "Phone numbers", type: "textarea" },
            { name: "emails", label: "Email addresses", type: "textarea" },
            { name: "mapUrl", label: "Google Maps link", type: "text", wide: true },
          ],
        },
      ],
    },
    {
      title: "Accreditations and registration",
      description:
        "Shown on the about page and footer. Leave empty to hide. Only list approvals you can prove.",
      fields: [
        {
          type: "repeater",
          name: "accreditations",
          label: "Accreditations",
          itemLabel: "Accreditation",
          max: 12,
          wide: true,
          fields: [
            { name: "name", label: "Name, e.g. Ministry of Education approval", type: "text" },
            { name: "reference", label: "Registration or certificate number", type: "text" },
            { name: "image", label: "Certificate image (optional)", type: "image", wide: true },
          ],
        },
      ],
    },
    {
      title: "Social links",
      description: "Leave empty to hide.",
      fields: [
        { type: "url", name: "facebook", label: "Facebook" },
        { type: "url", name: "instagram", label: "Instagram" },
        { type: "url", name: "youtube", label: "YouTube" },
        { type: "url", name: "tiktok", label: "TikTok" },
        { type: "url", name: "linkedin", label: "LinkedIn" },
      ],
    },
  ],
})

export const about = defineSingleton({
  key: "about",
  title: "About page",
  description:
    "The story, principles and visit details on /about. People come from Team.",
  permission: "content.manage",
  publicPath: "/about",
  cacheTags: ["page-about"],
  schema: z.object({
    heroBadge: z.string().trim().max(60).default(""),
    heroTitle: text(80),
    heroIntro: text(320),
    heroNote: z.string().trim().max(60).default(""),
    heroImage: imageUrl().default(null),
    ledgerCaption: text(80),
    ledger: z.array(z.string().trim().min(1).max(60)).max(48),
    storyTitle: text(80),
    storyBody: text(3000),
    ceoHeading: text(80),
    ceoGreeting: z.string().trim().max(80).default(""),
    ceoMessage: z.string().trim().max(3000).default(""),
    ceoSignoff: z.string().trim().max(60).default(""),
    ceoName: z.string().trim().max(60).default(""),
    ceoRole: z.string().trim().max(100).default(""),
    ceoPhoto: imageUrl().default(null),
    principlesTitle: text(80),
    principles: z.array(z.object({ title: text(60), body: text(220) })).max(6),
    teamTitle: text(80),
    teamIntro: z.string().trim().max(200).default(""),
    visitTitle: text(80),
    visitText: text(220),
    visitCta: text(40),
    seoTitle: text(70),
    seoDescription: text(160),
  }),
  sections: [
    {
      title: "Opening",
      fields: [
        {
          type: "text",
          name: "heroBadge",
          label: "Label above headline",
          wide: true,
          help: "Leave empty to hide.",
        },
        {
          type: "text",
          name: "heroTitle",
          label: "Headline",
          wide: true,
          help: "Wrap the second part in *asterisks* to put it on its own line in gold italic.",
        },
        { type: "textarea", name: "heroIntro", label: "Intro", rows: 3, wide: true },
        {
          type: "text",
          name: "heroNote",
          label: "Small card beside the photo",
          wide: true,
          help: "Leave empty to hide.",
        },
        {
          type: "image",
          name: "heroImage",
          label: "Hero photo",
          wide: true,
          help: "A cut-out photo on a transparent background (PNG), about 450 × 700 px or larger.",
        },
        { type: "text", name: "ledgerCaption", label: "Checklist caption", wide: true },
        {
          type: "list",
          name: "ledger",
          label: "Checklist of details",
          max: 48,
          wide: true,
          help: "Short, concrete things you handle for every student. They tick off one by one when the page opens.",
        },
      ],
    },
    {
      title: "Story",
      description: "The featured Team member's quote appears beside it.",
      fields: [
        { type: "text", name: "storyTitle", label: "Heading", wide: true },
        {
          type: "textarea",
          name: "storyBody",
          label: "Story",
          rows: 10,
          wide: true,
          help: "Leave a blank line between paragraphs.",
        },
      ],
    },
    {
      title: "Message from the CEO",
      description: "Leave the message empty to hide this section.",
      fields: [
        { type: "text", name: "ceoHeading", label: "Heading", wide: true },
        {
          type: "text",
          name: "ceoGreeting",
          label: "Greeting",
          wide: true,
          placeholder: "Dear students and parents,",
        },
        {
          type: "textarea",
          name: "ceoMessage",
          label: "Message",
          rows: 10,
          wide: true,
          help: "Leave a blank line between paragraphs.",
        },
        {
          type: "text",
          name: "ceoSignoff",
          label: "Sign-off",
          placeholder: "With warm regards,",
        },
        { type: "text", name: "ceoName", label: "Name" },
        { type: "text", name: "ceoRole", label: "Role", wide: true },
        {
          type: "image",
          name: "ceoPhoto",
          label: "Photo",
          wide: true,
          help: "A portrait, ideally 4:5 (e.g. 800 × 1000 px).",
        },
      ],
    },
    {
      title: "Principles",
      fields: [
        { type: "text", name: "principlesTitle", label: "Heading", wide: true },
        {
          type: "repeater",
          name: "principles",
          label: "Principles",
          itemLabel: "Principle",
          max: 6,
          wide: true,
          fields: [
            { name: "title", label: "Title", type: "text", wide: true },
            { name: "body", label: "Text", type: "textarea" },
          ],
        },
      ],
    },
    {
      title: "Team & visit",
      description:
        "People are edited under Team; address and hours under Business details.",
      fields: [
        { type: "text", name: "teamTitle", label: "Team heading" },
        { type: "text", name: "teamIntro", label: "Team intro", wide: true },
        { type: "text", name: "visitTitle", label: "Visit heading" },
        { type: "text", name: "visitCta", label: "Visit button" },
        { type: "textarea", name: "visitText", label: "Visit text", rows: 2, wide: true },
      ],
    },
    {
      title: "Search engines",
      fields: [
        { type: "text", name: "seoTitle", label: "Page title", wide: true },
        {
          type: "textarea",
          name: "seoDescription",
          label: "Description",
          rows: 2,
          wide: true,
        },
      ],
    },
  ],
})

const legal = (key: string, title: string, path: string) =>
  defineSingleton({
    key,
    title,
    description: `The ${title.toLowerCase()} page at ${path}.`,
    permission: "content.manage",
    publicPath: path,
    cacheTags: [`page-${key}`],
    schema: z.object({ title: text(80), body: z.string().trim().max(50_000) }),
    sections: [
      {
        title: "Page",
        fields: [
          { type: "text", name: "title", label: "Title", wide: true },
          { type: "richtext", name: "body", label: "Content", rows: 24, wide: true },
        ],
      },
    ],
  })

export const privacy = legal("privacy", "Privacy policy", "/privacy")
export const terms = legal("terms", "Terms & conditions", "/terms")

export const eligibilityQuiz = defineSingleton({
  key: "eligibility-quiz",
  title: "Eligibility quiz page",
  description:
    "Shareable Facebook marketing page at /eligibility-check with a configurable clickbait hook question, quiz copy and social share preview.",
  permission: "content.manage",
  publicPath: "/eligibility-check",
  cacheTags: ["page-eligibility-quiz"],
  schema: z.object({
    hookEnabled: z.boolean().default(true),
    hookBadge: z.string().trim().max(60).default(""),
    hookHeadline: text(140),
    hookSubheadline: text(240),
    hookQuestion: text(180),
    hookOptions: z
      .array(
        z.object({
          label: text(100),
          hint: z.string().trim().max(80).default(""),
          revealTitle: text(100),
          revealBody: text(280),
        })
      )
      .min(2, "Add at least 2 options")
      .max(4),
    hookCtaLabel: text(50),
    quizEyebrow: text(60),
    quizTitle: text(80),
    quizSubtitle: text(220),
    captureTitle: text(100),
    captureSubtitle: text(220),
    trustPoints: z.array(z.string().trim().min(1).max(60)).max(4),
    seoTitle: text(70),
    seoDescription: text(160),
    shareImage: imageUrl().default(null),
  }),
  sections: [
    {
      title: "Clickbait hook question",
      description:
        "Shown first on /eligibility-check to catch Facebook viewers' interest before the 6 eligibility questions.",
      fields: [
        {
          type: "boolean",
          name: "hookEnabled",
          label: "Show clickbait hook question first",
          help: "Turn off to start visitors directly on Question 1 of the 6-question eligibility quiz.",
          wide: true,
        },
        {
          type: "text",
          name: "hookBadge",
          label: "Badge above headline",
          wide: true,
          help: "Short gold label, e.g. 2027 Study Abroad Check · Free. Leave empty to hide.",
        },
        {
          type: "textarea",
          name: "hookHeadline",
          label: "Hook headline",
          rows: 2,
          wide: true,
          help: "Wrap words in *asterisks* to highlight them in gold italic, e.g. Think you need *25 Lakhs* to study abroad?",
        },
        {
          type: "textarea",
          name: "hookSubheadline",
          label: "Subheadline",
          rows: 2,
          wide: true,
        },
        {
          type: "text",
          name: "hookQuestion",
          label: "Clickbait quiz question",
          wide: true,
          help: "The teaser question viewers tap to reveal the answer and unlock the full quiz.",
        },
        {
          type: "repeater",
          name: "hookOptions",
          label: "Answer choices & instant reveals",
          itemLabel: "Option",
          max: 4,
          wide: true,
          fields: [
            { name: "label", label: "Choice label", type: "text", wide: true },
            { name: "hint", label: "Short sub-label (optional)", type: "text", wide: true },
            { name: "revealTitle", label: "Instant reveal headline", type: "text", wide: true },
            { name: "revealBody", label: "Instant reveal message", type: "textarea", wide: true },
          ],
        },
        {
          type: "text",
          name: "hookCtaLabel",
          label: "Button after reveal",
          help: "Label for the button that starts the 6-question eligibility quiz.",
        },
      ],
    },
    {
      title: "Quiz & lead capture copy",
      description: "Headlines shown during the 6 eligibility questions and WhatsApp capture step.",
      fields: [
        { type: "text", name: "quizEyebrow", label: "Quiz eyebrow" },
        { type: "text", name: "quizTitle", label: "Quiz heading" },
        { type: "textarea", name: "quizSubtitle", label: "Quiz intro", rows: 2, wide: true },
        { type: "text", name: "captureTitle", label: "Lead capture heading", wide: true },
        {
          type: "textarea",
          name: "captureSubtitle",
          label: "Lead capture intro",
          rows: 2,
          wide: true,
        },
        {
          type: "list",
          name: "trustPoints",
          label: "Trust points",
          max: 4,
          wide: true,
          help: "Short reassuring facts shown alongside the quiz.",
        },
      ],
    },
    {
      title: "Facebook & social share preview",
      description:
        "Controls how /eligibility-check appears when shared on Facebook, WhatsApp or Messenger.",
      fields: [
        {
          type: "text",
          name: "seoTitle",
          label: "Share & page title",
          wide: true,
          help: "Up to 70 characters. This appears as the bold link headline on Facebook.",
        },
        {
          type: "textarea",
          name: "seoDescription",
          label: "Share description",
          rows: 2,
          wide: true,
          help: "Up to 160 characters.",
        },
        {
          type: "image",
          name: "shareImage",
          label: "Facebook share image",
          wide: true,
          help: "Recommended 1200 × 630 px landscape image for Facebook link previews.",
        },
      ],
    },
  ],
})

export const chatHelp = defineSingleton({
  key: "chat-help",
  title: "Chat questions",
  description:
    "Ready-made questions and answers behind the chat button on every public page. Remove them all to make the button open WhatsApp directly.",
  permission: "content.manage",
  publicPath: "/",
  cacheTags: ["page-chat-help"],
  schema: z.object({
    greeting: text(160),
    faqs: z
      .array(
        z.object({
          question: text(100),
          answer: text(500),
          link: z
            .string()
            .trim()
            .max(200)
            .regex(/^$|^\/(?!\/)|^https:\/\//, "Start with / or https://")
            .default(""),
        })
      )
      .max(10)
      .default([]),
  }),
  sections: [
    {
      title: "Chat button",
      fields: [
        { type: "text", name: "greeting", label: "Greeting", wide: true },
        {
          type: "repeater",
          name: "faqs",
          label: "Questions",
          itemLabel: "Question",
          max: 10,
          wide: true,
          fields: [
            { name: "question", label: "Question", type: "text", wide: true },
            { name: "answer", label: "Answer", type: "textarea", wide: true },
            { name: "link", label: "Page to link to (optional), e.g. /contact", type: "text", wide: true },
          ],
        },
      ],
    },
  ],
})

export const siteSettings = defineSingleton({
  key: "site-settings",
  title: "Site settings",
  description:
    "Control site-wide features, including enabling, disabling, and editing the homepage event popup.",
  permission: "settings.manage",
  publicPath: "/",
  cacheTags: ["site-settings"],
  schema: z.object({
    eventPopupEnabled: z.boolean().default(true),
    eventPopupDelaySeconds: z.coerce.number().int().min(0).max(30).default(1),
    eventPopupBadge: z.string().trim().max(50).default("Upcoming Event"),
    eventPopupHeadline: z.string().trim().max(120).default(""),
    eventPopupDescription: z.string().trim().max(280).default(""),
    eventPopupDateLabel: z.string().trim().max(100).default(""),
    eventPopupImage: imageUrl().default(null),
    eventPopupCtaLabel: z.string().trim().max(40).default("View event details"),
    eventPopupCtaHref: z
      .string()
      .trim()
      .max(200)
      .regex(/^$|^\/(?!\/)|^https:\/\//, "Start with / or https://")
      .default(""),
  }),
  sections: [
    {
      title: "Homepage event popup",
      description:
        "Shown to visitors on the home page (/). Automatically displays your featured or next upcoming published event, or use the fields below to customize or override the popup.",
      fields: [
        {
          type: "boolean",
          name: "eventPopupEnabled",
          label: "Enable homepage event popup",
          help: "Turn on to show the event popup on the home page. Turn off to disable it completely.",
          wide: true,
        },
        {
          type: "text",
          name: "eventPopupBadge",
          label: "Badge label",
          placeholder: "Upcoming Event",
          help: "Short gold label shown above the headline. Leave empty to use the event type.",
        },
        {
          type: "number",
          name: "eventPopupDelaySeconds",
          label: "Delay before showing (seconds)",
          min: 0,
          max: 30,
          help: "Wait a moment after the homepage loads before opening (0–30 seconds).",
        },
        {
          type: "text",
          name: "eventPopupHeadline",
          label: "Event headline",
          placeholder: "e.g. Study Abroad Info Session & Open Day",
          wide: true,
          help: "Main title shown in the popup. Leave empty to automatically pull from your next upcoming published event.",
        },
        {
          type: "textarea",
          name: "eventPopupDescription",
          label: "Event description",
          rows: 3,
          placeholder: "Short summary of what students and parents will learn",
          wide: true,
          help: "Leave empty to automatically pull from your next upcoming published event.",
        },
        {
          type: "text",
          name: "eventPopupDateLabel",
          label: "Date, time & venue",
          placeholder: "e.g. Saturday, 11:00 AM – 4:00 PM · Putalisadak, Kathmandu",
          wide: true,
          help: "Leave empty to automatically use the upcoming published event's date and location.",
        },
        {
          type: "text",
          name: "eventPopupCtaLabel",
          label: "Button label",
          placeholder: "Reserve a free seat",
          help: "Text on the primary button inside the popup.",
        },
        {
          type: "text",
          name: "eventPopupCtaHref",
          label: "Button link",
          placeholder: "/online-consultation or /event",
          help: "Page path (/…) or full URL (https://…). Leave empty to link to the upcoming event page.",
        },
        {
          type: "image",
          name: "eventPopupImage",
          label: "Event poster or banner image (optional)",
          wide: true,
          help: "Upload or pick a flyer/poster from the media library. Leave empty to use the event's cover image or a styled header.",
        },
      ],
    },
  ],
})

/** Editable pages shown under Admin → Pages. Business details and Site settings have their own menu items. */
export const PAGES = { home, about, eligibilityQuiz, chatHelp, privacy, terms } satisfies Record<
  string,
  SingletonDef
>
export const SINGLETONS = { ...PAGES, business, siteSettings } satisfies Record<
  string,
  SingletonDef
>

export function getSingleton(key: string): SingletonDef | null {
  return (
    Object.values(SINGLETONS).find((def) => def.key === key) ??
    (SINGLETONS as Record<string, SingletonDef>)[key] ??
    null
  )
}
