"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { KanaSquare } from "@/components/ui/KanaSquare";
import { readingOf, romajiOf, textOf, type KanjiPart, type StoryWord } from "@/lib/stories/model";

export type SaveState = "none" | "saving" | "failed" | "saved" | "learned";

// Keeps the card short enough to leave the story in view on a phone.
const SMALL = "min-h-12 px-[18px] py-2 text-base";

const HAS_KANJI = /[\u4e00-\u9fff]/;

/** On a small phone the card scrolls, and the drawing would start below its edge. The page stays where it is. */
const intoView = (drawing: HTMLElement | null) => {
  const card = drawing?.closest("section");
  if (card) card.scrollTop = card.scrollHeight;
};

export function WordCard({
  word,
  strokes,
  save,
  onSave,
  onHear,
  onClose,
}: {
  word: StoryWord;
  /** KanjiVG strokes for the kanji in the story. */
  strokes: Record<string, string[]>;
  save: SaveState;
  onSave: () => void;
  onHear: () => void;
  onClose: () => void;
}) {
  const [writing, setWriting] = useState<string | null>(null);
  const text = textOf(word);
  const kanji = word.parts.filter((p): p is KanjiPart => typeof p !== "string");
  const drawn = [...new Set(kanji.flatMap((p) => [...p.kanji]))].filter((character) => strokes[character]);
  const spelling = word.vocab?.word;
  // Only when the story shows the plain dictionary form in kana.
  const inKanji = kanji.length === 0 && !word.note && spelling && HAS_KANJI.test(spelling) ? spelling : null;

  return (
    <>
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-wrap items-baseline gap-x-3.5 gap-y-1">
          <span lang="ja" className="font-kana text-[34px] font-semibold leading-tight lg:text-[44px]">
            {text}
          </span>
          <span data-testid="word-reading" className="text-[17px] font-bold lg:text-[19px]">
            <span lang="ja">{readingOf(word)}</span>
            <span data-romaji>, {romajiOf(word)}</span>
          </span>
        </div>
        <Button variant="quiet" small className="mr-[3px] shrink-0" onClick={onClose}>
          Close
        </Button>
      </div>

      <div className="text-[17px] leading-normal">
        <p data-testid="word-meaning">{word.meaning}</p>
        {kanji.some((p) => p.meaning) && (
          <p className="text-muted">
            {kanji.filter((p) => p.meaning).map((p, i) => (
              <span key={i}>
                {i > 0 && "; "}
                <span lang="ja">{p.kanji}</span> {p.meaning}
              </span>
            ))}
          </p>
        )}
        {word.note && <p className="text-muted">{word.note}</p>}
        {inKanji && (
          <p className="text-muted">
            In kanji: <span lang="ja">{inKanji}</span>
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        {save === "saved" || save === "learned" ? (
          <p className="flex min-h-12 items-center font-bold">
            {save === "saved" ? "In your reviews" : "You have learned this word"}
          </p>
        ) : (
          <Button className={SMALL} disabled={save === "saving"} onClick={onSave}>
            {save === "saving" ? "Adding…" : save === "failed" ? "Try again" : "Add to my reviews"}
          </Button>
        )}
        <Button variant="second" className={SMALL} onClick={onHear}>
          Hear it
        </Button>
        {drawn.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {drawn.length > 1 && <span aria-hidden className="pr-0.5 font-bold">Strokes</span>}
            {drawn.map((character) => (
              <Button
                key={character}
                variant="second"
                className={drawn.length > 1 ? "min-h-12 min-w-12 px-2.5 py-2 text-[20px]" : SMALL}
                aria-label={`Strokes of ${character}`}
                aria-expanded={writing === character}
                onClick={() => setWriting(writing === character ? null : character)}
              >
                {drawn.length > 1 ? <span lang="ja" className="font-kana">{character}</span> : `Strokes of ${character}`}
              </Button>
            ))}
          </div>
        )}
      </div>
      {save === "failed" && (
        <p role="alert" className="font-bold text-mark-text">
          {text} was not saved. Check your connection.
        </p>
      )}
      {writing && (
        <div key={writing} ref={intoView} className="shrink-0">
          <KanaSquare character={writing} strokes={strokes[writing]} animate label={`${writing}, drawn stroke by stroke`} className="max-w-[240px]" />
        </div>
      )}
    </>
  );
}
