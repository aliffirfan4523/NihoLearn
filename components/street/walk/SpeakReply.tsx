"use client";

import { Mic, Square } from "lucide-react";
import { useContext, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { TalkTools } from "@/components/street/walk/Conversation";
import { Button } from "@/components/ui/Button";
import { stopJapaneseAudio } from "@/lib/audio";
import { holdMusic } from "@/lib/music";
import { needsReading, replySaid, type Reply } from "@/lib/speech/match";
import { WHERE_VOICE_GOES } from "@/lib/speech/notice";
import { recognition, troubleOf, type Recognition } from "@/lib/speech/recognition";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

/** Longer than any reply takes to say. */
const LONGEST = 10_000;

const never = () => () => {};

/** The kana of what was heard with kanji. Without an answer, the text is compared as it is. */
async function read(heard: string[]): Promise<string[]> {
  if (!heard.some(needsReading)) return [];
  const answer = await fetch("/api/speech/reading", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ texts: heard }) })
    .then((response) => (response.ok ? (response.json() as Promise<{ readings: string[] }>) : null))
    .catch(() => null);
  return answer?.readings ?? [];
}

/** The replies of a talk, which can also be said out loud. Where the browser cannot listen there is no button. */
export function SpeakReply({ replies, pick, children }: { replies: Reply[]; pick: (i: number) => void; children: ReactNode }) {
  const tools = useContext(TalkTools);
  const { speaking, setPreference } = useStore();
  const able = useSyncExternalStore(never, () => recognition() !== null, () => false);
  const [state, setState] = useState<"idle" | "asking" | "listening" | "checking">("idle");
  const [note, setNote] = useState("");
  const listener = useRef<Recognition | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  // The answer can come after a reply was tapped, and then it is not wanted.
  const latest = useRef({ replies, pick });
  useEffect(() => {
    latest.current = { replies, pick };
  });

  function drop() {
    clearTimeout(timer.current);
    const old = listener.current;
    listener.current = null;
    old?.abort();
  }
  useEffect(() => drop, []);
  // The music would be heard along with the learner.
  useEffect(() => (state === "listening" ? holdMusic() : undefined), [state]);
  // The next line has other replies.
  const line = replies.map(({ japanese }) => japanese).join();
  useEffect(() => {
    return () => {
      drop();
      setState("idle");
      setNote("");
    };
  }, [line]);

  function listen() {
    const Recognise = recognition()!;
    drop();
    // Or the microphone hears the character instead of the learner.
    stopJapaneseAudio();
    setNote("");
    const mine = new Recognise();
    listener.current = mine;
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
      if (listener.current !== mine) return;
      clearTimeout(timer.current);
      if (!heard.length) {
        setNote(troubleOf(trouble || "no-speech"));
        return setState("idle");
      }
      setState("checking");
      // The likeliest guess needs no help when it is plainly one of the replies.
      let found = replySaid([[heard[0]]], latest.current.replies);
      if (found === null) {
        const readings = await read(heard);
        found = replySaid(heard.map((text, i) => [text, readings[i] ?? ""]), latest.current.replies);
      }
      if (listener.current !== mine) return;
      setState("idle");
      if (found === null) return setNote(`I heard 「${heard[0]}」. Try again, or tap a reply.`);
      latest.current.pick(found);
    };
    try {
      mine.start();
    } catch {
      return setNote(troubleOf("start"));
    }
    setState("listening");
    timer.current = setTimeout(() => mine.stop(), LONGEST);
  }

  function press() {
    if (state === "listening") return listener.current?.stop();
    if (speaking === "ask") return setState("asking");
    listen();
  }

  if (!able || speaking === "off") return children;
  const listening = state === "listening";
  return (
    <>
      {tools && createPortal(
        <button type="button" aria-label={listening ? "Stop listening" : "Speak your reply"} aria-pressed={listening} disabled={state === "checking"} onClick={press} className={cn("walk-speak px-key flex h-10 min-w-10 shrink-0 items-center justify-center gap-1.5 px-2.5 pb-1 text-[15px] font-bold", listening ? "bg-gold text-cocoa" : "bg-sheet")}>
          {listening ? <Square aria-hidden className="size-4 fill-current" /> : <Mic aria-hidden className="size-5" />}
          {/* On a narrow phone the picture is enough, and the buttons stay on one line. */}
          <span className="hidden @[380px]:inline">{listening ? "Stop" : "Speak"}</span>
        </button>,
        tools,
      )}
      {state === "asking" ? (
        <div role="group" aria-label="Before the microphone turns on" className="walk-notice flex flex-col gap-2.5">
          <p className="text-[15px] leading-snug">{WHERE_VOICE_GOES}</p>
          <div className="flex flex-wrap justify-end gap-3">
            <Button variant="second" className="px-4" onClick={() => setState("idle")}>Not now</Button>
            <Button className="px-4" onClick={() => { setPreference({ speaking: "on" }); listen(); }}>Use the microphone</Button>
          </div>
        </div>
      ) : (
        <>
          <p role="status" className={cn("walk-heard text-[15px] leading-snug", (state !== "idle" || note) && "mb-2")}>
            {listening ? "Listening. Say one of the replies." : state === "checking" ? "Checking..." : note}
          </p>
          {children}
        </>
      )}
    </>
  );
}
