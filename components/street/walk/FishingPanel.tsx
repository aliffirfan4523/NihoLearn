"use client";

import { whichOne } from "@/lib/kana-twins";
import { useEffect, useRef, useState } from "react";
import { logPractice } from "@/components/practice/log-practice";
import { GamePanel, GameResult, usePanel } from "@/components/street/walk/GamePanel";
import { TraceSquare } from "@/components/trace/TraceSquare";
import { Button } from "@/components/ui/Button";
import { SoundButton } from "@/components/ui/SoundButton";
import { playJapaneseAudio } from "@/lib/audio";
import { kanaToRomaji } from "@/lib/japanese-utils";
import { creature, hearRound, writeRound, type Bait, type Creature, type FishingGame } from "@/lib/street/fishing";
import { FISH_PAY, type Gain } from "@/lib/street/save";
import { useStudyTimer } from "@/lib/use-study-timer";

interface Shared {
  /** Letters written from memory so far. */
  known: ReadonlySet<string>;
  /** Pays for the fish. */
  finish: (game: FishingGame, right: number) => Gain;
  close: () => void;
}

const TITLE = "Fishing with Genzou";
const meaningOf = (bait: Bait) => (bait.letter ? bait.romaji : bait.meaning);

/** Out on the old fisherman's boat. */
export function FishingPanel(props: Shared) {
  const [game, setGame] = useState<FishingGame | null>(null);
  // Another round is a new game.
  const [round, setRound] = useState(0);
  const again = () => setRound(round + 1);
  if (game === "hear") return <Hear key={round} {...props} again={again} />;
  if (game === "write") return <Write key={round} {...props} again={again} />;
  return (
    <GamePanel look="fisher" title={TITLE} turn={0} turns={0} close={props.close}>
      <p className="text-[16px] leading-snug">Catch fish and earn {FISH_PAY} yen for each one, once a day for each way.</p>
      <div className="grid gap-3 @[560px]:grid-cols-2">
        <Way name="Hear and catch" text="Listen, then pick the fish that carries what you heard." start={() => setGame("hear")} />
        <Way name="Write and catch" text="Write what the fish wants, stroke by stroke." start={() => setGame("write")} />
      </div>
    </GamePanel>
  );
}

function Way({ name, text, start }: { name: string; text: string; start: () => void }) {
  return (
    <button type="button" onClick={start} className="px-key flex min-h-24 flex-col items-start gap-1 bg-sheet px-4 pt-3 pb-4 text-left focus-visible:outline-3 focus-visible:outline-start">
      <span className="text-[19px] leading-tight font-black">{name}</span>
      <span className="text-[15px] leading-snug">{text}</span>
    </button>
  );
}

/** A fish facing left, drawn in squares. */
function Fish({ colour, className }: { colour: string; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 18 11" shapeRendering="crispEdges" className={className}>
      <path fill="#2A1C18" d="M5 0h6v1h2v1h1v2h2V3h1V2h1v7h-1V8h-1V7h-2v2h-1v1h-2v1H5v-1H3V9H1V7H0V4h1V2h2V1h2z" />
      <path fill={colour} d="M5 1h6v1h2v2h1v1h2V4h1v3h-1V6h-2v1h-1v2h-2v1H5V9H3V8H1V3h2V2h2z" />
      <path fill="#FFFFFF" d="M3 4h2v2H3z" />
      <path fill="#2A1C18" d="M3 4h1v1H3zM8 3h1v5H8z" />
    </svg>
  );
}

/** What has been caught so far. */
function Bucket({ caught }: { caught: Creature[] }) {
  return (
    <ul aria-label="Your bucket" className="flex min-h-8 flex-wrap items-center gap-x-3 gap-y-1">
      {caught.map((c, i) => (
        <li key={i} className="flex items-center gap-1 text-[14px] leading-none">
          <Fish colour={c.colour} className="h-5 w-auto" />
          <span lang="ja" className="font-kana text-[16px] font-semibold">{c.japanese}</span>
          <span className="sr-only">, {c.english}</span>
        </li>
      ))}
    </ul>
  );
}

/** Counts the round, pays and writes it down. */
function useRound({ finish }: Shared, game: FishingGame, turns: number) {
  const [turn, setTurn] = useState(0);
  const [caught, setCaught] = useState<Creature[]>([]);
  const [missed, setMissed] = useState<Bait[]>([]);
  const [gain, setGain] = useState<Gain | null>(null);
  const minutes = useStudyTimer();
  return {
    turn,
    caught,
    missed,
    gain,
    result: (bait: Bait, right: boolean) => {
      if (right) setCaught((before) => [...before, creature()]);
      else setMissed((before) => [...before, bait]);
    },
    goOn: () => {
      if (turn + 1 === turns) {
        const right = turns - missed.length;
        logPractice({ activity: "street-fishing", minutes: minutes(), right, total: turns });
        setGain(finish(game, right));
      }
      setTurn(turn + 1);
    },
  };
}

function Result({ state, turns, again, close }: { state: ReturnType<typeof useRound>; turns: number; again: () => void; close: () => void }) {
  return (
    <GamePanel look="fisher" title={TITLE} turn={turns} turns={turns} close={close}>
      <GameResult gain={state.gain} right={turns - state.missed.length} turns={turns} missed={state.missed.map((bait) => [bait.word, meaningOf(bait)])} again={again} close={close} />
      <Bucket caught={state.caught} />
    </GamePanel>
  );
}

function Hear(props: Shared & { again: () => void }) {
  const [round] = useState(() => hearRound(props.known));
  const state = useRound(props, "hear", round.length);
  const [picked, setPicked] = useState<string | null>(null);
  const [hinted, setHinted] = useState(false);
  const [noSound, setNoSound] = useState(false);
  const next = useRef<HTMLButtonElement>(null);
  const cast = round[state.turn];
  const word = cast?.bait.word;

  useEffect(() => {
    if (word) playJapaneseAudio(word, { onError: () => setNoSound(true) });
  }, [word]);
  useEffect(() => {
    if (picked) next.current?.focus({ preventScroll: true });
  }, [picked]);

  if (!cast) return <Result state={state} turns={round.length} again={props.again} close={props.close} />;
  const { bait, fish } = cast;
  const right = picked === bait.word;
  const hear = (rate?: number) => {
    setNoSound(false);
    playJapaneseAudio(bait.word, { rate, onError: () => setNoSound(true) });
  };
  const pick = (one: Bait) => {
    if (picked) return;
    setPicked(one.word);
    state.result(bait, one.word === bait.word);
  };
  return (
    <GamePanel look="fisher" title={TITLE} turn={state.turn} turns={round.length} close={props.close}>
      <div className="flex flex-wrap items-center gap-2">
        <p className="mr-auto text-[17px] font-bold">{noSound ? <>No sound. Catch: {meaningOf(bait)}</> : "Catch what you hear."}</p>
        <Button variant="second" className="min-h-11 px-3 pt-1.5 pb-2.5" onClick={() => hear()}>Again</Button>
        <Button variant="second" className="min-h-11 px-3 pt-1.5 pb-2.5" onClick={() => hear(0.6)}>Slowly</Button>
        {!hinted && !picked && <Button variant="quiet" className="min-h-11 px-1" onClick={() => setHinted(true)}>Hint</Button>}
      </div>
      {hinted && !picked && <p className="text-[15px] leading-tight">It sounds like <b>{bait.romaji}</b>.</p>}
      <div className="fishing-water grid grid-cols-3 gap-2 p-2">
        {fish.map((one, i) => (
          <button
            key={one.word}
            type="button"
            disabled={picked !== null}
            onClick={() => pick(one)}
            data-fish={one.word}
            data-state={!picked ? "swimming" : one.word === bait.word ? "right" : one.word === picked ? "wrong" : "other"}
            className="fishing-fish flex min-h-[88px] flex-col items-center justify-center gap-1 px-1 py-2"
          >
            <Fish colour={["#FF9F86", "#FFC64A", "#C9D6F2"][i]} className="fishing-swim h-9 w-auto" />
            <span className="px bg-sheet px-2 py-0.5 text-center leading-tight text-ink">
              <span lang="ja" className="font-kana text-[20px] font-semibold whitespace-nowrap">{one.word}</span>
              {picked && <span data-romaji className="block text-[13px]">{one.romaji}</span>}
            </span>
          </button>
        ))}
      </div>
      <div className="flex min-h-12 items-center gap-3">
        <p role="status" className="min-w-0 flex-1 text-[16px] leading-snug">
          {picked && (right
            ? <><b>Caught it!</b> <span lang="ja" className="font-kana font-semibold">{bait.word}</span>{bait.letter ? ` is ${bait.romaji}.` : ` is ${bait.meaning}.`}</>
            : <><b>It got away.</b> You heard <span lang="ja" className="font-kana font-semibold">{bait.word}</span>, {meaningOf(bait)}.</>)}
        </p>
        {picked && (
          <Button
            ref={next}
            className="min-h-12 shrink-0 px-4 pt-2 pb-3"
            onClick={() => {
              setPicked(null);
              setHinted(false);
              setNoSound(false);
              state.goOn();
            }}
          >
            {state.turn + 1 === round.length ? "Finish" : "Next"}
          </Button>
        )}
      </div>
      <Bucket caught={state.caught} />
    </GamePanel>
  );
}

function Write(props: Shared & { again: () => void }) {
  const [round] = useState(() => writeRound(props.known));
  const state = useRound(props, "write", round.length);
  // Which letter of the word is being written, whether every one so far came out without help, and whether this one is done.
  const [at, setAt] = useState(0);
  const [clean, setClean] = useState(true);
  const [done, setDone] = useState(false);
  const next = useRef<HTMLButtonElement>(null);
  const { panel, onKeyDown } = usePanel(props.close);
  const bait = round[state.turn];
  const word = bait?.word;

  useEffect(() => {
    if (word) playJapaneseAudio(word, { onError: () => {} });
  }, [word]);
  useEffect(() => {
    if (done) next.current?.focus({ preventScroll: true });
  }, [done]);

  if (!bait) return <Result state={state} turns={round.length} again={props.again} close={props.close} />;
  const letters = [...bait.word];
  const character = letters[at];
  const romaji = kanaToRomaji(character);
  // A letter not learned yet has its pale shape to trace.
  const mode = props.known.has(character) ? "memory" : "trace";
  const last = at + 1 === letters.length;
  const complete = last && done;

  function goOn() {
    setDone(false);
    if (!last) return setAt(at + 1);
    setAt(0);
    setClean(true);
    state.goOn();
  }

  return (
    <div data-street-game className="walk-game @container absolute inset-0 z-10 flex items-center justify-center bg-black/35 p-2 select-text" onKeyDown={onKeyDown}>
      <div ref={panel} tabIndex={-1} role="group" aria-label={TITLE} className="px max-h-full w-full max-w-[820px] overflow-y-auto bg-paper p-3 outline-none @[900px]:p-6">
        <TraceSquare
          key={`${state.turn} ${at}`}
          character={character}
          romaji={romaji}
          mode={mode}
          onComplete={({ passed }) => {
            if (done) return;
            setDone(true);
            const all = clean && passed;
            setClean(all);
            if (last) state.result(bait, all);
          }}
          panel={{
            top: (
              <>
                <div className="flex items-center gap-3">
                  <SoundButton small text={bait.word} label="Hear it again" />
                  <h2 className="min-w-0 flex-1 text-[18px] leading-tight font-black @[900px]:text-[24px]">
                    {bait.letter ? `Write ${bait.romaji}${whichOne(bait.word)}` : <>Write <q>{bait.meaning}</q></>}
                  </h2>
                  <p className="text-[15px] font-bold whitespace-nowrap">{state.turn + 1} of {round.length}</p>
                  <button type="button" aria-label="Close" onClick={props.close} className="px-key flex size-11 shrink-0 items-center justify-center bg-sheet pb-1 text-[22px] leading-none font-black">{"\u00d7"}</button>
                </div>
                {!bait.letter && (
                  <p data-testid="written" className="mt-1 text-center font-kana text-[24px] leading-tight font-semibold tracking-widest" lang="ja">
                    {letters.map((l, i) => (i < at || (i === at && done) ? l : "＿")).join("")}
                  </p>
                )}
              </>
            ),
            // Left out until the letter is done, so that the square keeps its own two buttons.
            end: done ? (
              <div className="flex items-center justify-between gap-3">
                <p role="status" className="text-[16px] leading-snug">
                  {!complete ? "Good. Now the next letter." : clean ? <b>Caught it!</b> : <><b>It got away.</b> Write it without help to catch it.</>}
                </p>
                <Button ref={next} className="shrink-0 px-5" onClick={goOn}>{!last ? "Next letter" : state.turn + 1 === round.length ? "Finish" : "Next fish"}</Button>
              </div>
            ) : undefined,
          }}
        />
      </div>
    </div>
  );
}
