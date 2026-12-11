/**
 * Unpublished starting points for content the site is missing. Added only by
 * `pnpm db:seed --drafts`. Check every statement, then publish in the admin.
 *
 * Keep this file free of "@/" imports: the seed script runs it with plain Node.
 */

export const DRAFT_DESTINATIONS = [
  {
    slug: "new-zealand",
    name: "New Zealand",
    categories: ["psw"],
    featured: false,
    badge: "Study & Work",
    coords: "36.8509° S, 174.7645° E",
    kicker: "Calm Cities, Practical Learning",
    meta: null,
    body: "Practical, well-supported study in a safe and welcoming country.",
    details: "",
    chips: ["Post-Study Work", "Practical Courses"],
    intakes: ["February", "July"],
    cta: "Explore Programs",
    image: null,
    imageAlt: "",
    order: 7,
    published: false,
  },
]

export const DRAFT_TEST_PREP = [
  {
    slug: "japanese",
    name: "Japanese",
    tag: "JLPT preparation",
    summary: "Language classes for students planning to study in Japan.",
    points: ["Hiragana and katakana", "JLPT N5 foundation"],
    duration: "",
    fee: null,
    order: 5,
    published: false,
  },
  {
    slug: "korean",
    name: "Korean",
    tag: "TOPIK preparation",
    summary: "Language classes for students planning to study in South Korea.",
    points: ["Hangul reading and writing", "TOPIK I foundation"],
    duration: "",
    fee: null,
    order: 6,
    published: false,
  },
]

const draftArticle = {
  coverImage: null,
  author: "Detail Education",
  readMinutes: 4,
  featured: false,
  status: "draft",
  seoTitle: null,
  seoDescription: null,
}

export const DRAFT_ARTICLES = [
  {
    ...draftArticle,
    slug: "uk-vs-australia-for-nepali-students",
    title: "UK or Australia: how Nepali students can compare the two",
    category: "Visa Strategy",
    excerpt: "The questions that decide between two popular destinations.",
    body: `There is no single better country. The right one depends on your course, budget and plans after graduation.

## Compare these five things

1. **Course length.** Many UK master's degrees take one year. Australian ones often take longer, which changes total cost.
2. **Total cost.** Add tuition, living costs, health cover and visa fees, not tuition alone.
3. **Intakes.** Check which month your course actually starts.
4. **Work rights.** Confirm the current rules for study-time and post-study work on the official government websites.
5. **Evidence you must show.** Financial and English requirements differ and change often.

Bring your transcripts and budget to a counselling session and we will compare real course options side by side.`,
  },
  {
    ...draftArticle,
    slug: "study-abroad-document-checklist",
    type: "guide",
    title: "Study abroad document checklist",
    category: "Admissions & SOP",
    excerpt: "What to start collecting before you apply.",
    body: `Requirements differ by country, university and course. Use this as a starting list.

## Identity
- Passport with enough validity
- Passport-size photos

## Academic
- Transcripts and certificates
- Character and equivalence certificates, if asked

## English or language
- IELTS, PTE, TOEFL or the accepted alternative

## Application
- Statement of purpose
- Recommendation letters
- CV

## Finance and visa
- Bank statements and sponsor documents
- Education loan papers, if used
- No Objection Certificate from the Ministry of Education`,
  },
]
