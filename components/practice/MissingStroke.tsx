"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { Ja } from "@/components/path/Ja";
import { logPractice } from "@/components/practice/log-practice";
import type { Back } from "@/components/practice/PracticeFrame";
import { StartPanel } from "@/components/practice/StartPanel";
import { RoundSummary } from "@/components/practice/RoundSummary";
import { BOX, usePen } from "@/components/trace/usePen";
import { TamaAsks } from "@/components/street/TamaAsks";
import { Button } from "@/components/ui/Button";
import { Rails } from "@/components/ui/ProgressBar";
import { checkStroke, puzzles, type Puzzle } from "@/lib/practice/missing";
import { useStore } from "@/lib/store";
import { useScrollHere } from "@/lib/use-scroll-here";
import { inkToPath, kanaPaths } from "@/lib/strokes";
import type { Message } from "@/lib/strokes/messages";

const SECONDS = 60;
const TRIES = 2;
/** How long the whole letter stays before the next one, in milliseconds. */
const LOOK = { found: 700, missed: 1800 };

export function MissingStroke({ letters, best, back }: { letters: { character: string; romaji: string }[]; best: number; back: Back }) {
  const [round, setRound] = useState<Puzzle[] | null>(null);
  const [record, setRecord] = useState(best);

  if (round) return <Run back={back} round={round} best={record} onResult={(found) => setRecord(Math.max(record, found))} onEnd={() => setRound(null)} />;
  return (
    <StartPanel>
      {record > 0 && <p className="text-[17px]">Your best: <strong>{record} found</strong></p>}
      <Button variant="start" className="min-h-16 px-8 text-xl" onClick={() => setRound(puzzles(letters))}>Start 60 seconds</Button>
    </StartPanel>
  );
}

function Run({ back, round, best, onResult, onEnd }: { back: Back; round: Puzzle[]; best: number; onResult: (found: number) => void; onEnd: () => void }) {
  const top = useScrollHere<HTMLDivElement>();
  const strictness = useStore((state) => state.strokeChecking);
  const anyOrder = useStore((state) => state.anyOrder);
  const [startedAt] = useState(() => Date.now());
  const [record] = useState(best);
  const [left, setLeft] = useState(SECONDS);
  const [index, setIndex] = useState(0);
  const [misses, setMisses] = useState(0);
  const [state, setState] = useState<"drawing" | "found" | "missed">("drawing");
  const [message, setMessage] = useState<Message | null>(null);
  const [found, setFound] = useState(0);
  const [missed, setMissed] = useState<Puzzle[]>([]);
  const [stopped, setStopped] = useState(false);
  const over = stopped || left <= 0;
  const puzzle = round[index % round.length];
  const paths = kanaPaths[puzzle.character];

  function giveUp() {
    setMissed([...missed, puzzle]);
    setState("missed");
    setMessage({ text: "This is the one that was gone." });
  }

  const pen = usePen(state === "drawing" && !over, (stroke) => {
    const wrong = checkStroke(puzzle, stroke, strictness, anyOrder);
    if (wrong === "slip") return false;
    if (wrong === null) {
      setFound(found + 1);
      setState("found");
      setMessage({ text: `Right. That is ${puzzle.character}, ${puzzle.romaji}.` });
      return false;
    }
    if (misses + 1 === TRIES) {
      giveUp();
      return false;
    }
    setMisses(misses + 1);
    setMessage(wrong);
    return true;
  });

  useEffect(() => {
    if (over) return;
    const timer = setInterval(() => setLeft(Math.max(0, SECONDS - Math.floor((Date.now() - startedAt) / 1000))), 250);
    return () => clearInterval(timer);
  }, [startedAt, over]);

  const next = useEffectEvent(() => {
    setIndex(index + 1);
    setMisses(0);
    setState("drawing");
    setMessage(null);
    pen.clear();
  });
  useEffect(() => {
    if (state === "drawing" || over) return;
    const timer = setTimeout(() => next(), LOOK[state]);
    return () => clearTimeout(timer);
  }, [state, over]);

  const finish = useEffectEvent(() => {
    if (found + missed.length > 0) logPractice({ activity: "missing-stroke", minutes: 1, right: found, total: found + missed.length });
    onResult(found);
  });
  useEffect(() => {
    if (over) finish();
  }, [over]);

  if (over) {
    const again = [...new Set(missed.map((p) => `${p.character} is ${p.romaji}. Stroke ${p.gone + 1} was gone.`))];
    return (
      <RoundSummary
        heading={`${found} found`}
        best={found > record && record > 0 ? "Your best so far." : record > 0 ? `Your best is ${Math.max(record, found)}.` : undefined}
        right={found}
        total={found + missed.length}
        toReview={again}
        onAgain={onEnd}
        back={back}
      />
    );
  }

  return (
    <div ref={top} data-play="game" className="flex max-w-[400px] scroll-mt-3 flex-col gap-3.5 playing:gap-2">
      <div className="flex items-center justify-between gap-4 text-lg font-bold">
        <button type="button" onClick={() => setStopped(true)} className="min-h-11 text-base text-main underline underline-offset-4">Stop</button>
        <span>{found} found</span>
      </div>
      <TamaAsks right={state === "found" ? true : state === "missed" ? false : null}>
      <h2 className="text-xl leading-tight font-black">Which stroke is missing?</h2>
      <p role="status" className="min-h-[52px] text-[17px]">
        {message?.title && <strong className="text-mark-text">{message.title}. </strong>}
        {message ? <Ja>{message.text}</Ja> : <>This is <strong>{puzzle.romaji}</strong>. Draw the stroke that is gone.</>}
      </p>
      </TamaAsks>
      <svg
        viewBox={`0 0 ${BOX} ${BOX}`}
        role="img"
        aria-label={`Writing square for ${puzzle.romaji}, one stroke missing`}
        {...pen.handlers}
        className="mx-auto block aspect-square w-full max-w-[max(200px,calc(100svh-290px))] cursor-crosshair touch-none px bg-sheet select-none"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M54.5 0V109M0 54.5H109" className="stroke-line" strokeWidth={0.6} strokeDasharray="3 3" />
        {paths.map((d, i) => {
          const gone = i === puzzle.gone;
          if (gone && state === "drawing") return null;
          return <path key={i} d={d} strokeWidth={6} className={gone && state === "missed" ? "stroke-stroke-right" : "stroke-ink"} />;
        })}
        {state === "drawing" && pen.live.length > 0 && (
          <path
            d={inkToPath(pen.live)}
            className={pen.drawing ? "stroke-ink" : "stroke-mark"}
            strokeWidth={pen.drawing ? 6 : 3.5}
            strokeDasharray={pen.drawing ? undefined : "1 6"}
          />
        )}
      </svg>
      <div aria-hidden className="relative h-9"><Rails percent={((SECONDS - left) / SECONDS) * 100} /></div>
      <div className="flex items-center justify-between gap-4">
        <span className="text-muted">{left} seconds left</span>
        <button type="button" disabled={state !== "drawing"} onClick={giveUp} className="min-h-11 font-bold text-main underline underline-offset-4 disabled:opacity-50">
          Show me
        </button>
      </div>
    </div>
  );
}
