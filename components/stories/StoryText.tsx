import { Fragment, memo } from "react";
import { isWord, romajiOf, rubyFor, textOf, usageKey, type StoryToken, type StoryWord } from "@/lib/stories/model";

/** A word with small kana only over the kanji this learner doesn't know. */
export function Word({ word, known }: { word: StoryWord; known: ReadonlySet<string> }) {
  return rubyFor(word, known).map(({ base, ruby }, i) =>
    ruby ? (
      <ruby key={i}>
        {base}
        <rt className="text-[0.5em]">{ruby}</rt>
      </ruby>
    ) : (
      <Fragment key={i}>{base}</Fragment>
    )
  );
}

interface Piece { before: string; token: StoryToken; after: string }

/** Keeps 、and 。 with the word before them and 「 with the word after, so no line starts or ends on the wrong one. */
function pieces(tokens: StoryToken[]): Piece[] {
  const list: Piece[] = [];
  let before = "";
  for (const token of tokens) {
    if (isWord(token)) {
      list.push({ before, token, after: "" });
      before = "";
      continue;
    }
    for (const mark of token) {
      if (mark === "「") before += mark;
      else if (mark === " " || list.length === 0) list.push({ before: "", token: mark, after: "" });
      else list[list.length - 1].after += mark;
    }
  }
  return list;
}

/** Drawn again only when something in this line changes: a long story has hundreds of words, and each one is tapped. */
export const StoryText = memo(function StoryText({
  tokens,
  knownKanji,
  learned,
  met,
  selected,
  onSelect,
  gloss = null,
}: {
  tokens: StoryToken[];
  knownKanji: ReadonlySet<string>;
  learned: ReadonlySet<string>;
  met: ReadonlySet<string>;
  selected: StoryWord | null;
  onSelect: (word: StoryWord, button: HTMLButtonElement) => void;
  /** What to write under each word, so it is read without a tap. */
  gloss?: "romaji" | "meaning" | null;
}) {
  return pieces(tokens).map(({ before, token, after }, i) => {
    if (!isWord(token)) return <Fragment key={i}>{token}{after}</Fragment>;
    const text = textOf(token);
    const isNew = token.kind === "word" && !met.has(usageKey(token));
    const isSelected = selected === token;
    // A learned word needs no help, even if its kanji are new elsewhere.
    const known = learned.has(usageKey(token)) ? new Set(text) : knownKanji;
    return (
      <span key={i} className={gloss ? "inline-flex max-w-full items-start align-top whitespace-nowrap" : "whitespace-nowrap"}>
        {before}
        <span className={gloss ? "inline-flex flex-col items-center" : "contents"}>
        <button
          type="button"
          data-story-word
          aria-pressed={isSelected}
          onClick={(e) => onSelect(token, e.currentTarget)}
          // A word wider than a phone breaks inside itself, leaving room for the marks beside it.
          // Brought into sight, it stops below the heading of a part, which stays at the top.
          className={`${gloss ? "max-w-[calc(100vw-7rem)]" : "max-w-[calc(100%-2em)]"} cursor-pointer scroll-mt-20 border-b-[3px] px-0.5 text-left whitespace-normal ${
            isSelected
              ? "border-main bg-start text-on-start"
              : isNew
                ? "border-start hover:bg-tint"
                : "border-transparent hover:bg-tint"
          }`}
        >
          {/* Small kana would split the word into pieces for a screen reader. */}
          <span aria-hidden>
            <Word word={token} known={known} />
          </span>
          <span className="sr-only">{isNew ? `${text}, new word` : text}</span>
        </button>
        {gloss && (
          // Hidden from screen readers: tapping the word says both.
          <span aria-hidden data-gloss className="max-w-[9em] px-1 pt-0.5 text-center font-sans text-[13px] leading-tight font-normal whitespace-normal text-muted">
            {gloss === "romaji" ? romajiOf(token) : token.meaning}
          </span>
        )}
        </span>
        {after}
      </span>
    );
  });
});
