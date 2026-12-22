"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { button } from "@/components/stories/styles";
import { readingOf, romajiOf, textOf, type KanjiPart, type StoryWord } from "@/lib/stories/model";

const KanjiStrokeAnimator = dynamic(() =>
  import("@/components/kanji/KanjiStrokeAnimator").then((m) => m.KanjiStrokeAnimator)
);

export type SaveState = "none" | "saving" | "failed" | "saved" | "learned";

const HAS_KANJI = /[\u4e00-\u9fff]/;

export function WordCard({
  word,
  save,
  onSave,
  onHear,
  onClose,
}: {
  word: StoryWord;
  save: SaveState;
  onSave: () => void;
  onHear: () => void;
  onClose: () => void;
}) {
  const [writing, setWriting] = useState<string | null>(null);
  const text = textOf(word);
  const kanji = word.parts.filter((p): p is KanjiPart => typeof p !== "string");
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
            <span lang="ja">{readingOf(word)}</span>, {romajiOf(word)}
          </span>
        </div>
        <button type="button" onClick={onClose} className="min-h-11 px-2 text-[15px] font-bold underline underline-offset-4">
          Close
        </button>
      </div>

      <div className="text-[17px] leading-normal">
        <p data-testid="word-meaning">{word.meaning}</p>
        {kanji.length > 0 && (
          <p className="text-muted">
            {kanji.map((p, i) => (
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
          <button type="button" className={button.main} disabled={save === "saving"} onClick={onSave}>
            {save === "saving" ? "Adding…" : save === "failed" ? "Try again" : "Add to my reviews"}
          </button>
        )}
        <button type="button" className={button.second} onClick={onHear}>
          Hear it
        </button>
        {[...new Set(kanji.map((p) => p.kanji))].map((character) => (
          <button
            key={character}
            type="button"
            className={button.second}
            aria-expanded={writing === character}
            onClick={() => setWriting(writing === character ? null : character)}
          >
            Strokes of {character}
          </button>
        ))}
      </div>
      {save === "failed" && (
        <p role="alert" className="font-bold text-mark-text">
          {text} was not saved. Check your connection.
        </p>
      )}
      {writing && <KanjiStrokeAnimator key={writing} character={writing} />}
    </>
  );
}
