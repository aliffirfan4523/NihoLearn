"use client";

import { useEffect, useState } from "react";
import { Ja } from "@/components/path/Ja";
import { logPractice } from "@/components/practice/log-practice";
import type { Back } from "@/components/practice/PracticeFrame";
import { RoundSummary } from "@/components/practice/RoundSummary";
import { StartPanel } from "@/components/practice/StartPanel";
import { TamaAsks } from "@/components/street/TamaAsks";
import { TraceSquare } from "@/components/trace/TraceSquare";
import { BOX } from "@/components/trace/usePen";
import { ActionBar } from "@/components/ui/ActionBar";
import { Button } from "@/components/ui/Button";
import { FlowerMark } from "@/components/ui/Marks";
import { attempts, explain, pathsOf, startOf, strokeSeconds, turned, writingOrder, type Attempt, type Mark, type Subject } from "@/lib/practice/teach-tama";
import { cn } from "@/lib/utils";
import { useScrollHere } from "@/lib/use-scroll-here";
import styles from "./TeachTama.module.css";

/** Seconds the pen is off the paper between strokes. */
const LIFT = 0.3;

const MARKS: { mark: Mark; label: string }[] = [
  { mark: "right", label: "Well done, Tama" },
  { mark: "order", label: "Wrong order" },
  { mark: "direction", label: "Wrong direction" },
];

export function TeachTama({ subjects, best, back }: { subjects: Subject[]; best: number; back: Back }) {
  const [round, setRound] = useState<Attempt[] | null>(null);
  const [record, setRecord] = useState(best);

  if (round) return <Run back={back} round={round} best={record} onResult={(right) => setRecord(Math.max(record, right))} onEnd={() => setRound(null)} />;
  return (
    <StartPanel>
      {record > 0 && <p className="text-[17px]">Your best: <strong>{record} marked right</strong></p>}
      <Button variant="start" className="min-h-16 px-8 text-xl" onClick={() => setRound(attempts(subjects))}>Start marking</Button>
    </StartPanel>
  );
}

function Run({ back, round, best, onResult, onEnd }: { back: Back; round: Attempt[]; best: number; onResult: (right: number) => void; onEnd: () => void }) {
  const top = useScrollHere<HTMLDivElement>();
  const [record] = useState(best);
  const [index, setIndex] = useState(0);
  const [given, setGiven] = useState<Mark | null>(null);
  const [teaching, setTeaching] = useState(false);
  const [taught, setTaught] = useState(false);
  const [plays, setPlays] = useState(0);
  const [right, setRight] = useState(0);
  const [missed, setMissed] = useState<Attempt[]>([]);
  const [over, setOver] = useState(false);
  const tama = round[index];
  const slipped = tama.glyphs[tama.at];
  // The writing square is taller than Tama's page, so the game moves up to keep its buttons on screen.
  useEffect(() => {
    if (teaching) top.current?.scrollIntoView({ block: "start" });
  }, [teaching, top]);
  const correct = given === tama.mark;

  function finish(marked: number, total: number) {
    if (total > 0) logPractice({ activity: "teach-tama", minutes: 2, right: marked, total });
    onResult(marked);
    setOver(true);
  }

  function mark(choice: Mark) {
    setGiven(choice);
    if (choice === tama.mark) setRight(right + 1);
    else setMissed([...missed, tama]);
  }

  function next() {
    if (index + 1 === round.length) return finish(right, round.length);
    setIndex(index + 1);
    setGiven(null);
    setTeaching(false);
    setTaught(false);
    setPlays(0);
  }

  if (over) {
    return (
      <RoundSummary
        heading={`${right} of ${right + missed.length} marked right`}
        best={right > record && record > 0 ? "Your best so far." : record > 0 ? `Your best is ${Math.max(record, right)}.` : undefined}
        right={right}
        total={right + missed.length}
        toReview={missed.map((a) => `${a.text}, ${a.said}. ${a.mark === "right" ? "Tama had written it correctly." : explain(a).replace(/\bI /, "Tama ")}`)}
        onAgain={onEnd}
        back={back}
      />
    );
  }

  return (
    <div ref={top} data-play="game" className="flex max-w-[400px] scroll-mt-3 flex-col gap-3.5 playing:gap-2">
      <div className="flex items-center justify-between gap-4 text-lg font-bold">
        <button type="button" onClick={() => finish(right, right + missed.length)} className="min-h-11 text-base text-main underline underline-offset-4">Stop</button>
        {/* Up here, where it takes no room from the writing square. */}
        {teaching && !taught && (
          <button type="button" onClick={next} className="min-h-11 text-base text-main underline underline-offset-4">Skip</button>
        )}
        <span>{index + 1} of {round.length}</span>
      </div>
      <TamaAsks right={given === null ? null : correct}>
        <h2 className="text-xl leading-tight font-black">
          {given === null ? <>I wrote <strong><Ja>{tama.said}</Ja></strong>. Is it right?</> : correct ? "You got it, sensei." : "Look again, sensei."}
        </h2>
        <p role="status" className="min-h-[26px] text-[17px]">
          {given !== null && <Ja>{taught ? "Now I know. Thank you." : explain(tama)}</Ja>}
        </p>
      </TamaAsks>

      {teaching ? (
        <div className="mx-auto w-full max-w-[max(240px,min(400px,calc(100svh-430px)))]">
          <TraceSquare key={index} character={slipped.character} romaji={slipped.name} strokes={slipped.strokes} mode="memory" onComplete={() => setTaught(true)} />
        </div>
      ) : (
        <Page key={`${index} ${plays} ${given !== null}`} tama={tama} marked={given !== null} />
      )}

      {(!teaching || taught) && (
        <ActionBar className="gap-2!">
          {given === null ? (
            <>
              <Button onClick={() => mark("right")}>Well done, Tama</Button>
              <div className="grid grid-cols-2 gap-2">
                {MARKS.slice(1).map(({ mark: choice, label }) => (
                  <Button key={choice} variant="second" className="px-2" onClick={() => mark(choice)}>{label}</Button>
                ))}
              </div>
            </>
          ) : tama.mark !== "right" && !teaching ? (
            <Button onClick={() => setTeaching(true)}>Show Tama how</Button>
          ) : (
            <Button onClick={next}>{index + 1 === round.length ? "See your score" : "Next"}</Button>
          )}
        </ActionBar>
      )}
      {given === null && (
        <button type="button" onClick={() => setPlays(plays + 1)} className="min-h-11 self-center font-bold text-main underline underline-offset-4">
          Watch again
        </button>
      )}
    </div>
  );
}

/**
 * Tama's page, one square for each character, written one after the other.
 * Once marked, red numbers show the right way: where each stroke starts, and in what order.
 */
function Page({ tama, marked }: { tama: Attempt; marked: boolean }) {
  const alone = tama.glyphs.length === 1;
  // The squares of a word are small, so their numbers are drawn larger.
  const radius = alone ? 6 : 8.5;
  // Each stroke waits for every one before it, in this square and the squares to its left.
  const times = tama.glyphs.map((glyph, at) => writingOrder(tama, at).map((stroke) => ({ stroke, time: strokeSeconds(glyph, stroke) })));
  const squares = tama.glyphs.map((glyph, at) => ({
    glyph,
    strokes: times[at].map(({ stroke, time }, i) => ({
      stroke,
      time,
      wait: [...times.slice(0, at).flat(), ...times[at].slice(0, i)].reduce((all, before) => all + before.time + LIFT, LIFT),
      backwards: turned(tama, at, stroke),
    })),
  }));
  return (
    <div
      role="img"
      aria-label={`Tama's writing of ${tama.said}`}
      className={cn("relative mx-auto grid w-full gap-2", alone ? "max-w-[max(180px,min(340px,calc(100svh-430px)))]" : "max-w-[400px]")}
      style={alone ? undefined : { gridTemplateColumns: `repeat(${tama.glyphs.length}, minmax(0, 1fr))` }}
    >
      {squares.map(({ glyph, strokes }, at) => {
        const paths = pathsOf(glyph);
        // With motion off, Tama's own numbers are the only clue to how it was written, so they show before the mark too.
        const numbered = marked ? paths.map((_, stroke) => ({ stroke, backwards: false })) : strokes;
        return (
          <svg key={at} viewBox={`0 0 ${BOX} ${BOX}`} aria-hidden className="block aspect-square w-full px bg-sheet" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M54.5 0V109M0 54.5H109" className="stroke-line" strokeWidth={0.6} strokeDasharray="3 3" />
            {strokes.map(({ stroke, wait, time, backwards }) => (
              <path
                key={stroke}
                data-testid="tama-stroke"
                data-glyph={at}
                data-stroke={stroke}
                data-backwards={backwards || undefined}
                d={paths[stroke]}
                pathLength={1}
                strokeWidth={glyph.strokes ? 4.5 : 6}
                className={cn("stroke-ink", !marked && styles.ink, !marked && backwards && styles.back)}
                style={{ "--wait": `${wait}s`, "--time": `${time}s` } as React.CSSProperties}
              />
            ))}
            {numbered.map(({ stroke, backwards }, i) => {
              const [x, y] = startOf(glyph, stroke, backwards);
              return (
                <g key={stroke} className={marked ? undefined : "hidden motion-reduce:block in-[.still]:block"}>
                  <circle cx={x} cy={y} r={radius} className="fill-sheet stroke-mark" strokeWidth={1.2} />
                  <text x={x} y={y + radius / 2} textAnchor="middle" fontSize={radius * 1.5} fontWeight={700} className="fill-mark-text">{i + 1}</text>
                </g>
              );
            })}
          </svg>
        );
      })}
      {marked && tama.mark === "right" && <FlowerMark label="" animate className="pointer-events-none absolute -right-2 -bottom-2 size-20" />}
    </div>
  );
}
