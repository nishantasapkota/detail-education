/**
 * Starter catalog for Admin → Courses (collection: study_courses).
 * Kept separate from Test prep (IELTS, PTE, TOEFL, SAT).
 *
 * Keep this file free of "@/" imports: scripts/seed.ts runs it with plain Node.
 */

export const COURSE_FIELDS = [
  "Technology & Data",
  "Health & Nursing",
  "Business & Management",
  "Engineering",
  "Hospitality & Tourism",
  "Design & Media",
] as const

export type CourseField = (typeof COURSE_FIELDS)[number]

export type SeedStudyCourse = {
  slug: string
  title: string
  field: CourseField
  level: string
  duration: string
  destinations: string[]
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

export const SEED_STUDY_COURSES: SeedStudyCourse[] = [
  {
    slug: "data-science",
    title: "Data Science & Analytics",
    field: "Technology & Data",
    level: "Bachelor's & Master's",
    duration: "2–4 years",
    destinations: ["Australia", "USA", "UK", "Canada", "Germany"],
    summary:
      "Combine statistics, machine learning, and data engineering to solve real-world business and research problems across high-demand global industries.",
    highlights: [
      "Machine learning, Python, SQL & statistical modeling",
      "Strong post-study work & STEM visa extensions",
      "Industry capstones and paid internship pathways",
    ],
    body: `<h2>Why study Data Science abroad?</h2>
<p>Organizations across finance, healthcare, retail, climate tech, and software rely on data professionals who can turn complex datasets into clear decisions. International universities pair rigorous mathematics with hands-on labs, cloud tooling, and live industry datasets.</p>

<h3>What you will study</h3>
<ul>
  <li><strong>Core Foundations:</strong> Probability, linear algebra, statistical inference, and database architecture.</li>
  <li><strong>Applied Computing:</strong> Python, R, SQL, distributed data pipelines, and cloud analytics platforms.</li>
  <li><strong>Machine Learning &amp; AI:</strong> Predictive modeling, natural language processing, and ethical data governance.</li>
  <li><strong>Capstone Project:</strong> Solving a live analytical brief with an industry partner before graduation.</li>
</ul>

<h3>Typical entry requirements</h3>
<p>Most bachelor's programs look for strong Grade 12 mathematics alongside IELTS 6.0–6.5 (or PTE equivalent). Master's degrees generally require a relevant undergraduate background in computing, math, engineering, or quantitative economics, though conversion MSc programs are widely available in the UK and Australia.</p>

<h3>Career outcomes</h3>
<p>Graduates step into roles such as Data Scientist, Business Intelligence Analyst, Machine Learning Engineer, Data Engineer, and Quantitative Analyst.</p>`,
    coverImage: null,
    featured: true,
    order: 1,
    published: true,
    seoTitle: "Study Data Science & Analytics Abroad",
    seoDescription:
      "Explore Data Science & Analytics degrees in Australia, USA, UK, Canada, and Germany with Detail Education Consultancy.",
  },
  {
    slug: "nursing",
    title: "Nursing & Healthcare",
    field: "Health & Nursing",
    level: "Bachelor's & Master's",
    duration: "2–4 years",
    destinations: ["Australia", "UK", "Canada", "USA"],
    summary:
      "Accredited clinical nursing degrees combining hospital placements, simulation labs, and direct pathways to registered nursing practice abroad.",
    highlights: [
      "Accredited clinical & hospital placements included",
      "High global demand & strong graduate employability",
      "Clear registration pathways (AHPRA, NMC, NCLEX)",
    ],
    body: `<h2>A globally respected, high-impact profession</h2>
<p>Nursing remains one of the most consistently in-demand degrees across Australia, the United Kingdom, Canada, and the United States. Accredited programs blend anatomy, pharmacology, and patient care with supervised clinical rotations in hospitals and community health centers.</p>

<h3>Program structure &amp; placements</h3>
<ul>
  <li><strong>Simulation Labs:</strong> Practice clinical procedures in mock hospital wards before entering real facilities.</li>
  <li><strong>Supervised Clinical Rotations:</strong> Complete required clinical hours across acute care, mental health, aged care, and community clinics.</li>
  <li><strong>Registration Readiness:</strong> Curriculum aligned with national nursing councils (such as AHPRA in Australia or NMC in the UK).</li>
</ul>

<h3>Entry &amp; English requirements</h3>
<p>Because nursing involves direct patient communication, English language requirements are stricter than most degrees—commonly IELTS 7.0 overall (with minimum band scores per section) or PTE equivalent. Our counsellors map out your test prep timeline early so you meet intake cut-offs without stress.</p>

<blockquote>We verify accreditation and clinical placement availability before you apply, so your qualification counts toward professional registration.</blockquote>`,
    coverImage: null,
    featured: true,
    order: 2,
    published: true,
    seoTitle: "Study Nursing Abroad",
    seoDescription:
      "Accredited Nursing degrees with clinical placements in Australia, UK, Canada, and the USA.",
  },
  {
    slug: "computer-science",
    title: "Computer Science & AI",
    field: "Technology & Data",
    level: "Bachelor's & Master's",
    duration: "2–4 years",
    destinations: ["USA", "Canada", "UK", "Germany", "Australia"],
    summary:
      "Build deep expertise in software engineering, algorithms, systems design, and artificial intelligence at globally recognized engineering faculties.",
    highlights: [
      "Software engineering, algorithms & systems architecture",
      "Co-op placements & OPT / PGWP work eligibility",
      "Specializations in AI, robotics & distributed systems",
    ],
    body: `<h2>From foundational theory to production software</h2>
<p>A Computer Science degree gives you versatile engineering fundamentals that stay valuable as tools evolve. Top universities emphasize problem-solving, scalable system design, collaborative software projects, and optional co-op work terms.</p>

<h3>Core areas covered</h3>
<ul>
  <li>Data structures, algorithms, operating systems, and computer networks</li>
  <li>Full-stack software engineering, databases, and cloud infrastructure</li>
  <li>Elective tracks in artificial intelligence, computer vision, and human-computer interaction</li>
</ul>

<h3>Choosing the right country &amp; budget</h3>
<p>Whether you are targeting tuition-friendly public universities in Germany, co-op degrees in Canada, 1-year MSc programs in the UK, or STEM-OPT universities in the USA, we compare real living costs, scholarship options, and intake dates side by side.</p>`,
    coverImage: null,
    featured: true,
    order: 3,
    published: true,
    seoTitle: "Study Computer Science & AI Abroad",
    seoDescription:
      "Compare Computer Science and AI degrees in the USA, Canada, UK, Germany, and Australia with Detail Education Consultancy.",
  },
  {
    slug: "cybersecurity",
    title: "Cybersecurity & Cloud Computing",
    field: "Technology & Data",
    level: "Bachelor's & Master's",
    duration: "2–3 years",
    destinations: ["UK", "Australia", "USA", "Canada"],
    summary:
      "Hands-on training in network defense, ethical hacking, cloud security, and digital forensics for one of technology's fastest-growing sectors.",
    highlights: [
      "Ethical hacking, network defense & digital forensics",
      "Cloud architecture (AWS, Azure) & incident response",
      "Aligned with CISSP, CompTIA & industry certifications",
    ],
    body: `<h2>Protecting modern digital infrastructure</h2>
<p>Banks, hospitals, governments, and cloud providers face a worldwide shortage of skilled security engineers. Specialized cybersecurity degrees combine practical security labs with risk management and compliance frameworks.</p>

<h3>Key topics</h3>
<ul>
  <li>Network security, cryptography, and secure software architecture</li>
  <li>Penetration testing, threat intelligence, and incident response labs</li>
  <li>Cloud security governance and enterprise compliance standards</li>
</ul>

<h3>Who this course fits</h3>
<p>Ideal for students with an interest in networking, systems administration, or software development who want focused technical career outcomes in security operations, cloud engineering, or security consulting.</p>`,
    coverImage: null,
    featured: false,
    order: 4,
    published: true,
    seoTitle: "Study Cybersecurity & Cloud Computing Abroad",
    seoDescription:
      "Explore accredited Cybersecurity and Cloud Computing degrees in the UK, Australia, USA, and Canada.",
  },
  {
    slug: "business-administration",
    title: "Business Administration (BBA & MBA)",
    field: "Business & Management",
    level: "Bachelor's & MBA",
    duration: "1–4 years",
    destinations: ["UK", "Australia", "Canada", "USA", "Denmark"],
    summary:
      "Develop leadership, corporate finance, marketing strategy, and global operations skills through case-based international business programs.",
    highlights: [
      "Case-study pedagogy & live consulting projects",
      "Specializations in Finance, Analytics & Supply Chain",
      "1-year intensive MBA options in the UK & Europe",
    ],
    body: `<h2>Practical leadership for global markets</h2>
<p>International BBA and MBA programs move beyond textbook theory through case studies, live consulting sprints, and diverse cohorts that expose you to how business operates across regions.</p>

<h3>Popular specializations</h3>
<ul>
  <li><strong>Business Analytics &amp; FinTech:</strong> Blending commercial strategy with quantitative decision-making.</li>
  <li><strong>Global Supply Chain &amp; Operations:</strong> Managing logistics, procurement, and international trade.</li>
  <li><strong>Finance, Marketing &amp; Entrepreneurship:</strong> Building financial literacy and go-to-market judgment.</li>
</ul>

<h3>Choosing between an MSc Management and an MBA</h3>
<p>Recent graduates with limited work experience are often better served by a Master's in Management (MiM) or MSc International Business, whereas professionals with 2–5+ years of work experience benefit most from an accredited MBA. We help you evaluate ROI honestly before applying.</p>`,
    coverImage: null,
    featured: false,
    order: 5,
    published: true,
    seoTitle: "Study Business Administration (BBA & MBA) Abroad",
    seoDescription:
      "Compare BBA, MiM, and MBA programs in the UK, Australia, Canada, USA, and Denmark.",
  },
  {
    slug: "public-health",
    title: "Public Health (MPH)",
    field: "Health & Nursing",
    level: "Master's (MPH)",
    duration: "1–2 years",
    destinations: ["Australia", "UK", "USA", "Canada"],
    summary:
      "Prepare for leadership in epidemiology, health policy, biostatistics, and global community health across hospitals, NGOs, and government agencies.",
    highlights: [
      "Epidemiology, biostatistics & health policy design",
      "Open to health sciences, medical & social science grads",
      "Practicum & applied public health research options",
    ],
    body: `<h2>Improving health outcomes at population scale</h2>
<p>A Master of Public Health (MPH) equips graduates to analyze disease patterns, design preventive programs, manage health systems, and evaluate public health policy globally.</p>

<h3>Core coursework</h3>
<ul>
  <li>Epidemiology and biostatistical research methods</li>
  <li>Global health systems, health economics, and policy evaluation</li>
  <li>Environmental health, community promotion, and applied field practicums</li>
</ul>

<h3>Career paths</h3>
<p>Graduates work with international NGOs, ministries of health, hospital networks, research institutes, and public health consultancies as Epidemiologists, Health Policy Analysts, and Program Managers.</p>`,
    coverImage: null,
    featured: false,
    order: 6,
    published: true,
    seoTitle: "Master of Public Health (MPH) Abroad",
    seoDescription:
      "Explore Master of Public Health (MPH) programs in Australia, UK, USA, and Canada with Detail Education Consultancy.",
  },
  {
    slug: "civil-engineering",
    title: "Civil & Structural Engineering",
    field: "Engineering",
    level: "Bachelor's & Master's",
    duration: "2–4 years",
    destinations: ["Australia", "Germany", "Canada", "UK"],
    summary:
      "Accredited engineering degrees focused on sustainable infrastructure, structural design, geotechnical systems, and urban transport planning.",
    highlights: [
      "Washington Accord accredited engineering degrees",
      "Structural, geotechnical & sustainable infrastructure labs",
      "Strong engineering demand across public & private projects",
    ],
    body: `<h2>Designing resilient cities and infrastructure</h2>
<p>From seismic-resistant structures and bridges to renewable water systems and green transport corridors, Civil &amp; Structural Engineering graduates play a vital role in infrastructure development worldwide.</p>

<h3>What matters when selecting an engineering degree</h3>
<ul>
  <li><strong>Accreditation:</strong> Ensuring your degree is recognized under the Washington Accord (e.g. Engineers Australia, CEAB, or UK Engineering Council).</li>
  <li><strong>Lab &amp; Software Exposure:</strong> Hands-on proficiency with BIM, CAD, structural analysis tools, and materials testing.</li>
  <li><strong>Work-Integrated Learning:</strong> Built-in engineering placements that boost graduate readiness.</li>
</ul>`,
    coverImage: null,
    featured: false,
    order: 7,
    published: true,
    seoTitle: "Study Civil & Structural Engineering Abroad",
    seoDescription:
      "Accredited Civil & Structural Engineering degrees in Australia, Germany, Canada, and the UK.",
  },
  {
    slug: "hospitality-management",
    title: "International Hospitality & Tourism",
    field: "Hospitality & Tourism",
    level: "Diploma & Bachelor's",
    duration: "2–3 years",
    destinations: ["Australia", "UK", "Canada", "Japan"],
    summary:
      "Industry-integrated hospitality management combining hotel operations, culinary business, event leadership, and paid work placements.",
    highlights: [
      "Paid industry placements with global hotel groups",
      "Hotel operations, revenue management & events",
      "Practical pathway into international management roles",
    ],
    body: `<h2>Learn hospitality where global standards are set</h2>
<p>International Hospitality &amp; Tourism degrees pair commercial business fundamentals with paid placements across resorts, boutique hotels, airlines, and international event venues.</p>

<h3>Program highlights</h3>
<ul>
  <li>Front-office operations, food &amp; beverage management, and service leadership</li>
  <li>Hospitality revenue management, digital marketing, and sustainable tourism</li>
  <li>Supervised paid industry placements that build your CV before graduation</li>
</ul>`,
    coverImage: null,
    featured: false,
    order: 8,
    published: true,
    seoTitle: "Study International Hospitality & Tourism Abroad",
    seoDescription:
      "Hospitality and Tourism management degrees with paid placements in Australia, UK, Canada, and Japan.",
  },
]
