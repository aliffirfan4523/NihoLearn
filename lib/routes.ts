export const jlptLevels = ["n5", "n4", "n3", "n2", "n1"] as const;
export type JlptLevelSlug = (typeof jlptLevels)[number];

export const levelSections = ["vocabulary", "kanji", "grammar"] as const;
export type LevelSection = (typeof levelSections)[number];

export function formatLevel(slug: string) {
  return slug.toUpperCase();
}

export type NavName = "Today" | "Learn" | "Stories" | "Practice" | "Street" | "Progress" | "Settings";

export interface NavItem {
  label: NavName;
  href: string;
  /** Path prefixes that light this item up. */
  match: string[];
}

export const mainNav: NavItem[] = [
  { label: "Today", href: "/", match: ["/word"] },
  { label: "Learn", href: "/kana", match: ["/kana", ...jlptLevels.map((level) => `/${level}`), "/roadmap"] },
  { label: "Stories", href: "/stories", match: ["/stories", "/practice/reading"] },
  { label: "Practice", href: "/practice", match: ["/practice"] },
  { label: "Street", href: "/street", match: ["/street"] },
];

export const secondaryNav: NavItem[] = [
  { label: "Progress", href: "/progress", match: ["/progress", "/stats", "/sessions"] },
  { label: "Settings", href: "/settings", match: ["/settings", "/profile", "/sources"] },
];

/** The menu item for a page. The first match wins, so list narrower prefixes earlier. */
export function activeNav(pathname: string): NavName | undefined {
  if (pathname === "/") return "Today";
  return [...mainNav, ...secondaryNav].find((item) =>
    item.match.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)),
  )?.label;
}

/** Pages that fill the screen without the menu: a lesson should have no way to wander off but Stop. */
const FULL_SCREEN = ["/start", "/login", "/signup", "/lesson", "/review", "/profile/customize", "/maintenance"];

export function isFullScreen(pathname: string) {
  return FULL_SCREEN.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}
