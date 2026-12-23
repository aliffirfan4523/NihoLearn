import type { MetadataRoute } from "next";

/** What the phone or computer needs to install the site as an app. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "NihoLearn",
    short_name: "NihoLearn",
    description: "Learn kana and Japanese for the JLPT.",
    start_url: "/",
    display: "standalone",
    background_color: "#D5C4FB",
    theme_color: "#D5C4FB",
    lang: "en",
    categories: ["education"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
