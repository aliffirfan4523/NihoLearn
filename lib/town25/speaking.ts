/**
 * Saying a reply out loud, as on the usual street (components/street/walk/SpeakReply.tsx): the browser writes down
 * what it hears and lib/speech/match.ts says which reply that was. Tapping a reply always works.
 */
import { needsReading, replySaid, type Reply } from "@/lib/speech/match";
import { WHERE_VOICE_GOES } from "@/lib/speech/notice";
import { recognition, troubleOf, type Recognition } from "@/lib/speech/recognition";
import { appPref, setAppPref } from "./apppref";

/** Longer than any reply takes to say. */
const LONGEST = 10_000;

/** The kana of what was heard with kanji. Without an answer, the text is compared as it is. */
async function read(heard: string[]): Promise<string[]> {
  if (!heard.some(needsReading)) return [];
  const answer = await fetch("/api/speech/reading", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ texts: heard }) })
    .then((response) => (response.ok ? (response.json() as Promise<{ readings: string[] }>) : null))
    .catch(() => null);
  return answer?.readings ?? [];
}

export function speaker(button: HTMLButtonElement, tell: (note: string, calm?: boolean) => void, quiet: (on: boolean) => void) {
  let replies: Reply[] = [];
  let pick: (i: number) => void = () => {};
  let listener: Recognition | null = null;
  let timer: ReturnType<typeof setTimeout>;
  /** Where the voice goes has been said, and the next press agrees to it. */
  let told = false;
  let agreed = false;

  const show = (listening: boolean) => {
    button.setAttribute("aria-pressed", String(listening));
    button.setAttribute("aria-label", listening ? "Stop listening" : "Speak your reply");
    quiet(listening);
  };
  function drop() {
    clearTimeout(timer);
    const old = listener;
    listener = null;
    old?.abort();
    if (old) show(false);
  }
  function listen() {
    const Recognise = recognition()!;
    drop();
    const mine = new Recognise();
    listener = mine;
    let heard: string[] = [];
    let trouble = "";
    mine.lang = "ja-JP";
    mine.maxAlternatives = 5;
    mine.onresult = (event) => {
      heard = Array.from(event.results[0], ({ transcript }) => transcript.slice(0, 100)).slice(0, 5);
    };
    mine.onerror = (event) => {
      trouble = event.error;
    };
    mine.onend = async () => {
      if (listener !== mine) return;
      clearTimeout(timer);
      show(false);
      if (!heard.length) return tell(troubleOf(trouble || "no-speech"));
      tell("Checking...", true);
      // The likeliest guess needs no help when it is plainly one of the replies.
      let found = replySaid([[heard[0]]], replies);
      if (found === null) {
        const readings = await read(heard);
        found = replySaid(heard.map((text, i) => [text, readings[i] ?? ""]), replies);
      }
      // A reply that was tapped in the meantime has already gone on.
      if (listener !== mine) return;
      listener = null;
      if (found === null) return tell(`I heard 「${heard[0]}」. Try again, or tap a reply.`);
      pick(found);
    };
    try {
      mine.start();
    } catch {
      return tell(troubleOf("start"));
    }
    show(true);
    tell("Listening. Say one of the replies.", true);
    timer = setTimeout(() => mine.stop(), LONGEST);
  }
  button.addEventListener("click", () => {
    if (button.getAttribute("aria-pressed") === "true") return listener?.stop();
    if (!agreed && (appPref().speaking ?? "ask") === "ask") {
      if (!told) {
        told = true;
        return tell(`${WHERE_VOICE_GOES} Press the microphone again to use it.`, true);
      }
      agreed = true;
      setAppPref({ speaking: "on" });
    }
    listen();
  });

  /** The replies on the screen, or none. */
  return function offer(said: Reply[], choose: (i: number) => void) {
    drop();
    replies = said;
    pick = choose;
    button.hidden = !said.length || recognition() === null || appPref().speaking === "off";
  };
}
