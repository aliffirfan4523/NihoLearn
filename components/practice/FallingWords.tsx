"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { Ja } from "@/components/path/Ja";
import { logPractice } from "@/components/practice/log-practice";
import type { Back } from "@/components/practice/PracticeFrame";
import { StartPanel } from "@/components/practice/StartPanel";
import { FallingWordsDemo } from "@/components/practice/demos/falling-words";
import { RoundSummary } from "@/components/practice/RoundSummary";
import { FallingSky } from "@/components/practice/FallingSky";
import { BigTama } from "@/components/street/BigTama";
import { Burst } from "@/components/street/Fireworks";
import { Button } from "@/components/ui/Button";
import { Segmented } from "@/components/ui/Segmented";
import { answer, cardOf, HEARTS, isOver, newGame, target, tick, wave, type Card, type Falling } from "@/lib/practice/falling";
import { kanaRound, type QuizKana } from "@/lib/practice/kana";
import { shuffle } from "@/lib/practice/steps";
import { matchesReading } from "@/lib/practice/typing";
import { wordStep, type QuizWord } from "@/lib/practice/words";
import { useScrollHere } from "@/lib/use-scroll-here";
import { useStudyTimer } from "@/lib/use-study-timer";
import { cn } from "@/lib/utils";

/** "mine" is every letter and word reached on the path. */
type Pool = "mine" | "hiragana" | "katakana" | "words";
type Items = { kana: QuizKana[]; words: QuizWord[] };
type Way = "pick" | "type";

const DECK = 60;
const firstOf = (list: string) => list.split(/;\s*/)[0];

const letterSteps = (letters: QuizKana[]) => kanaRound(letters, letters, "read", DECK).map((step) => ({ step, reading: step.answer }));

function wordSteps(words: QuizWord[]) {
  const short = words.map((w) => ({ ...w, meaning: firstOf(w.meaning) }));
  return shuffle(short).slice(0, DECK).map((word) => ({ step: wordStep(word, short, "meaning"), reading: firstOf(word.reading) }));
}

function buildDeck(pool: Pool, { kana, words }: Items): Card[] {
  const steps =
    pool === "words" ? wordSteps(words)
      : pool === "mine" ? shuffle([...letterSteps(kana).slice(0, DECK / 2), ...wordSteps(words).slice(0, DECK / 2)])
      : letterSteps(kana.filter((k) => k.type === pool));
  return steps.map(({ step, reading }, i) => ({
    text: step.text ?? "",
    reading,
    options: step.options,
    answer: step.answer,
    reveal: step.reveal,
    // Never the same lane twice in a row, so words don't sit on top of each other.
    lane: (i * 2) % 3,
  }));
}

const ALL_POOLS: { label: string; value: Pool }[] = [{ label: "My stages", value: "mine" }, { label: "Hiragana", value: "hiragana" }, { label: "Katakana", value: "katakana" }, { label: "N5 words", value: "words" }];
const STAGE_POOLS: Record<Exclude<Pool, "mine">, { label: string; value: Pool }[]> = {
  hiragana: [{ label: "Letters", value: "hiragana" }, { label: "Words", value: "words" }],
  katakana: [{ label: "Letters", value: "katakana" }, { label: "Words", value: "words" }],
  words: [],
};

/** `stage` is what a stage on the path teaches most. Then only its own letters and words fall. */
export function FallingWords({ kana, words, mine, stage, back }: Items & { mine?: Items; stage?: Exclude<Pool, "mine">; back: Back }) {
  const [pool, setPool] = useState<Pool>(stage ?? "mine");
  const pools = stage ? STAGE_POOLS[stage] : ALL_POOLS;
  const [way, setWay] = useState<Way>("pick");
  const [fallTime, setFallTime] = useState(14);
  const [deck, setDeck] = useState<Card[] | null>(null);

  if (deck) return <Play back={back} deck={deck} way={way} fallTime={fallTime} onEnd={() => setDeck(null)} />;
  return (
    <StartPanel
      demo={<FallingWordsDemo />}
      choices={
        <>
          {pools.length > 0 && <Segmented label="What falls" options={pools} value={pool} onChange={setPool} />}
          <Segmented label="How to answer" options={[{ label: "Pick", value: "pick" }, { label: "Type the sound", value: "type" }]} value={way} onChange={setWay} />
          <Segmented label="Speed" options={[{ label: "Slow", value: 14 }, { label: "Fast", value: 9 }]} value={fallTime} onChange={setFallTime} />
        </>
      }
    >
      <Button variant="start" className="min-h-16 px-8 text-xl" onClick={() => setDeck(buildDeck(pool, pool === "mine" && mine ? mine : { kana, words }))}>Start</Button>
    </StartPanel>
  );
}

function Play({ back, deck, way, fallTime, onEnd }: { back: Back; deck: Card[]; way: Way; fallTime: number; onEnd: () => void }) {
  const [game, setGame] = useState(() => newGame(deck, fallTime));
  const [paused, setPaused] = useState(false);
  const [typed, setTyped] = useState("");
  const top = useScrollHere<HTMLDivElement>();
  const field = useRef<HTMLInputElement>(null);
  const studiedMinutes = useStudyTimer();
  const over = isOver(game);
  const low = target(game);
  const asked = low && cardOf(game, low);
  const answered = game.caught + game.missed.length;

  useEffect(() => {
    if (paused || over) return;
    let frame = 0;
    let before = performance.now();
    const step = (now: number) => {
      // After a stall the words carry on from where they were.
      const seconds = Math.min(now - before, 100) / 1000;
      before = now;
      setGame((current) => tick(current, seconds));
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [paused, over]);

  useEffect(() => {
    const hide = () => document.hidden && setPaused(true);
    document.addEventListener("visibilitychange", hide);
    return () => document.removeEventListener("visibilitychange", hide);
  }, []);

  useEffect(() => {
    if (way === "type" && !paused) field.current?.focus({ preventScroll: true });
  }, [way, paused]);

  const finish = useEffectEvent(() => {
    logPractice({ activity: "falling-words", minutes: studiedMinutes(), right: game.caught, total: game.caught + game.missed.length });
  });
  useEffect(() => {
    if (over) finish();
  }, [over]);

  const give = (word: Falling, right: boolean) => setGame((current) => answer(current, word, right));

  const pressKey = useEffectEvent((event: KeyboardEvent) => {
    if (way !== "pick" || paused || !low || !asked || event.ctrlKey || event.metaKey || event.altKey) return;
    const option = asked.options[Number(event.key) - 1];
    if (option) give(low, option === asked.answer);
  });
  useEffect(() => {
    const listen = (event: KeyboardEvent) => pressKey(event);
    window.addEventListener("keydown", listen);
    return () => window.removeEventListener("keydown", listen);
  }, []);

  function type(value: string, composing: boolean) {
    const hit = composing ? undefined : [...game.falling].sort((a, b) => b.y - a.y).find((word) => matchesReading(value, cardOf(game, word).reading));
    if (hit && !paused) give(hit, true);
    setTyped(hit ? "" : value);
  }

  if (over) {
    const again = [...new Set(game.missed.map((card) => card.reveal))];
    return <RoundSummary right={game.caught} total={game.caught + game.missed.length} toReview={again} onAgain={onEnd} back={back} />;
  }

  return (
    <div ref={top} data-play className="flex max-w-[560px] scroll-mt-3 flex-col gap-3.5 playing:scroll-mt-20 playing:gap-2.5">
      <div className="flex items-center justify-between gap-4 text-lg font-bold">
        <span>{game.caught} caught, wave {wave(game)}</span>
        <span role="img" aria-label={`${game.hearts} of ${HEARTS} hearts left`} className="flex gap-1">
          {Array.from({ length: HEARTS }, (_, i) => (
            <Heart key={i} full={i < game.hearts} />
          ))}
        </span>
        <Button variant="quiet" small className="mr-[3px]" onClick={() => setPaused(!paused)}>
          {paused ? "Carry on" : "Pause"}
        </Button>
      </div>

      <div className="px relative h-[42dvh] min-h-64 overflow-hidden bg-sheet">
        <FallingSky />
        {paused ? (
          <p className="relative flex h-full items-center justify-center"><span className="px bg-sheet px-5 py-3 font-sign text-xl">Paused</span></p>
        ) : (
          game.falling.map((word) => {
            const card = cardOf(game, word);
            return (
              <div key={word.id} className="absolute inset-x-0 top-0 bottom-[84px]">
                <span
                  lang="ja"
                  style={{ top: `${word.y * 100}%`, left: `${(card.lane * 2 + 1) * (100 / 6)}%` }}
                  className={cn(
                    "paper-lantern absolute -translate-x-1/2 px px-3 py-0.5 font-kana text-[26px] font-semibold whitespace-nowrap",
                    way === "pick" && word.id === low?.id ? "bg-start text-on-start" : "bg-sheet",
                  )}
                >
                  {card.text}
                </span>
              </div>
            );
          })
        )}
        {/* Tama runs to stand under the lowest word. */}
        <div className="absolute bottom-0.5 w-[76px] -translate-x-1/2 transition-[left] duration-300 ease-out" style={{ left: `${((asked?.lane ?? 1) * 2 + 1) * (100 / 6)}%` }}>
          <div key={answered} className={cn("relative", game.last?.right && "tama-jump", game.last?.right === false && "tama-shake")}>
            {game.last?.right && <Burst />}
            <BigTama pose={!game.last ? "look" : game.last.right ? "happy" : "sad"} />
          </div>
        </div>
      </div>

      {way === "pick" ? (
        <div role="group" aria-label={asked ? `Answer for ${asked.text}` : "Answers"} className="grid min-h-[130px] grid-cols-2 gap-4 pt-1">
          {asked?.options.map((option) => (
            <button
              key={option}
              type="button"
              disabled={paused}
              onClick={() => low && give(low, option === asked.answer)}
              className="min-h-14 px-key bg-sheet px-2 pt-1.5 pb-3 text-base leading-tight font-bold"
            >
              {option}
            </button>
          ))}
        </div>
      ) : (
        <label className="flex flex-col gap-1.5 font-bold">
          Type the sound of any word
          <input
            ref={field}
            value={typed}
            disabled={paused}
            autoCapitalize="none"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            onChange={(event) => type(event.target.value, (event.nativeEvent as InputEvent).isComposing)}
            onCompositionEnd={(event) => type(event.currentTarget.value, false)}
            className="min-h-14 px-field bg-sheet px-3.5 text-2xl font-medium"
          />
        </label>
      )}
      <p role="status" className="min-h-[52px] text-[17px]">
        {game.last && (
          <>
            <strong className={game.last.right ? undefined : "text-mark-text"}>{game.last.right ? "Right." : "Missed."}</strong> <Ja>{game.last.card.reveal}</Ja>
          </>
        )}
      </p>
    </div>
  );
}

function Heart({ full }: { full: boolean }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-6" fill={full ? "var(--mark)" : "none"} stroke="var(--mark)" strokeWidth={2} strokeLinejoin="round">
      <path d="M12 20S4 15 4 9a4 4 0 0 1 8-1.5A4 4 0 0 1 20 9c0 6-8 11-8 11z" />
    </svg>
  );
}
