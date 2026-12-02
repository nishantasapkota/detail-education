/**
 * Starter catalog for Admin → Services (collection: offering_services).
 * Content is grounded in https://www.detaileducation.edu.np/services/.
 *
 * Keep this file free of "@/" imports: scripts/seed.ts runs it with plain Node.
 */

export const SERVICE_CATEGORIES = [
  "Planning & Advisory",
  "Admissions & Applications",
  "Visas & Testing",
  "Departure & Arrival",
  "Tailored Support",
] as const

export type ServiceCategory = (typeof SERVICE_CATEGORIES)[number]

export type SeedOfferingService = {
  slug: string
  title: string
  category: ServiceCategory
  tagline: string
  summary: string
  highlights: string[]
  body: string
  coverImage: string | null
  featured: boolean
  order: number
  published: boolean
  seoTitle: string | null
  seoDescription: string | null
}

export const SEED_OFFERING_SERVICES: SeedOfferingService[] = [
  {
    slug: "career-counseling",
    title: "Career Counseling",
    category: "Planning & Advisory",
    tagline: "Clarity before you commit to a course or country",
    summary:
      "Personalized career assessments, pathway guidance aligned with global market trends, and practical skill-building recommendations so your study plan leads to meaningful work.",
    highlights: [
      "Personalized Career Assessment",
      "Career Pathway Guidance",
      "Skill Development Recommendations",
    ],
    body: `<h2>Start with who you are, not just where everyone is going</h2>
<p>Choosing a degree abroad is ultimately a career decision. Before shortlisting universities or countries, we sit down with you—and your parents if they wish to join—to look honestly at your academic background, strengths, interests, and long-term ambitions.</p>

<h3>Personalized Career Assessment</h3>
<p>We conduct an in-depth review of your academic history, personal strengths, preferred working style, and career aspirations to identify fields where you can thrive academically and professionally.</p>

<h3>Career Pathway Guidance</h3>
<p>Receive tailored advice on choosing the right academic disciplines, degree levels, and career pathways informed by global hiring trends, post-study work opportunities, and long-term employability.</p>

<h3>Skill Development</h3>
<p>We recommend practical short courses, certifications, portfolio work, and extracurricular activities that strengthen both your university application and your readiness for international classrooms.</p>

<blockquote>Good study abroad advice starts with a clear career direction—so your investment of time and tuition pays off well beyond graduation.</blockquote>

<h2>What to bring to your first session</h2>
<ul>
  <li>Your recent academic transcripts or mark sheets</li>
  <li>A rough idea of subjects or careers that interest you (even if you are undecided)</li>
  <li>Any questions your family has about timelines, budgets, or work opportunities</li>
</ul>`,
    coverImage: null,
    featured: true,
    order: 1,
    published: true,
    seoTitle: "Career Counseling for Study Abroad",
    seoDescription:
      "Personalized career assessments, academic pathway guidance, and skill development advice from Detail Education Consultancy in Kathmandu.",
  },
  {
    slug: "university-and-course-selection",
    title: "University & Course Selection",
    category: "Planning & Advisory",
    tagline: "Right-fit institutions matched to your profile and budget",
    summary:
      "Tailored university matching, course advisory, and transparent country comparisons across the USA, UK, Canada, Australia, Europe, and Asia.",
    highlights: [
      "University Matching",
      "Course Advisory",
      "Country Selection (USA, UK, Canada, Australia, Europe & Asia)",
    ],
    body: `<h2>Shortlisting institutions where your degree carries real value</h2>
<p>With thousands of programs worldwide, the challenge is rarely finding an option—it is narrowing down the few universities and courses that genuinely fit your academic profile, total budget, and post-study goals.</p>

<h3>University Matching</h3>
<p>We build a balanced shortlist of realistic and reach universities and colleges aligned with your grades, test scores, scholarship potential, and preferred campus environment—never pushing an institution simply because it is convenient.</p>

<h3>Course Advisory</h3>
<p>We compare curriculum structures, internship or co-op options, accreditation, and entry prerequisites so you select a course that supports your intended career rather than just a broad title.</p>

<h3>Country Selection</h3>
<p>Get clear, side-by-side guidance on leading destinations including the <strong>USA, United Kingdom, Canada, Australia, Europe, and Asia</strong>—covering tuition in rupees, living costs, intake timelines, and post-study work pathways.</p>

<h2>What you walk away with</h2>
<ul>
  <li>A focused shortlist of 4–6 universities matched to your profile and budget</li>
  <li>Full breakdown of tuition, deposits, living expenses, and scholarship eligibility</li>
  <li>Clear intake deadlines and entry requirements for each shortlisted course</li>
</ul>`,
    coverImage: null,
    featured: true,
    order: 2,
    published: true,
    seoTitle: "University & Course Selection",
    seoDescription:
      "Tailored university matching, course advisory, and destination comparisons across the USA, UK, Canada, Australia, Europe, and Asia.",
  },
  {
    slug: "application-assistance",
    title: "Application Assistance",
    category: "Admissions & Applications",
    tagline: "Authentic dossiers prepared carefully and submitted on time",
    summary:
      "End-to-end application strategy, line-by-line document review for SOPs, LORs, resumes, and transcripts, and timely submission tracking across every university portal.",
    highlights: [
      "Application Strategy",
      "Document Preparation (SOP, LOR, Resume & Transcripts)",
      "Application Submission & Deadline Tracking",
    ],
    body: `<h2>Every detail of your application, checked before submission</h2>
<p>Admissions committees read thousands of generic applications every intake. Our role is to help you present a coherent, authentic academic story while ensuring zero technical mistakes or missed deadlines.</p>

<h3>Application Strategy</h3>
<p>We map out a customized submission plan—sequencing early-action, scholarship, and regular deadlines so your strongest applications go out first without last-minute rush.</p>

<h3>Document Preparation</h3>
<p>Receive dedicated, line-by-line guidance on preparing every required document:</p>
<ul>
  <li><strong>Statements of Purpose (SOP):</strong> Structured around your genuine academic journey—we help you refine your own voice and never hand out copy-paste templates.</li>
  <li><strong>Letters of Recommendation (LOR):</strong> Guidance on choosing referees and providing clear context so recommendations highlight your real strengths.</li>
  <li><strong>Academic Resumes &amp; Transcripts:</strong> Clean formatting, gap explanations, equivalence letters, and verification checks.</li>
</ul>

<h3>Application Submission</h3>
<p>We double-check every portal field, fee waiver or scholarship attachment, and conditional offer requirement—tracking university correspondence until your unconditional offer arrives.</p>`,
    coverImage: null,
    featured: true,
    order: 3,
    published: true,
    seoTitle: "University Application Assistance",
    seoDescription:
      "Application strategy, SOP and LOR preparation, document checks, and on-time university submissions with Detail Education Consultancy.",
  },
  {
    slug: "visa-guidance",
    title: "Visa Guidance",
    category: "Visas & Testing",
    tagline: "Thorough financial checks and calm interview readiness",
    summary:
      "Country-specific visa counseling, careful financial and sponsor documentation review, realistic mock interviews, and complete visa lodgment support.",
    highlights: [
      "Visa Counseling",
      "Interview Preparation & Mock Sessions",
      "Visa Application & Financial Documentation Support",
    ],
    body: `<h2>Clarity and precision when it matters most</h2>
<p>Student visa rules evolve regularly, and small inconsistencies in financial statements, sponsor relationships, or study explanations can cause avoidable delays. We walk through your visa file systematically with you and your family.</p>

<h3>Visa Counseling</h3>
<p>Up-to-date, country-specific advice on visa subclasses, genuine student requirements, financial capacity rules, health insurance, biometrics, and medical checks.</p>

<h3>Interview Preparation</h3>
<p>One-on-one mock visa interviews tailored to embassy expectations—helping you explain your course choice, funding plan, and career goals naturally, honestly, and with composure.</p>

<h3>Visa Application Support</h3>
<p>Careful verification of every supporting document before lodgment, including bank statement dates, education loan papers, income verification, tax clearance, CA valuation reports, and sponsor relationship records.</p>

<blockquote>We never promise a visa outcome—what we promise is a thoroughly prepared, honest, and well-documented application with zero guesswork.</blockquote>`,
    coverImage: null,
    featured: false,
    order: 4,
    published: true,
    seoTitle: "Student Visa Guidance & Interview Preparation",
    seoDescription:
      "Expert student visa counseling, financial documentation review, mock visa interviews, and lodgment support in Kathmandu.",
  },
  {
    slug: "test-preparation",
    title: "Test Preparation",
    category: "Visas & Testing",
    tagline: "Intimate cohorts built for measurable score improvement",
    summary:
      "Targeted preparation for English proficiency exams (IELTS, TOEFL, PTE) and standardized tests (SAT, GRE, GMAT), complete with diagnostics, study plans, and exam registration support.",
    highlights: [
      "Language Proficiency Tests (IELTS, TOEFL & PTE)",
      "Standardized Tests (SAT, GRE & GMAT)",
      "Test Registration & Diagnostic Planning",
    ],
    body: `<h2>Small classes, honest diagnostics, and daily feedback</h2>
<p>Crowded lecture halls rarely move your score. At Detail, test preparation is taught in small cohorts of 8 to 10 students so mentors can critique your essays, drill speaking one-on-one, and track weekly mock scores closely.</p>

<h3>Language Proficiency Tests</h3>
<p>Structured coaching for <strong>IELTS (Academic &amp; UKVI), TOEFL iBT, and PTE Academic</strong>—with timed computer-lab practice, writing feedback, and speaking clinics tailored to the score your university and visa require.</p>

<h3>Standardized Tests</h3>
<p>Focused preparation for <strong>SAT, GRE, and GMAT</strong> featuring diagnostic benchmarking, targeted quantitative and verbal strategies, and realistic full-length practice exams.</p>

<h3>Test Registration</h3>
<p>Not sure whether IELTS or PTE fits your timeline better? We start with a diagnostic assessment, help you choose the right test format, and guide you through official exam registration and booking dates.</p>`,
    coverImage: null,
    featured: false,
    order: 5,
    published: true,
    seoTitle: "IELTS, PTE, TOEFL & SAT Test Preparation",
    seoDescription:
      "Small-cohort coaching for IELTS, TOEFL, PTE, SAT, GRE, and GMAT with diagnostics and registration support at Detail Education Consultancy.",
  },
  {
    slug: "pre-departure-services",
    title: "Pre-Departure Services",
    category: "Departure & Arrival",
    tagline: "Leave Kathmandu organized, informed, and confident",
    summary:
      "Practical pre-departure orientation programs, flight and accommodation coordination, NOC and forex checklists, and thoughtful packing guidance before you board.",
    highlights: [
      "Pre-Departure Orientation Programs",
      "Travel & Flight Arrangements",
      "Packing Tips & Departure Checklists",
    ],
    body: `<h2>Prepared for your first week abroad—not just your flight</h2>
<p>Receiving your visa is an exciting milestone, but the weeks between visa grant and departure come with a new list of practical tasks. Our pre-departure briefings make sure you and your parents feel completely ready.</p>

<h3>Orientation Programs</h3>
<p>Interactive sessions covering cultural norms, university academic expectations, part-time work regulations, healthcare systems, and everyday life in your destination country.</p>

<h3>Travel Arrangements</h3>
<p>Practical guidance on booking student-friendly flights around enrolment dates, checking baggage allowances, arranging airport pickup, and finalizing temporary or long-term housing before you fly.</p>

<h3>Packing Tips &amp; Essential Paperwork</h3>
<ul>
  <li>Carry-on document folder checklist (passport, visa grant, offer letter, CoE/CAS/I-20, NOC, health cover)</li>
  <li>Forex and initial living-expense planning for your first months</li>
  <li>Seasonal clothing, adapters, medicines, and essentials worth bringing from Nepal</li>
</ul>`,
    coverImage: null,
    featured: false,
    order: 6,
    published: true,
    seoTitle: "Pre-Departure Services & Orientation",
    seoDescription:
      "Pre-departure orientation briefings, travel planning, and packing guidance for Nepali students heading abroad.",
  },
  {
    slug: "interview-and-personality-development",
    title: "Interview & Personality Development",
    category: "Visas & Testing",
    tagline: "Communicate your goals clearly and with composure",
    summary:
      "Realistic university and visa mock interviews paired with soft skills workshops and confidence-building coaching for academic and professional readiness.",
    highlights: [
      "Mock Interviews (Admissions & Visa)",
      "Soft Skills Training Workshops",
      "Confidence & Presentation Building",
    ],
    body: `<h2>Speak naturally about your story and future plans</h2>
<p>Strong grades open doors, but clear communication is what helps you shine in university credibility interviews, scholarship panels, embassy interviews, and international classrooms.</p>

<h3>Mock Interviews</h3>
<p>Structured one-on-one practice interviews simulating university admissions and visa officer questioning—followed by specific, constructive feedback on clarity, structure, and body language.</p>

<h3>Soft Skills Training</h3>
<p>Interactive workshops focused on articulate communication, active listening, teamwork, leadership, and cross-cultural etiquette essential for academic and career success abroad.</p>

<h3>Confidence Building</h3>
<p>Practical presentation exercises and personal coaching designed to reduce interview anxiety so you answer tough questions calmly and authentically without sounding rehearsed.</p>`,
    coverImage: null,
    featured: false,
    order: 7,
    published: true,
    seoTitle: "Interview & Personality Development",
    seoDescription:
      "Mock interviews, soft skills workshops, and confidence-building sessions to prepare students for admissions and visa interviews.",
  },
  {
    slug: "post-arrival-support",
    title: "Post-Arrival Support",
    category: "Departure & Arrival",
    tagline: "Guidance that stays with you after you land",
    summary:
      "Support with securing safe on-campus or off-campus accommodation, settling into local transport and banking, and connecting with student and alumni networks.",
    highlights: [
      "Accommodation Assistance",
      "Local Settling-In Support",
      "Student & Alumni Networking",
    ],
    body: `<h2>A softer landing in your new city</h2>
<p>Our relationship does not end at Tribhuvan International Airport. We help bridge those crucial first weeks abroad so settling into housing, banking, and campus life feels manageable.</p>

<h3>Accommodation Assistance</h3>
<p>Guidance on evaluating on-campus residences, student apartments, and verified off-campus rentals—including lease terms, refundable bond rules, and proximity to campus transport.</p>

<h3>Local Support</h3>
<p>Step-by-step checklists for opening a local bank account, getting a SIM card, setting up public transit cards, registering for healthcare, and understanding local student services.</p>

<h3>Networking Opportunities</h3>
<p>Introductions to fellow Detail students, university alumni communities, and local Nepali student networks so you already know a friendly face when you arrive on campus.</p>`,
    coverImage: null,
    featured: false,
    order: 8,
    published: true,
    seoTitle: "Post-Arrival Support for International Students",
    seoDescription:
      "Accommodation assistance, local settling-in guidance, and alumni networking for students arriving abroad.",
  },
  {
    slug: "customized-services",
    title: "Customized Services",
    category: "Tailored Support",
    tagline: "Flexible guidance built around your exact needs",
    summary:
      "Tailored consultancy support for unique timelines, transfer or scholarship pathways, and exclusive partner university programs built around your individual goals.",
    highlights: [
      "Tailored Consultancy Packages",
      "Special University Programs & Pathways",
      "Dedicated 1-on-1 Advisor Support",
    ],
    body: `<h2>No two students share the exact same timeline</h2>
<p>Whether you have already completed your test scores and only need an SOP and visa review, are exploring credit transfers, or want guidance on specialized scholarship tracks, we adapt our support around where you are right now.</p>

<h3>Tailored Packages</h3>
<p>Customized advisory plans designed around your specific stage—from targeted document audits and scholarship essay reviews to full family-guided planning for complex academic histories or study gaps.</p>

<h3>Special Programs</h3>
<p>Access information on exclusive institutional pathways, foundation-to-degree progressions, dual-degree options, and partner university opportunities matched to your eligibility.</p>

<h3>How we scope customized support</h3>
<p>Book a free initial consultation with our Putalisadak or branch counsellors. We review what you have already completed, outline exactly what remains, and agree on a clear, transparent plan before you begin.</p>`,
    coverImage: null,
    featured: false,
    order: 9,
    published: true,
    seoTitle: "Customized Study Abroad Services",
    seoDescription:
      "Tailored study abroad consultancy packages and specialized university pathway support from Detail Education Consultancy.",
  },
]
