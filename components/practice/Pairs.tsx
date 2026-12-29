"use client";

import { useState } from "react";
import { logPractice } from "@/components/practice/log-practice";
import type { Back } from "@/components/practice/PracticeFrame";
import { StartPanel } from "@/components/practice/StartPanel";
import { PairsDemo } from "@/components/practice/demos/things";
import { RoundSummary } from "@/components/practice/RoundSummary";
import { Pixels } from "@/components/street/Pixels";
import { Button } from "@/components/ui/Button";
import { Segmented } from "@/components/ui/Segmented";
import { deal, isFinished, turn, type Pair, type PairGame } from "@/lib/practice/pairs";
import { pawPrint } from "@/lib/street/scenery";
import { useStudyTimer } from "@/lib/use-study-timer";
import { cn } from "@/lib/utils";

type Kind = "letters" | "words";

/** `best` is the fewest turns so far, or null. */
export function Pairs({ letters, words, startWith, best, back }: { letters: Pair[]; words: Pair[]; startWith: Kind; best: number | null; back: Back }) {
  const [kind, setKind] = useState<Kind>(startWith);
  const [record, setRecord] = useState(best);
  const [game, setGame] = useState<PairGame | null>(null);
  const studiedMinutes = useStudyTimer();
  const [beaten, setBeaten] = useState(false);

  if (!game) {
    return (
      <StartPanel
        demo={<PairsDemo />}
        best={record !== null ? `${record} turns` : undefined}
        choices={letters.length > 0 && words.length > 0 && (
          <Segmented label="What to match" options={[{ label: "Letters", value: "letters" }, { label: "Words", value: "words" }]} value={kind} onChange={setKind} />
        )}
      >
        <Button variant="start" className="min-h-16 px-8 text-xl" onClick={() => { setBeaten(false); setGame(deal(kind === "letters" ? letters : words)); }}>Start</Button>
      </StartPanel>
    );
  }

  const all = game.cards.length / 2;
  if (isFinished(game)) {
    return (
      <RoundSummary
        heading={`All ${all} pairs in ${game.turns} turns`}
        best={beaten ? "Your best so far." : record !== null ? `Your best is ${record} turns.` : undefined}
        right={all}
        total={game.turns}
        toReview={game.cards.filter((c) => c.side === "japanese").map(({ pair }) => `${pair.japanese}${pair.reading ? ` (${pair.reading})` : ""} is ${pair.latin}.`)}
        reviewTitle="What you matched"
        onAgain={() => setGame(null)}
        back={back}
      />
    );
  }

  function pick(place: number) {
    const next = turn(game!, place);
    setGame(next);
    if (!isFinished(next)) return;
    logPractice({ activity: "pairs", minutes: studiedMinutes(), right: all, total: next.turns });
    setBeaten(record !== null && next.turns < record);
    setRecord(Math.min(record ?? next.turns, next.turns));
  }

  const [first, second] = game.open.map((place) => game.cards[place].pair);
  return (
    <div data-play="game" className="flex max-w-[560px] flex-col gap-3.5">
      <div className="flex items-center justify-between gap-4 text-lg font-bold">
        <Button variant="quiet" small className="ml-[3px]" onClick={() => setGame(null)}>Stop</Button>
        <span>{game.found.length} of {all} pairs</span>
        <span>{game.turns} {game.turns === 1 ? "turn" : "turns"}</span>
      </div>
      <ul className="grid grid-cols-3 gap-3.5 playing:mx-auto playing:w-full playing:max-w-[max(240px,calc((100svh-130px)*0.75))] sm:grid-cols-4">
        {game.cards.map(({ pair, side }, place) => {
          const found = game.found.includes(pair.id);
          const up = found || game.open.includes(place);
          const japanese = side === "japanese";
          return (
            <li key={place}>
              <button
                type="button"
                aria-label={up ? undefined : `Card ${place + 1}, face down`}
                aria-disabled={found || undefined}
                onClick={() => pick(place)}
                className={cn(
                  "flex aspect-square w-full flex-col items-center justify-center overflow-hidden px-key p-1.5 text-center leading-tight",
                  !up && "bg-start",
                  up && !found && "card-flip bg-sheet",
                  found && "pair-found bg-gold text-cocoa",
                )}
              >
                {!up && (
                  // The back of every card is Tama's paw.
                  <span aria-hidden className="flex size-full items-center justify-center border-[3px] border-white/50"><Pixels picture={pawPrint()} className="w-1/2" /></span>
                )}
                {up && (japanese ? (
                  <span lang="ja" className="flex flex-col gap-1 font-kana font-semibold">
                    <span className={pair.japanese.length > 3 ? "text-xl" : "text-3xl"}>{pair.japanese}</span>
                    {pair.reading && <span className="text-sm">{pair.reading}</span>}
                  </span>
                ) : (
                  <span className={cn("line-clamp-4 font-bold break-words", pair.latin.length <= 4 ? "text-2xl" : "text-[15px]")}>{pair.latin}</span>
                ))}
              </button>
            </li>
          );
        })}
      </ul>
      <p role="status" className="min-h-7 text-[17px]">{second ? `${first.id === second.id ? "" : "Not a pair. "}Turn over another card.` : ""}</p>
    </div>
  );
}
