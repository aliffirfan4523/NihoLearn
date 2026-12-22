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
  ...Object.fromEntries(
    [
      "vocabulary",
      "words",
      "reverse-translation",
      "word-association",
      "particles",
      "sentence-scramble",
      "furigana-drill",
      "grammar-patterns",
      "kanji-context",
      "keigo-converter",
      "shiritori",
      "falling-words",
      "daily",
      "conjugation",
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
