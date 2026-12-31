"use client";

import { BigTama } from "@/components/street/BigTama";
import { ActionBar } from "@/components/ui/ActionBar";
import { Button } from "@/components/ui/Button";
import { KanaSquare } from "@/components/ui/KanaSquare";
import { FlowerMark, RedCircle } from "@/components/ui/Marks";
import { missReason, plural } from "@/lib/reviews/copy";
import { placeName, useStreetSpot } from "@/lib/street/back";
import type { Unsaved } from "@/components/lesson/useOutbox";
import { MAX_REVIEWS, type LessonItem, type Letter } from "@/lib/reviews/lesson";

export interface Outcome {
  item: LessonItem;
  /** Remembered by the end of the lesson. */
  correct: boolean;
  /** Missed on the first try, so it comes back tomorrow. */
  missed: boolean;
  isNew: boolean;
  mistake?: string;
}

function heading(outcomes: Outcome[]): string {
  const fresh = outcomes.filter((o) => o.isNew);
  const group = fresh.length > 0 ? fresh : outcomes;
  const right = group.filter((o) => o.correct).length;
  const what = fresh.length > 0 ? "new " : "";
  if (group.every((o) => o.item.kind === "kana")) {
    return `You wrote ${right} of ${group.length} ${what}${group.length === 1 ? "letter" : "letters"} from memory`;
  }
  if (group.every((o) => o.item.kind === "kanji")) return `You remembered ${right} of ${group.length} ${what}kanji`;
  return `You remembered ${right} of ${plural(group.length, `${what}${group.every((o) => o.item.kind === "word") ? "word" : "item"}`)}`;
}

export function LessonDone({ outcomes, tomorrow, waiting, limit = MAX_REVIEWS, unsaved, onPractise, onReviewMore, stage }: {
  outcomes: Outcome[];
  /** Items due tomorrow, including the ones from this lesson. */
  tomorrow: number;
  /** Due items this lesson had no room for. */
  waiting: number;
  limit?: number;
  unsaved: Unsaved;
  onPractise: (letter: Letter) => void;
  /** Starts a lesson with the items still due. */
  onReviewMore: () => void;
  stage?: { number: number; title: string };
}) {
  const spot = useStreetSpot();
  const fresh = outcomes.filter((o) => o.isNew);
  const reviews = outcomes.filter((o) => !o.isNew);
  const missed = outcomes.find((o) => !o.correct) ?? outcomes.find((o) => o.missed);
  const missedLetter = outcomes.find((o) => !o.correct && o.item.kind === "kana")?.item as Letter | undefined;
  const name = missed && (missed.item.kind === "word" ? missed.item.text : missed.item.character);

  return (
    <div className="mx-auto flex max-w-[640px] flex-col gap-7">
      <div className="flex items-end gap-5"><BigTama pose="happy" className="w-[150px] md:w-[200px]" /><FlowerMark label="Lesson finished" animate /></div>
      <h1 className="font-sign text-[32px] leading-[1.1] text-balance md:text-[48px]">{heading(outcomes)}</h1>

      <ul className="grid grid-cols-5 gap-3 sm:grid-cols-8">
        {outcomes.map(({ item, correct }) => (
          <li key={item.itemId} className="mb-1 flex flex-col items-center gap-1.5">
            {item.kind === "kana" ? (
              <KanaSquare character={item.character} weight={7} />
            ) : (
              <span lang="ja" className={`flex aspect-square w-full items-center justify-center px bg-sheet p-1 text-center font-kana leading-tight font-semibold break-all ${item.kind === "kanji" ? "text-3xl" : "text-lg"}`}>{item.kind === "kanji" ? item.character : item.text}</span>
            )}
            {correct ? <RedCircle label="From memory" animate /> : <span className="text-[15px] font-bold text-mark-text">Again</span>}
          </li>
        ))}
      </ul>

      {outcomes.some((o) => o.item.kind !== "kanji") && (
        <section aria-labelledby="use-it" className="flex flex-col gap-3">
          <h2 id="use-it" className="font-sign text-xl leading-tight">Use what you know</h2>
          <div className="grid grid-cols-2 gap-3">
            <Button variant="second" href="/practice/word-test">Word test</Button>
            <Button variant="second" href="/practice/kana-speed?pick=words">Speed test</Button>
          </div>
        </section>
      )}

      <div className="flex flex-col gap-3 text-[17px] leading-relaxed">
        {fresh.length > 0 && reviews.length > 0 && (
          <p>From earlier days, you remembered {reviews.filter((o) => o.correct).length} of {reviews.length}.</p>
        )}
        {missed && (
          <p><strong><span lang="ja">{name}</span> comes back tomorrow.</strong> {missReason(missed.mistake)}</p>
        )}
        {waiting > 0 ? (
          <p>{plural(waiting, "more item")} {waiting === 1 ? "is" : "are"} still due. They will wait for you.</p>
        ) : (
          <p>{tomorrow > 0 ? `Tomorrow: ${plural(tomorrow, "review")}, about ${plural(Math.max(1, Math.round(tomorrow / 4)), "minute")}.` : "Nothing is due tomorrow."}</p>
        )}
        {unsaved && (
          <p role="status" className="px bg-sheet p-4">{unsaved === "offline" ? "You are offline." : "We can't reach our server."} This lesson is kept on this device and will be saved when you reconnect.</p>
        )}
      </div>

      <ActionBar className="gap-3 max-md:gap-2 sm:flex-row">
        <Button href={spot?.address ?? "/"}>{spot ? `Back to ${placeName(spot.address)}` : "Finish"}</Button>
        {waiting > 0 && !unsaved && (
          <Button variant="second" onClick={onReviewMore}>Review {Math.min(waiting, limit)} more</Button>
        )}
        {missedLetter && (
          <Button variant="second" onClick={() => onPractise(missedLetter)}><span>Practise <span lang="ja">{missedLetter.character}</span> now</span></Button>
        )}
        {stage && waiting === 0 && <Button variant={missedLetter ? "quiet" : "second"} href={`/path/${stage.number}`}>Stage {stage.number}: {stage.title}</Button>}
      </ActionBar>
    </div>
  );
}
