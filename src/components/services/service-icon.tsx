import {
  BookOpenCheck,
  BriefcaseBusiness,
  Compass,
  FileCheck2,
  GraduationCap,
  Home,
  Mic,
  PlaneTakeoff,
  ShieldCheck,
  Sparkles,
  type LucideIcon,
} from "lucide-react"

const SLUG_ICONS: Record<string, LucideIcon> = {
  "career-counseling": Compass,
  "university-and-course-selection": GraduationCap,
  "application-assistance": FileCheck2,
  "visa-guidance": ShieldCheck,
  "test-preparation": BookOpenCheck,
  "pre-departure-services": PlaneTakeoff,
  "interview-and-personality-development": Mic,
  "post-arrival-support": Home,
  "customized-services": Sparkles,
}

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  "Planning & Advisory": Compass,
  "Admissions & Applications": FileCheck2,
  "Visas & Testing": ShieldCheck,
  "Departure & Arrival": PlaneTakeoff,
  "Tailored Support": Sparkles,
}

/** Picks an intentional Lucide icon for a service based on its slug or category. */
export function getServiceIcon(slug: string, category: string): LucideIcon {
  return SLUG_ICONS[slug] ?? CATEGORY_ICONS[category] ?? BriefcaseBusiness
}
