"use client";

import { useEffect, useRef, useState } from "react";
import { logPractice } from "@/components/practice/log-practice";
import { GamePanel } from "@/components/street/walk/GamePanel";
import { nameOf } from "@/components/street/walk/names";
import { TalkPanel } from "@/components/street/walk/TalkPanel";
import { TraceSquare } from "@/components/trace/TraceSquare";
import { Button } from "@/components/ui/Button";
import { SoundButton } from "@/components/ui/SoundButton";
import { playJapaneseAudio } from "@/lib/audio";
import { kanaToRomaji } from "@/lib/japanese-utils";
import { yen } from "@/lib/practice/till";
import { eventArt } from "@/lib/street/event-art";
import { dayName, FORTUNES, keepsakeOf, talkOfEvent, yearFrom, type YearEvent } from "@/lib/street/events";
import { drawFortune, drewToday, finishEventTalk, keepStamp, type Gain, type Outcome, type TownSave } from "@/lib/street/save";
import { useStudyTimer } from "@/lib/use-study-timer";

type View = "home" | "words" | "talk" | "write" | "fortune";
type Settle = (change: (save: TownSave) => Outcome) => Gain;

/** What the event's host offers: a talk, its words, a stamp for writing its word, and at New Year a paper fortune. */
export function EventPanel({ event, day, save, settle, preview, close }: {
  event: YearEvent;
  day: string;
  save: TownSave;
  settle: Settle;
  /** A look ahead of time: nothing is paid or kept. */
  preview: boolean;
  close: () => void;
}) {
  const [view, setView] = useState<View>("home");
  const home = () => setView("home");
  const who = event.host;
  const keepsake = keepsakeOf(event, day);
  const stamped = save.stamps.includes(keepsake);
  const pay: Settle = (change) => (preview ? { yen: 0, points: 0 } : settle(change));

  if (view === "talk") {
    return (
      <TalkPanel
        who={who}
        name={nameOf(who)}
        talk={talkOfEvent(event)}
        activity="street-chat"
        finish={(right) => pay((now) => finishEventTalk(now, who, right, day))}
        more={home}
        close={close}
      />
    );
  }
  if (view === "write") return <WriteStamp event={event} stamped={stamped} preview={preview} keep={() => pay((now) => keepStamp(now, keepsake))} back={home} close={close} />;

  const title = `${event.sign}, ${event.meaning}`;
  return (
    <GamePanel look={eventArt(event.id)} title={title} turn={0} turns={0} close={close}>
      {view === "home" && (
        <>
          <p className="text-[15px] leading-snug"><span data-romaji className="font-bold">{event.romaji}. </span>{event.about}</p>
          {preview && <p className="text-[14px] leading-snug font-bold">A look ahead: no yen or stamps today.</p>}
          <div className="grid grid-cols-2 gap-2.5">
            <Button className="min-h-11 px-3" onClick={() => setView("talk")}>Talk</Button>
            <Button variant="second" className="min-h-11 px-3" onClick={() => setView("write")}>{stamped ? "Stamp kept \u2713" : "Get the stamp"}</Button>
            <Button variant="second" className="min-h-11 px-3" onClick={() => setView("words")}>Words</Button>
            {event.id === "new-year" && <Button variant="second" className="min-h-11 px-3" onClick={() => setView("fortune")}>Fortune</Button>}
          </div>
          <p className="text-[13px] leading-tight text-muted">{event.when}. Not checked by a fluent speaker yet.</p>
        </>
      )}
      {view === "words" && (
        <>
          <ul className="flex flex-col gap-2">
            {event.words.map(({ word, romaji, meaning, note }) => (
              <li key={word} className="flex items-center gap-3">
                <SoundButton small speaker={who} text={word} label={`Hear ${romaji}`} />
                <p className="min-w-0 text-[15px] leading-snug">
                  <span lang="ja" className="font-kana text-[19px] font-semibold">{word}</span> <span data-romaji>{romaji}</span>, <b>{meaning}</b>. {note}
                </p>
              </li>
            ))}
          </ul>
          <Button variant="second" className="min-h-11 self-start px-4" onClick={home}>Back</Button>
        </>
      )}
      {view === "fortune" && <Fortune who={who} drawn={drewToday(save, day)} preview={preview} draw={(money) => pay((now) => drawFortune(now, money, day))} back={home} />}
    </GamePanel>
  );
}

function Fortune({ who, drawn, preview, draw, back }: { who: YearEvent["host"]; drawn: boolean; preview: boolean; draw: (yen: number) => Gain; back: () => void }) {
  const [got, setGot] = useState<(typeof FORTUNES)[number] | null>(null);
  function shake() {
    const fortune = FORTUNES[Math.floor(Math.random() * FORTUNES.length)];
    draw(fortune.yen);
    setGot(fortune);
    playJapaneseAudio(fortune.word, { speaker: who, onError: () => {} });
  }
  return (
    <div className="flex flex-col items-center gap-3 text-center">
      {got ? (
        <p role="status" className="leading-snug"><span lang="ja" className="font-kana text-[34px] font-semibold">{got.word}</span><br /><span data-romaji>{got.romaji}</span>, {got.meaning}.{!preview && ` +${yen(got.yen)}`}</p>
      ) : (
        <p className="text-[16px] leading-snug">{drawn && !preview ? "You have drawn today\u2019s fortune. Come back tomorrow." : "Shake the box and draw a paper fortune, an おみくじ."}</p>
      )}
      <div className="flex gap-3">
        {!got && (preview || !drawn) && <Button className="min-h-11 px-4" onClick={shake}>Draw</Button>}
        <Button variant="second" className="min-h-11 px-4" onClick={back}>Back</Button>
      </div>
    </div>
  );
}

/** The event's word, one letter after the other. */
function WriteStamp({ event, stamped, preview, keep, back, close }: { event: YearEvent; stamped: boolean; preview: boolean; keep: () => Gain; back: () => void; close: () => void }) {
  const letters = [...event.write.word];
  const panel = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [traced, setTraced] = useState(false);
  const [done, setDone] = useState<Gain | null>(null);
  const [firstTry, setFirstTry] = useState(0);
  const minutes = useStudyTimer();
  const character = letters[index];
  const romaji = kanaToRomaji(character);
  useEffect(() => {
    panel.current?.focus({ preventScroll: true });
    playJapaneseAudio(character, { onError: () => {} });
  }, [character]);

  function next() {
    if (index + 1 < letters.length) {
      setIndex(index + 1);
      setTraced(false);
      return;
    }
    logPractice({ activity: "street-letter", minutes: minutes(), right: firstTry, total: letters.length });
    setDone(keep());
  }

  return (
    <div
      data-street-game
      className="walk-game @container absolute inset-0 z-10 flex items-center justify-center bg-black/35 p-2 select-text"
      onKeyDown={(e) => {
        if (e.key !== "Escape") return;
        e.stopPropagation();
        close();
      }}
    >
      <div ref={panel} tabIndex={-1} role="group" aria-label={`Write ${event.write.romaji} for the stamp`} className="px max-h-full w-full max-w-[820px] overflow-y-auto bg-paper p-3 outline-none @[900px]:p-6">
        <TraceSquare
          key={index}
          character={character}
          romaji={romaji}
          mode="trace"
          onComplete={({ passed, mistakes }) => {
            if (!passed || traced) return;
            if (mistakes.length === 0) setFirstTry((n) => n + 1);
            setTraced(true);
          }}
          panel={{
            top: (
              <div className="flex items-center gap-3">
                <SoundButton small speaker={event.host} text={event.write.word} label={`Hear ${event.write.romaji}`} />
                <h2 className="min-w-0 flex-1 text-[17px] leading-tight font-black @[900px]:text-[22px]">
                  <span lang="ja" className="font-kana">{event.write.word}</span>, {event.write.meaning}. Letter {index + 1} of {letters.length}
                </h2>
                <button type="button" aria-label="Close" onClick={close} className="px-key flex size-11 shrink-0 items-center justify-center bg-sheet pb-1 text-[22px] leading-none font-black">{"\u00d7"}</button>
              </div>
            ),
            end: done ? (
              <div className="flex items-center justify-between gap-3">
                <p role="status" className="text-[16px] leading-snug font-bold">
                  {preview ? "That is the word." : done.yen > 0 ? `Stamp kept! +${yen(done.yen)}` : "You have this stamp already."}
                </p>
                <Button className="shrink-0 px-5" onClick={back}>Done</Button>
              </div>
            ) : traced && (
              <div className="flex justify-end">
                <Button autoFocus className="px-5" onClick={next}>{index + 1 < letters.length ? "Next letter" : stamped || preview ? "Finish" : "Take the stamp"}</Button>
              </div>
            ),
          }}
        />
      </div>
    </div>
  );
}

/** The year at a glance, from any street: what is on, what comes next and which stamps are kept. */
export function CalendarPanel({ day, save, go, close }: { day: string; save: TownSave; /** Takes the train to the town. */ go: () => void; close: () => void }) {
  const coming = yearFrom(day);
  const now = coming[0]?.from <= day ? coming[0] : null;
  const kept = save.stamps.length;
  return (
    <GamePanel look={eventArt(coming[0].event.id)} title="The year in Japan" turn={0} turns={0} close={close}>
      <p className="text-[15px] leading-snug">
        {now ? <><b>Now: <span lang="ja" className="font-kana">{now.event.sign}</span>, {now.event.meaning}.</b> Find {nameOf(now.event.host)} on your street or in the town.</> : <>Next: <b><span lang="ja" className="font-kana">{coming[0].event.sign}</span>, {coming[0].event.meaning}</b>, from {dayName(coming[0].from)}.</>}
        {" "}{kept} {kept === 1 ? "stamp" : "stamps"} kept.
      </p>
      {now && <Button className="min-h-11 self-start px-4" onClick={go}>Go to the town</Button>}
      <ul aria-label="Events" className="flex flex-col gap-1.5">
        {coming.map(({ event, from, to }) => (
          <li key={event.id} className="px flex items-center gap-3 bg-sheet px-3 py-1.5">
            <p className="min-w-0 flex-1 text-[15px] leading-tight">
              <span lang="ja" className="font-kana text-[17px] font-semibold">{event.sign}</span> {event.meaning}
              <span className="block text-[13px] text-muted">{dayName(from)} to {dayName(to)}</span>
            </p>
            {save.stamps.includes(keepsakeOf(event, from)) && <span className="text-[13px] font-black text-mark-text">Stamp ✓</span>}
          </li>
        ))}
      </ul>
    </GamePanel>
  );
}
