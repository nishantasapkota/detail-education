import {
  BadgeCheck,
  BookOpen,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  FileCheck2,
  Film,
  Globe,
  GraduationCap,
  Handshake,
  History,
  ImageIcon,
  Inbox,
  Landmark,
  LayoutDashboard,
  ListOrdered,
  MessageSquareQuote,
  Newspaper,
  PanelsTopLeft,
  Route,
  SlidersHorizontal,
  UserCog,
  Users,
  type LucideIcon,
} from "lucide-react"

import { can, type Permission, type Role } from "@/lib/auth/roles"

export type NavItem = {
  href: string
  label: string
  description: string
  icon: LucideIcon
  permission: Permission
  /** Optional quick-create route shown in the Command Palette. */
  createHref?: string
  createLabel?: string
  /** Optional badge key populated by live counts (e.g. "newLeads"). */
  badgeKey?: "newLeads" | "newApplications"
}

export type NavGroup = {
  id: string
  label: string
  /** Whether to show sibling section tabs on pages inside this group. */
  showSectionTabs?: boolean
  items: NavItem[]
}

export const ADMIN_NAV: NavGroup[] = [
  {
    id: "overview",
    label: "Overview",
    items: [
      {
        href: "/admin",
        label: "Dashboard",
        description: "Summary of leads, content health and recent activity",
        icon: LayoutDashboard,
        permission: "dashboard.view",
      },
    ],
  },
  {
    id: "students",
    label: "Students & Events",
    showSectionTabs: true,
    items: [
      {
        href: "/admin/leads",
        label: "Leads",
        description: "Consultation enquiries, walk-ins and student pipeline",
        icon: Inbox,
        permission: "leads.manage",
        badgeKey: "newLeads",
      },
      {
        href: "/admin/online-applications",
        label: "Online Application",
        description: "Full student applications and uploaded Cloudinary documents",
        icon: FileCheck2,
        permission: "applications.manage",
        badgeKey: "newApplications",
      },
      {
        href: "/admin/events",
        label: "Events",
        description: "Seminars, webinars, workshops and open days",
        icon: CalendarDays,
        permission: "events.manage",
        createHref: "/admin/events/new",
        createLabel: "New event",
      },
    ],
  },
  {
    id: "catalog",
    label: "Study Catalog",
    showSectionTabs: true,
    items: [
      {
        href: "/admin/destinations",
        label: "Destinations",
        description: "Study countries, guides and intake highlights",
        icon: Globe,
        permission: "content.manage",
        createHref: "/admin/destinations/new",
        createLabel: "New destination",
      },
      {
        href: "/admin/universities",
        label: "Universities",
        description: "Universities and colleges shown on the /universities directory",
        icon: Landmark,
        permission: "content.manage",
        createHref: "/admin/universities/new",
        createLabel: "New university",
      },
      {
        href: "/admin/quiz-countries",
        label: "Quiz countries",
        description: "Who the eligibility quiz recommends each country to",
        icon: Globe,
        permission: "content.manage",
        createHref: "/admin/quiz-countries/new",
        createLabel: "New quiz country",
      },
      {
        href: "/admin/courses",
        label: "Courses",
        description: "Popular degree programmes and course detail pages",
        icon: BookOpen,
        permission: "content.manage",
        createHref: "/admin/courses/new",
        createLabel: "New course",
      },
      {
        href: "/admin/test-prep",
        label: "Test prep",
        description: "IELTS, PTE, SAT and coaching cohorts",
        icon: GraduationCap,
        permission: "content.manage",
        createHref: "/admin/test-prep/new",
        createLabel: "New test prep cohort",
      },
      {
        href: "/admin/services",
        label: "Services",
        description: "Counselling, admissions and student support services",
        icon: BriefcaseBusiness,
        permission: "content.manage",
        createHref: "/admin/services/new",
        createLabel: "New service",
      },
      {
        href: "/admin/documentation",
        label: "Visa roadmaps",
        description: "Country-specific visa timelines and document checklists",
        icon: Route,
        permission: "content.manage",
        createHref: "/admin/documentation/new",
        createLabel: "New visa roadmap",
      },
    ],
  },
  {
    id: "stories",
    label: "Stories & Media",
    showSectionTabs: true,
    items: [
      {
        href: "/admin/articles",
        label: "Journal",
        description: "Articles and guides published in The Detail Journal",
        icon: Newspaper,
        permission: "content.manage",
        createHref: "/admin/articles/new",
        createLabel: "New journal article",
      },
      {
        href: "/admin/testimonials",
        label: "Testimonials",
        description: "Written student stories and quotes",
        icon: MessageSquareQuote,
        permission: "testimonials.manage",
        createHref: "/admin/testimonials/new",
        createLabel: "New testimonial",
      },
      {
        href: "/admin/visas",
        label: "Visa success",
        description: "Student visa grant photos featured in the gallery",
        icon: BadgeCheck,
        permission: "content.manage",
        createHref: "/admin/visas/new",
        createLabel: "New visa success",
      },
      {
        href: "/admin/video-stories",
        label: "Video stories",
        description: "Student success videos uploaded to Cloudinary",
        icon: Film,
        permission: "content.manage",
        createHref: "/admin/video-stories/new",
        createLabel: "New video story",
      },
      {
        href: "/admin/media",
        label: "Media library",
        description: "Upload and organise images and videos",
        icon: ImageIcon,
        permission: "media.manage",
      },
    ],
  },
  {
    id: "website",
    label: "Website",
    showSectionTabs: true,
    items: [
      {
        href: "/admin/pages",
        label: "Site pages",
        description: "Copy for the Home, About, Privacy and Terms pages",
        icon: PanelsTopLeft,
        permission: "content.manage",
      },
      {
        href: "/admin/process-steps",
        label: "Process steps",
        description: "The five-step student journey shown on the home page",
        icon: ListOrdered,
        permission: "content.manage",
        createHref: "/admin/process-steps/new",
        createLabel: "New process step",
      },
      {
        href: "/admin/team",
        label: "Team profiles",
        description: "Public counsellor and leadership profiles on the site",
        icon: Users,
        permission: "content.manage",
        createHref: "/admin/team/new",
        createLabel: "New team member",
      },
      {
        href: "/admin/partners",
        label: "Partners",
        description: "Partner university logos shown on the website",
        icon: Handshake,
        permission: "content.manage",
        createHref: "/admin/partners/new",
        createLabel: "New partner",
      },
    ],
  },
  {
    id: "settings",
    label: "Settings",
    showSectionTabs: true,
    items: [
      {
        href: "/admin/settings",
        label: "Site settings",
        description: "Homepage event popup controls and site-wide behaviour",
        icon: SlidersHorizontal,
        permission: "settings.manage",
      },
      {
        href: "/admin/business",
        label: "Business details",
        description: "Office phone, WhatsApp, branches and social links",
        icon: Building2,
        permission: "settings.manage",
      },
      {
        href: "/admin/staff",
        label: "Staff & access",
        description: "Admin sign-in accounts, roles and passwords",
        icon: UserCog,
        permission: "users.manage",
      },
      {
        href: "/admin/activity",
        label: "Activity log",
        description: "Audit trail of edits made across the admin panel",
        icon: History,
        permission: "activity.view",
      },
    ],
  },
]

export function isNavItemActive(pathname: string, href: string) {
  return href === "/admin"
    ? pathname === "/admin"
    : pathname === href || pathname.startsWith(`${href}/`)
}

/** Nav filtered to what this role may open. Empty groups are dropped. */
export function navForRole(role: Role): NavGroup[] {
  return ADMIN_NAV.map((g) => ({
    ...g,
    items: g.items.filter((i) => can(role, i.permission)),
  })).filter((g) => g.items.length > 0)
}

/** Finds the active nav group and item for a pathname (used for breadcrumbs & sidebar). */
export function findNavContext(pathname: string): {
  group: NavGroup | null
  item: NavItem | null
} {
  for (const group of ADMIN_NAV) {
    for (const item of group.items) {
      if (isNavItemActive(pathname, item.href)) {
        return { group, item }
      }
    }
  }
  return { group: null, item: null }
}

/** Returns sibling tabs for the group containing `href`, filtered by role. */
export function groupTabsForPath(href: string, role: Role) {
  const group = navForRole(role).find(
    (g) => g.showSectionTabs && g.items.some((item) => item.href === href)
  )
  if (!group || group.items.length <= 1) return []
  return group.items.map((item) => ({
    href: item.href,
    label: item.label,
    icon: item.icon,
  }))
}
