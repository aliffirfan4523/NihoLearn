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

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // The dictionary for reading what a browser heard is loaded by its path, which the build cannot follow.
  outputFileTracingIncludes: { "/api/speech/reading": ["./node_modules/@sglkc/kuromoji/dict/**"], "/api/read": ["./node_modules/@sglkc/kuromoji/dict/**"] },
  async headers() {
    // A recording is heard many times and hardly ever made again.
    return [
      { source: "/meows/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=2592000" }] },
      { source: "/voices/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=2592000" }] },
      // Always asked for again, so a fix to offline opening arrives at once.
      { source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache" }] },
    ];
  },
  async redirects() {
    return Object.entries(moved).map(([source, destination]) => ({ source, destination, permanent: false }));
  },
};

export default nextConfig;
