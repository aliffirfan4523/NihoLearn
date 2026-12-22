import { Fragment } from "react";
import { isWord, rubyFor, textOf, usageKey, type StoryToken, type StoryWord } from "@/lib/stories/model";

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

export function StoryText({
  tokens,
  knownKanji,
  learned,
  met,
  selected,
  onSelect,
}: {
  tokens: StoryToken[];
  knownKanji: ReadonlySet<string>;
  learned: ReadonlySet<string>;
  met: ReadonlySet<string>;
  selected: StoryWord | null;
  onSelect: (word: StoryWord, button: HTMLButtonElement) => void;
}) {
  return tokens.map((token, i) => {
    if (!isWord(token)) return <Fragment key={i}>{token}</Fragment>;
    const text = textOf(token);
    const isNew = token.kind === "word" && !met.has(usageKey(token));
    const isSelected = selected === token;
    // A learned word needs no help, even if its kanji are new elsewhere.
    const known = learned.has(usageKey(token)) ? new Set(text) : knownKanji;
    return (
      <button
        key={i}
        type="button"
        data-story-word
        aria-pressed={isSelected}
        onClick={(e) => onSelect(token, e.currentTarget)}
        className={`cursor-pointer border-b-[3px] px-0.5 ${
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
    );
  });
}
