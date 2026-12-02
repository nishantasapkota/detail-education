import {
  BarChart3,
  BookOpen,
  Briefcase,
  Building2,
  Compass,
  Cpu,
  HeartPulse,
  Palette,
  Shield,
  Stethoscope,
  type LucideIcon,
} from "lucide-react"

const SLUG_ICONS: Record<string, LucideIcon> = {
  "data-science": BarChart3,
  nursing: HeartPulse,
  "computer-science": Cpu,
  cybersecurity: Shield,
  "business-administration": Briefcase,
  "public-health": Stethoscope,
  "civil-engineering": Building2,
  "hospitality-management": Compass,
}

const FIELD_ICONS: Record<string, LucideIcon> = {
  "Technology & Data": Cpu,
  "Health & Nursing": HeartPulse,
  "Business & Management": Briefcase,
  Engineering: Building2,
  "Hospitality & Tourism": Compass,
  "Design & Media": Palette,
}

/** Picks an intentional Lucide icon for a study abroad course by slug or field. */
export function getCourseIcon(slug: string, field: string): LucideIcon {
  return SLUG_ICONS[slug] ?? FIELD_ICONS[field] ?? BookOpen
}
