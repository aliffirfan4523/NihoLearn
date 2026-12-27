// Who gets a reminder, and when. No database and no network, so it can be tested.
import { MAX_REVIEWS } from "@/lib/reviews/lesson";

export const REMINDER_HOURS = [7, 8, 9, 12, 17, 18, 19, 20, 21, 22] as const;
export const DEFAULT_HOUR = 19;

/** The push services that browsers use. Our server sends requests to these addresses and to no others. */
const PUSH_HOSTS = ["fcm.googleapis.com", "android.googleapis.com", "push.services.mozilla.com", "push.apple.com", "notify.windows.com"];

export function isPushEndpoint(value: unknown): value is string {
  if (typeof value !== "string" || value.length > 1000) return false;
  try {
    const url = new URL(value);
    return (
      url.protocol === "https:" &&
      !url.port &&
      !url.username &&
      PUSH_HOSTS.some((host) => url.hostname === host || url.hostname.endsWith(`.${host}`))
    );
  } catch {
    return false;
  }
}

export type Subscription = { endpoint: string; p256dh: string; auth: string; hour: number; timeZone: string };

const isKey = (value: unknown): value is string => typeof value === "string" && /^[A-Za-z0-9_+/=-]{10,200}$/.test(value);

/** What the browser sent, or null when it is not a subscription we can use. */
export function readSubscription(body: unknown): Subscription | null {
  const { subscription, hour, timeZone } = (body ?? {}) as { subscription?: unknown; hour?: unknown; timeZone?: unknown };
  const { endpoint, keys } = (subscription ?? {}) as { endpoint?: unknown; keys?: { p256dh?: unknown; auth?: unknown } };
  const chosen = REMINDER_HOURS.find((value) => value === hour);
  if (!isPushEndpoint(endpoint) || !isKey(keys?.p256dh) || !isKey(keys?.auth) || chosen === undefined) return null;
  if (typeof timeZone !== "string" || !isTimeZone(timeZone)) return null;
  return { endpoint, p256dh: keys.p256dh, auth: keys.auth, hour: chosen, timeZone };
}

export function isTimeZone(value: string) {
  try {
    new Intl.DateTimeFormat("en", { timeZone: value });
    return value.length <= 64;
  } catch {
    return false;
  }
}

/** The date and hour on the learner's own clock, and the offset in the form the review code uses (UTC minus local, in minutes). */
export function localTime(now: Date, timeZone: string) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", { timeZone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" })
      .formatToParts(now)
      .map((part) => [part.type, part.value]),
  );
  const asUtc = Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour, +parts.minute);
  return {
    day: `${parts.year}-${parts.month}-${parts.day}`,
    hour: +parts.hour,
    offset: Math.round((now.getTime() - asUtc) / 60_000),
  };
}

/** Due from the chosen hour until midnight, so a late timer still sends it. Once a day. */
export function isTimeToRemind(now: Date, { hour, timeZone, lastSentOn }: { hour: number; timeZone: string; lastSentOn: string | null }) {
  const local = localTime(now, timeZone);
  return local.hour >= hour && lastSentOn !== local.day;
}

export function reminderText(due: number) {
  // A lesson takes this many. A bigger number after a break only puts people off.
  const ready = Math.min(due, MAX_REVIEWS);
  return {
    title: "Time for Japanese",
    body: due > MAX_REVIEWS ? `${ready} reviews are a good start. The rest can wait.` : due > 0 ? `${ready} ${ready === 1 ? "review is" : "reviews are"} waiting for you.` : "A short lesson keeps it going.",
    url: "/",
  };
}
