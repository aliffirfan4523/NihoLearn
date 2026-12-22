import type { NextConfig } from "next";

/** Pages that were merged into others or put away. Their code and saved results are kept. */
const moved: Record<string, string> = {
  "/roadmap": "/",
  "/stats": "/progress",
  "/sessions": "/progress",
  "/sessions/new": "/progress",
  "/progress/:part": "/progress",
  "/profile": "/progress",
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
      "shiritori",
      "daily",
      "exam",
    ].map((mode) => [`/practice/${mode}`, "/practice"]),
  ),
};

const nextConfig: NextConfig = {
  reactStrictMode: true,
  async redirects() {
    return Object.entries(moved).map(([source, destination]) => ({ source, destination, permanent: false }));
  },
};

export default nextConfig;
