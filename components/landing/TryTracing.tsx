"use client";

import { useState } from "react";
import { KanaWriter } from "@/components/trace/KanaWriter";
import { cn } from "@/lib/utils";

const LETTERS = [
  { character: "あ", romaji: "a", name: "Write あ" },
  { character: "い", romaji: "i", name: "Write い" },
  { character: "ア", romaji: "katakana a", name: "Write ア, katakana" },
];

/** The tracing square visitors can use without an account. */
export function TryTracing() {
  const [letter, setLetter] = useState(LETTERS[0]);
  return (
    <div className="flex w-full max-w-[440px] flex-col gap-4">
      <div role="group" aria-label="Choose a letter" className="flex gap-4">
        {LETTERS.map((option) => {
          const chosen = option.character === letter.character;
          return (
            <button
              key={option.character}
              type="button"
              aria-label={option.name}
              aria-pressed={chosen}
              onClick={() => setLetter(option)}
              className={cn(
                "px-key size-14 pb-1 font-kana text-[26px] font-semibold",
                chosen ? "bg-gold text-cocoa" : "bg-sheet"
              )}
            >
              {option.character}
            </button>
          );
        })}
      </div>
      <KanaWriter key={letter.character} character={letter.character} romaji={letter.romaji} />
    </div>
  );
}
