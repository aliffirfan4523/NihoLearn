export const jlptLevels = ["n5", "n4", "n3", "n2", "n1"] as const;
export type JlptLevelSlug = (typeof jlptLevels)[number];

export const levelSections = ["vocabulary", "kanji", "grammar"] as const;
export type LevelSection = (typeof levelSections)[number];

export function formatLevel(slug: string) {
  return slug.toUpperCase();
}

export type NavName = "Today" | "Learn" | "Stories" | "Practice" | "Street" | "Profile" | "Friends" | "Progress" | "Settings";

export interface NavItem {
  label: NavName;
  href: string;
  /** Path prefixes that light this item up. */
  match: string[];
}

export const mainNav: NavItem[] = [
  { label: "Today", href: "/", match: ["/word", "/whats-new"] },
  { label: "Learn", href: "/path", match: ["/path", "/kana", "/kanji", "/everyday", ...jlptLevels.map((level) => `/${level}`)] },
  { label: "Stories", href: "/stories", match: ["/stories"] },
  { label: "Practice", href: "/practice", match: ["/practice", "/draw"] },
  { label: "Street", href: "/street", match: ["/street"] },
];

export const secondaryNav: NavItem[] = [
  { label: "Profile", href: "/profile", match: ["/profile"] },
  { label: "Friends", href: "/friends", match: ["/friends"] },
  { label: "Progress", href: "/progress", match: ["/progress"] },
  { label: "Settings", href: "/settings", match: ["/settings", "/sources", "/suggest", "/admin"] },
];

/** The menu item for a page. The first match wins, so list narrower prefixes earlier. */
export function activeNav(pathname: string): NavName | undefined {
  if (pathname === "/") return "Today";
  return [...mainNav, ...secondaryNav].find((item) =>
    item.match.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)),
  )?.label;
}

/** Pages that fill the screen without the menu: a lesson should have no way to wander off but Stop. */
const FULL_SCREEN = ["/start", "/level", "/login", "/signup", "/lesson", "/review", "/profile/customize", "/maintenance"];

export function isFullScreen(pathname: string) {
  return FULL_SCREEN.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}
