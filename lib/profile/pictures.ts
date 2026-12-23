import type { LookId } from "@/lib/street/people-art";

/** Who a learner can be on their profile: Tama, or someone from the street. */
export const PICTURES = {
  tama: "Tama the cat",
  student: "Student",
  florist: "Florist",
  chef: "Chef",
  painter: "Painter",
  tourist: "Tourist",
  runner: "Runner",
  clerk: "Clerk",
  singer: "Singer",
  granny: "Granny",
  carpenter: "Carpenter",
  samurai: "Samurai",
} satisfies Partial<Record<LookId | "tama", string>>;

export type PictureId = keyof typeof PICTURES;
export const PICTURE_IDS = Object.keys(PICTURES) as PictureId[];
export const isPicture = (id: unknown): id is PictureId => typeof id === "string" && Object.hasOwn(PICTURES, id);

// User.avatarUrl holds either a web address from Google or "town:student". Only the second kind is shown.
const PREFIX = "town:";
export const pictureToStore = (id: PictureId) => `${PREFIX}${id}`;
export function readPicture(stored: string | null): PictureId {
  const id = stored?.startsWith(PREFIX) ? stored.slice(PREFIX.length) : null;
  return isPicture(id) ? id : "tama";
}

export const LONGEST_NAME = 30;

/** A name as it is kept: one line without spare spaces, or null when it is empty or too long. */
export function cleanName(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const name = value.replace(/[\p{Cc}\p{Zl}\p{Zp}\u202a-\u202e\u2066-\u2069]/gu, " ").replace(/\s+/g, " ").trim();
  return name && [...name].length <= LONGEST_NAME ? name : null;
}
