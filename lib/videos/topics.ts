/** What each video is about, by YouTube id. A video that is not listed shows under "All topics" only. */
export const TOPICS = ["News", "Daily life", "Food", "Travel", "Culture", "Study tips", "Work and life", "Animals"] as const;

export type Topic = (typeof TOPICS)[number];

export const VIDEO_TOPICS: Record<string, Topic> = {
  "XcgzoXpi-ms": "News",
  JTPl2h13fXg: "News",
  "2lBvQssEtj4": "News",
  KUiEZl08OgE: "News",
  Jh2C7JlWGKU: "Daily life",
  JYEutL_zQQc: "Daily life",
  pmMKl1YcsGY: "Daily life",
  tupRbmVM9Wc: "Daily life",
  ZcIngX52Eps: "Daily life",
  "2n_6JT1nmf4": "Food",
  K8h6tzGEyuw: "Travel",
  PLwEQlVnbbo: "Culture",
  DW9aqgCG2hY: "Study tips",
  "CFGfin-I5pc": "Study tips",
  nYSkJM3cjAU: "Study tips",
  XkJ2qeynXgM: "Work and life",
  "2rwRl9OCQ94": "Work and life",
  "f9jONk-6Ha8": "Work and life",
  GXiztihI9QM: "Animals",
};
