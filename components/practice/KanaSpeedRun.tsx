"use client";

import { useEffect, useRef, useState, type SubmitEvent } from "react";
import { Ja } from "@/components/path/Ja";
import { logPractice } from "@/components/practice/log-practice";
import { StartPanel } from "@/components/practice/StartPanel";
import { KanaSpeedDemo } from "@/components/practice/demos/kana-speed";
import { RoundSummary } from "@/components/practice/RoundSummary";
import { Button } from "@/components/ui/Button";
import { Rails } from "@/components/ui/ProgressBar";
import { Segmented } from "@/components/ui/Segmented";
import { shuffle } from "@/lib/practice/steps";
import { matchesKana } from "@/lib/practice/typing";
import { cn } from "@/lib/utils";

const SECONDS = 60;

export interface SpeedKana {
  character: string;
  romaji: string;
  type: string;
  started: boolean;
}

type Pool = "mine" | "hiragana" | "katakana";

export function KanaSpeedRun({ kana }: { kana: SpeedKana[] }) {
  const mine = kana.filter((k) => k.started);
  const [pool, setPool] = useState<Pool>(mine.length >= 5 ? "mine" : "hiragana");
  const [round, setRound] = useState<SpeedKana[] | null>(null);
  const options: { label: string; value: Pool }[] = [
    ...(mine.length >= 5 ? [{ label: "Letters I know", value: "mine" as const }] : []),
    { label: "Hiragana", value: "hiragana" },
    { label: "Katakana", value: "katakana" },
  ];

  if (round) return <Run key={round.map((k) => k.character).join("")} letters={round} onEnd={() => setRound(null)} />;
  return (
    <StartPanel demo={<KanaSpeedDemo />} choices={<Segmented label="Which letters" options={options} value={pool} onChange={setPool} />}>
      <Button variant="start" className="min-h-16 px-8 text-xl" onClick={() => setRound(shuffle(pool === "mine" ? mine : kana.filter((k) => k.type === pool)))}>Start 60 seconds</Button>
    </StartPanel>
  );
}

function Run({ letters, onEnd }: { letters: SpeedKana[]; onEnd: () => void }) {
  const [startedAt] = useState(() => Date.now());
  const [left, setLeft] = useState(SECONDS);
  const [index, setIndex] = useState(0);
  const [typed, setTyped] = useState("");
  const [missed, setMissed] = useState<SpeedKana[]>([]);
  const [last, setLast] = useState<{ right: boolean; kana: SpeedKana } | null>(null);
  const field = useRef<HTMLInputElement>(null);
  const over = left <= 0;
  const right = index - missed.length;
  const current = letters[index % letters.length];

  useEffect(() => {
    field.current?.focus();
    const timer = setInterval(() => setLeft(Math.max(0, SECONDS - Math.floor((Date.now() - startedAt) / 1000))), 250);
    return () => clearInterval(timer);
  }, [startedAt]);

  useEffect(() => {
    if (over && index > 0) logPractice({ activity: "kana-speed", minutes: SECONDS / 60, right, total: index });
    // Only when the time runs out.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [over]);

  if (over) {
    const again = [...new Map(missed.map((k) => [k.character, `${k.character} is ${k.romaji}.`])).values()];
    return <RoundSummary right={right} total={index} toReview={again} onAgain={onEnd} />;
  }

  function answer(isRight: boolean) {
    if (!isRight) setMissed([...missed, current]);
    setLast({ right: isRight, kana: current });
    setIndex(index + 1);
    setTyped("");
  }

  function submit(event: SubmitEvent) {
    event.preventDefault();
    if (typed.trim()) answer(matchesKana(typed, current));
  }

  return (
    <form onSubmit={submit} data-play className="flex max-w-[400px] flex-col gap-4 playing:gap-2">
      <p className="flex justify-between text-lg font-black">
        <span>{left} seconds left</span>
        <span>{right} right</span>
      </p>
      <div aria-hidden className="relative h-9"><Rails percent={((SECONDS - left) / SECONDS) * 100} /></div>
      <p key={index} lang="ja" className="card-flip flex aspect-[4/3] items-center justify-center px bg-sheet font-kana text-[110px] playing:aspect-auto playing:h-32 playing:text-[84px] leading-none font-semibold">
        {current.character}
      </p>
      <label className="flex flex-col gap-1.5 font-bold">
        How do you say it?
        <input
          ref={field}
          value={typed}
          autoCapitalize="none"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          onChange={(event) => {
            const { value } = event.target;
            const composing = (event.nativeEvent as InputEvent).isComposing;
            // A right answer moves on by itself. "n" waits for Enter, since it may be the start of "na".
            if (!composing && value.trim().toLowerCase() !== "n" && matchesKana(value, current)) answer(true);
            else setTyped(value);
          }}
          className="min-h-14 px-field bg-sheet px-3.5 text-2xl font-medium"
        />
      </label>
      <div className="flex gap-3">
        <Button type="submit" className="flex-1">
          Check
        </Button>
        <Button variant="second" onClick={() => { answer(false); field.current?.focus(); }}>
          Skip
        </Button>
      </div>
      <p role="status" className={cn("min-h-7 text-[17px]", last && !last.right && "text-mark-text")}>
        {last && <Ja>{`${last.right ? "Right, " : ""}${last.kana.character} is ${last.kana.romaji}.`}</Ja>}
      </p>
    </form>
  );
}
