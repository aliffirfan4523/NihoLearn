"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { useOutbox } from "@/components/lesson/useOutbox";
import { isWrote, type LessonWord, type StartedLetter } from "@/lib/town25-learning";
import { keepOffline } from "@/lib/pwa";
import { keepSpot } from "@/lib/street/back";
import { TOWN_COOKIE } from "@/lib/town-choice";
import { useStore } from "@/lib/store";
import { adopt, saveKey, syncTown } from "./town25-sync";

/*
 * The town seen from above (2.5D) is the street. A device that asked for the older walking street keeps it:
 * the button in the town's Settings or /street?town=old goes there, the button on that street or ?town=new comes back.
 * The town is its own page, built from lib/town25, with its own money and bag, kept with the account.
 */
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};
/** Kept here too, for a browser that will not remember anything. */
let asked: boolean | null = null;
// In a cookie, so that the server draws the right one of the two from the start.
const chosen = () => asked ?? !document.cookie.includes(`${TOWN_COOKIE}=off`);
function chooseTown(on: boolean) {
  asked = on;
  document.cookie = `${TOWN_COOKIE}=${on ? "on" : "off"}; path=/; max-age=34560000; samesite=lax`;
  listeners.forEach((listener) => listener());
}

/** On the older street, beside the purse: the way back to the town, without opening or scrolling anything. */
export function NewTownButton() {
  return (
    <button type="button" onClick={() => chooseTown(true)} className="px-key flex h-11 items-center bg-sheet px-3.5 pb-1 text-[16px] font-black text-ink">
      New town
    </button>
  );
}

interface Learned {
  owner: string;
  /** Kana and kanji already written from memory, so the town does not teach them again. */
  known: string;
  kanji: string;
  /** Letters with a review schedule: writing one of these from memory in the town counts. */
  started: StartedLetter[];
  words: LessonWord[];
  /** How much help the story holds back (helpLevel). */
  level: number;
  /** The lesson houses whose letters are all written, by shop id. */
  open: string[];
  /** What each lesson house offers indoors, by shop id: the button's words and the page it leads to. */
  inside: Record<string, [string, string]>;
  /** The next house of each street and the lesson that opens it. */
  next: { id: string; sign: string; missing: string[]; path: string }[];
}

export function NewTown({ children, initial, ...learned }: Learned & { children: ReactNode; /** What the server read from the cookie. */ initial: boolean }) {
  const on = useSyncExternalStore(subscribe, chosen, () => initial);

  useEffect(() => {
    const address = new URL(window.location.href);
    const asked = address.searchParams.get("town");
    if (asked !== "new" && asked !== "old") return;
    chooseTown(asked === "new");
    address.searchParams.delete("town");
    window.history.replaceState(window.history.state, "", address);
  }, []);

  // The server leaves the older street out while the town is chosen, so ask it again after a change.
  const router = useRouter();
  const missing = !on && !children;
  useEffect(() => {
    if (missing) router.refresh();
  }, [missing, router]);

  if (on) return <Town {...learned} />;
  return missing ? <div role="status" className="grid min-h-[60dvh] place-items-center">よみこみ ちゅう… Loading</div> : children;
}

const frame = "fixed inset-0 z-[100] h-dvh w-full border-0";

/** The longest the town waits for the account before opening with what this device has. */
const WAIT = 4000;

/** A link into the street, said as the town names it: a house, a shop, Tama's house or a whole street. */
function linked(search: string) {
  const asked = new URLSearchParams(search);
  const at = asked.get("at");
  return asked.get("house") ?? asked.get("place") ?? (asked.get("home") === "tama" ? "tama-home" : at ? `at:${at}` : "");
}

/**
 * The town is usually reached by a tap, which the service worker does not see as opening a page.
 * So once it has arrived, ask for it to be kept, with the scripts and fonts it used.
 */
function keepTown(town: HTMLIFrameElement) {
  const used = [window, town.contentWindow!].flatMap((from) => from.performance.getEntriesByType("resource").map((entry) => entry.name));
  if (navigator.onLine) void keepOffline(["/street", "/town25/index.html?app"], used.filter((name) => /\/(_next\/static|town25\/fonts)\//.test(name)));
}

/** So that the arrow keys walk as soon as the town is there, without a click first. */
function takeKeys(town: HTMLIFrameElement) {
  if (document.activeElement !== document.body) return;
  town.focus({ preventScroll: true });
  town.contentDocument?.getElementById("view")?.focus({ preventScroll: true });
}

/** Only a page of this app, never another site. */
const ownPage = (path: unknown): path is string => typeof path === "string" && /^\/(?![\/\\])/.test(path);

function Town({ owner, known, kanji, started, words, level, next, open, inside }: Learned) {
  const { save } = useOutbox(owner);
  /** 0 while the account is being read. It goes up when another device's progress arrives, and the town opens afresh. */
  const [opening, setOpening] = useState(0);
  /** The opening whose page has arrived. The town is large, and a slow line would show nothing until then. */
  const [arrived, setArrived] = useState(0);
  const router = useRouter();
  const [go] = useState(() => (typeof window === "undefined" ? "" : linked(window.location.search)));

  useEffect(() => {
    let gone = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    // One at a time, so that two saves never start from the same copy.
    let queue = Promise.resolve();
    const sync = (look: boolean, signal?: AbortSignal) => {
      queue = queue.then(async () => {
        // Without a connection the town goes on, and the next save sends everything.
        const changed = await syncTown(owner, look, signal).catch(() => false);
        if (changed && !gone) setOpening((n) => n + 1);
      });
      return queue;
    };
    adopt(owner);
    void sync(true, AbortSignal.timeout(WAIT)).then(() => !gone && setOpening((n) => n || 1));

    const soon = (event: StorageEvent) => {
      if (event.key !== saveKey(owner)) return;
      clearTimeout(timer);
      timer = setTimeout(() => void sync(false), 1500);
    };
    // Coming back to the page may find that another device has been playing.
    const back = () => {
      clearTimeout(timer);
      void sync(!document.hidden);
    };
    const leave = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (event.data === "town25:leave") chooseTown(false);
      else if (event.data?.type === "town25:pref") {
        const { listening, speaking, music, showRomaji } = (event.data.change ?? {}) as Record<string, unknown>;
        if (typeof listening === "boolean") useStore.getState().setPreference({ listening });
        if (typeof music === "boolean") useStore.getState().setPreference({ music });
        if (typeof showRomaji === "boolean") useStore.getState().setPreference({ showRomaji });
        if (speaking === "on") useStore.getState().setPreference({ speaking });
      }
      else if (event.data?.type === "town25:open" && ownPage(event.data.path)) {
        // The page it goes to then offers the way back, to the same house if it was one.
        keepSpot({ address: event.data.from ? `/street?house=${encodeURIComponent(event.data.from)}` : "/street", x: 0, play: false });
        router.push(event.data.path);
      }
    };
    window.addEventListener("storage", soon);
    window.addEventListener("online", back);
    document.addEventListener("visibilitychange", back);
    window.addEventListener("message", leave);
    return () => {
      gone = true;
      clearTimeout(timer);
      void sync(false);
      window.removeEventListener("storage", soon);
      window.removeEventListener("online", back);
      document.removeEventListener("visibilitychange", back);
      window.removeEventListener("message", leave);
    };
  }, [owner, router]);

  // The town only says which letter was written. What it means for the reviews is decided here.
  useEffect(() => {
    const wrote = (event: MessageEvent) => {
      if (event.origin !== window.location.origin || !isWrote(event.data)) return;
      const item = started.find((one) => one.letter === event.data.letter);
      if (item) save({ kind: item.kind, itemId: item.itemId, mode: "write", correct: event.data.correct });
    };
    window.addEventListener("message", wrote);
    return () => window.removeEventListener("message", wrote);
  }, [started, save]);

  // The town lies over the app's menus, so they are taken out of reach of the keyboard and screen readers too.
  useEffect(() => {
    const covered = [...document.querySelectorAll<HTMLElement>('nav, a[href="#content"]')];
    covered.forEach((one) => (one.inert = true));
    return () => covered.forEach((one) => (one.inert = false));
  }, []);

  return (
    <>
      {opening > 0 && <iframe key={opening} onLoad={(event) => { setArrived(opening); keepTown(event.currentTarget); takeKeys(event.currentTarget); }} title="Your town" src={`/town25/index.html?app#known=${encodeURIComponent(known)}&owner=${encodeURIComponent(owner)}&kanji=${encodeURIComponent(kanji)}&words=${encodeURIComponent(JSON.stringify(words.map((w) => [w.word, w.meaning])))}&level=${level}&open=${open.join(",")}&inside=${encodeURIComponent(JSON.stringify(inside))}&next=${encodeURIComponent(JSON.stringify(next))}${go ? `&go=${encodeURIComponent(go)}` : ""}`} allow="autoplay; fullscreen; microphone" className={frame} />}
      {arrived !== opening || !opening ? (
        <div role="status" className={`${frame} z-[101] grid place-items-center bg-paper text-ink`}>
          よみこみ ちゅう… Loading
        </div>
      ) : null}
    </>
  );
}
