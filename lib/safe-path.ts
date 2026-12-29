/** Only a path on this site, never an address from the link. */
export function safePath(next: unknown): string {
  if (typeof next !== "string") return "/";
  const base = "http://site.invalid";
  const url = URL.canParse(next, base) ? new URL(next, base) : null;
  // "/.//elsewhere.com" tidies to "//elsewhere.com", which a browser reads as another site.
  if (url?.origin !== base || url.pathname.startsWith("//")) return "/";
  return url.pathname + url.search + url.hash;
}
