/**
 * Fills an empty database with the site's starter content. Safe to re-run:
 * it only inserts what is missing and never overwrites edits made in the admin.
 *
 *   pnpm db:seed               add anything missing
 *   pnpm db:seed --articles    also reset the sample journal articles to their seed text
 *   pnpm db:seed --drafts        only add the unpublished drafts in src/data/draft-content.ts
 *   pnpm db:seed --quiz          only add the starter quiz countries
 *   pnpm db:seed --universities  only add the starter universities
 */
import mongoose from "mongoose"

import { DEFAULT_DESTINATIONS } from "../src/data/destinations.ts"
import {
  DRAFT_ARTICLES,
  DRAFT_DESTINATIONS,
  DRAFT_TEST_PREP,
} from "../src/data/draft-content.ts"
import { DEFAULT_QUIZ_COUNTRIES } from "../src/data/quiz-countries.ts"
import { DOCUMENTATION_COUNTRY_ORDER } from "../src/config/documentation.ts"
import { DOCUMENTATION_TIMELINES } from "../src/data/documentation-timelines.ts"
import { SEED_STUDY_COURSES } from "../src/data/seed-courses.ts"
import { SEED_OFFERING_SERVICES } from "../src/data/seed-services.ts"
import { SEED_UNIVERSITIES } from "../src/data/seed-universities.ts"
import {
  ABOUT_DEFAULTS,
  BUSINESS_DEFAULTS,
  ELIGIBILITY_QUIZ_DEFAULTS,
  HOME_DEFAULTS,
  PRIVACY_DEFAULTS,
  SEED_ARTICLES,
  SEED_COURSES,
  SEED_SERVICES,
  SEED_PARTNERS,
  SEED_TEAM,
  SEED_TESTIMONIALS,
  SEED_VISA_SUCCESSES,
  SITE_SETTINGS_DEFAULTS,
  TERMS_DEFAULTS,
} from "../src/data/site-content.ts"

const uri = process.env.MONGODB_URI
const dbName = process.env.MONGODB_DB_NAME
if (!uri || !dbName) {
  console.error("Set MONGODB_URI and MONGODB_DB_NAME (see .env.example).")
  process.exit(1)
}

await mongoose.connect(uri, { dbName, serverSelectionTimeoutMS: 5000 })
const db = mongoose.connection
const now = new Date()

const overwriteArticles = process.argv.includes("--articles")

async function seed(
  collection: string,
  key: string,
  rows: Record<string, unknown>[],
  extra: Record<string, unknown> = {},
  overwrite = false
) {
  const col = db.collection(collection)
  await col.createIndex({ [key]: 1 }, { unique: true })
  let added = 0
  let updated = 0
  for (const row of rows) {
    const doc = { ...extra, ...row }
    const res = await col.updateOne(
      { [key]: row[key] },
      overwrite
        ? {
            $set: { ...doc, updatedAt: now, updatedBy: "seed" },
            $setOnInsert: { createdAt: now, createdBy: "seed" },
          }
        : {
            $setOnInsert: {
              ...doc,
              createdAt: now,
              updatedAt: now,
              createdBy: "seed",
              updatedBy: "seed",
            },
          },
      { upsert: true }
    )
    added += res.upsertedCount
    updated += overwrite ? res.modifiedCount : 0
  }
  console.log(
    `${collection.padEnd(14)} ${added} added, ${updated} reset, ${rows.length - added - updated} untouched`
  )
}

if (process.argv.includes("--quiz")) {
  await seed("quiz_countries", "name", DEFAULT_QUIZ_COUNTRIES)
  await mongoose.disconnect()
  console.log("Quiz countries added. Edit them in Admin → Quiz countries.")
  process.exit(0)
}

if (process.argv.includes("--universities")) {
  await seed("universities", "slug", SEED_UNIVERSITIES)
  await mongoose.disconnect()
  console.log("Universities added. Edit them in Admin → Universities.")
  process.exit(0)
}

if (process.argv.includes("--drafts")) {
  await seed("destinations", "slug", DRAFT_DESTINATIONS)
  await seed("courses", "slug", DRAFT_TEST_PREP)
  await seed(
    "articles",
    "slug",
    DRAFT_ARTICLES.map((article) => ({ ...article, publishedAt: now }))
  )
  await mongoose.disconnect()
  console.log("Drafts added unpublished. Review them in the admin.")
  process.exit(0)
}

await seed(
  "destinations",
  "slug",
  DEFAULT_DESTINATIONS.map((d) => ({
    featured: false,
    meta: null,
    image: null,
    imageAlt: "",
    order: 0,
    published: true,
    ...d,
  }))
)
let intakeListsAdded = 0
for (const destination of DEFAULT_DESTINATIONS) {
  const result = await db
    .collection("destinations")
    .updateOne(
      { slug: destination.slug, intakes: { $exists: false } },
      { $set: { intakes: destination.intakes } }
    )
  intakeListsAdded += result.modifiedCount
}
if (intakeListsAdded > 0) {
  console.log(
    `destinations   ${intakeListsAdded} intake lists added; existing values preserved`
  )
}
await seed(
  "documentation_timelines",
  "countryId",
  DOCUMENTATION_TIMELINES.map((country) => ({
    countryId: country.id,
    country: country.name,
    code: country.code,
    route: country.route,
    targetIntakes: country.targetIntakes,
    guideTimeline: country.guideTimeline,
    authority: country.authority,
    officialLabel: country.officialLabel,
    officialUrl: country.officialUrl,
    notes: country.notes,
    stages: country.steps.map((stage) => ({
      ...stage,
      documents: stage.documents.join("\n"),
    })),
    order: DOCUMENTATION_COUNTRY_ORDER.indexOf(country.id) + 1,
    published: true,
  }))
)
await seed("services", "slug", SEED_SERVICES)
await seed("offering_services", "slug", SEED_OFFERING_SERVICES)
await seed("courses", "slug", SEED_COURSES)
await seed("study_courses", "slug", SEED_STUDY_COURSES)
await seed("universities", "slug", SEED_UNIVERSITIES)
await seed("testimonials", "name", SEED_TESTIMONIALS)
await seed("team", "name", SEED_TEAM)
await seed("partners", "name", SEED_PARTNERS)
await seed("visa_successes", "name", SEED_VISA_SUCCESSES)
await seed(
  "articles",
  "slug",
  SEED_ARTICLES,
  { status: "published", seoTitle: null, seoDescription: null },
  overwriteArticles
)

const singletons = {
  home: HOME_DEFAULTS,
  about: ABOUT_DEFAULTS,
  "eligibility-quiz": ELIGIBILITY_QUIZ_DEFAULTS,
  business: BUSINESS_DEFAULTS,
  "site-settings": SITE_SETTINGS_DEFAULTS,
  privacy: PRIVACY_DEFAULTS,
  terms: TERMS_DEFAULTS,
}
let pages = 0
for (const [key, values] of Object.entries(singletons)) {
  const res = await db
    .collection<{ _id: string }>("site_content")
    .updateOne(
      { _id: key },
      { $setOnInsert: { values, updatedAt: now, updatedByName: null } },
      { upsert: true }
    )
  pages += res.upsertedCount
}
console.log(
  `site_content   ${pages} added, ${Object.keys(singletons).length - pages} already there`
)

await db.collection("media").createIndex({ createdAt: -1 })
await db.collection("activity").createIndex({ at: -1 })
await mongoose.disconnect()
console.log(`Done: "${dbName}" is ready.`)
