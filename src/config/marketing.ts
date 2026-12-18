/**
 * Copy and content for the marketing page, kept apart from the markup so
 * non-developers can edit it safely.
 */

export const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/destinations", label: "Destinations" },
  { href: "/services", label: "Services" },
  { href: "/courses", label: "Courses" },
  { href: "/online-application", label: "Online Application" },
  { href: "/journal", label: "Journal" },
  { href: "/success-stories", label: "Stories" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
] as const

/**
 * Hero map, in the coordinates of public/images/world-lines.svg (viewBox 0 0 135 64).
 * Positions are real lat/lng projected by scripts/make-world-map.mjs; re-run it
 * to add a city. `label` says where the name sits relative to the dot.
 */
export const MAP_VIEWBOX = { width: 135, height: 64 } as const
export const MAP_HUB = { x: 99.68, y: 27.64, name: "Kathmandu" } as const
export const MAP_DESTINATIONS = [
  { id: "canada", name: "Canada", x: 38.84, y: 17.19, label: "above", tip: "PGWP • Top Co-op" },
  { id: "usa", name: "USA", x: 38.28, y: 22.79, label: "below", tip: "4,000+ Colleges • OPT" },
  { id: "uk", name: "UK", x: 67.45, y: 15.83, label: "left", tip: "Russell Group • 1-Yr MSc" },
  { id: "finland", name: "Finland", x: 77.21, y: 8.64, label: "right", tip: "Nordic Innovation • Scholarships" },
  { id: "italy", name: "Italy", x: 72.21, y: 20.81, label: "left", tip: "Public Unis • Low Tuition" },
  { id: "malta", name: "Malta", x: 72.92, y: 24.0, label: "below", tip: "English-Taught • EU Gateway" },
  { id: "cyprus", name: "Cyprus", x: 80.11, y: 24.37, label: "above", tip: "Affordable EU • Flexible Entry" },
  { id: "dubai", name: "Dubai", x: 88.34, y: 28.7, label: "below", tip: "Global Campuses • Fast Visa" },
  { id: "india", name: "India", x: 96.7, y: 31.2, label: "below", tip: "Top Tech & Medical Unis" },
  { id: "japan", name: "Japan", x: 120.16, y: 24.12, label: "above", tip: "MEXT • STEM Innovation" },
  { id: "australia", name: "Australia", x: 117.5, y: 49.2, label: "left", tip: "Group of 8 • PSW Rights" },
  { id: "new-zealand", name: "New Zealand", x: 133.4, y: 53.6, label: "aboveLeft", tip: "Top 8 Unis • 3-Yr PSW" },
] as const

/* Everything else on the home page is edited in the admin (see src/data/site-content.ts for defaults). */
