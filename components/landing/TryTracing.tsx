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
      <div role="group" aria-label="Choose a letter" className="flex gap-3">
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
                "size-[52px] rounded-md border-2 border-start font-kana text-[26px] font-semibold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-current",
                chosen ? "bg-start text-on-start" : "text-white"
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
