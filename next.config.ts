import type { NextConfig } from "next";

/** Pages that were merged into others or put away. Their code and saved results are kept. */
const moved: Record<string, string> = {
  "/roadmap": "/",
  "/stats": "/progress",
  "/sessions": "/progress",
  "/sessions/new": "/progress",
  "/progress/:part": "/progress",
  "/profile/settings": "/settings",
  "/practice/reading": "/stories",
  "/practice/words": "/practice/vocabulary",
  "/practice/reverse-translation": "/practice/vocabulary?way=japanese",
  ...Object.fromEntries(
    [
      "word-association",
      "furigana-drill",
      "grammar-patterns",
      "kanji-context",
      "keigo-converter",
      "daily",
      "exam",
    ].map((mode) => [`/practice/${mode}`, "/practice"]),
  ),
};

/** What a browser may do with any page or file here. */
const protections = [
  // Another site can't put these pages in a frame and pass its own buttons off as theirs. The town frames our own page.
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'self'; base-uri 'self'; object-src 'none'" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Other sites learn the address of this site and nothing after it.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Speaking a reply uses the microphone. Nothing here uses the others.
  { key: "Permissions-Policy", value: "microphone=(self), camera=(), geolocation=(), payment=(), usb=()" },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // The dictionary for reading what a browser heard is loaded by its path, which the build cannot follow.
  outputFileTracingIncludes: { "/api/speech/reading": ["./node_modules/@sglkc/kuromoji/dict/**"], "/api/read": ["./node_modules/@sglkc/kuromoji/dict/**"] },
  async headers() {
    // A recording is heard many times and hardly ever made again. A new mix of a song gets a new name.
    return [
      { source: "/:path*", headers: protections },
      { source: "/meows/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=2592000" }] },
      { source: "/music/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=2592000" }] },
      { source: "/voices/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=2592000" }] },
      // The handwriting readers. Their addresses carry a version, see lib/recognise/reader.ts.
      { source: "/models/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
      // Always asked for again, so a fix to offline opening arrives at once.
      { source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache" }] },
    ];
  },
  async redirects() {
    return Object.entries(moved).map(([source, destination]) => ({ source, destination, permanent: false }));
  },
};

export default nextConfig;
