"use client";

import "@/components/street/street.css";
import { useState } from "react";
import { Fireworks } from "@/components/street/Fireworks";
import { ShopDrawing } from "@/components/street/ShopDrawing";
import { KanaWriter } from "@/components/trace/KanaWriter";
import { Button } from "@/components/ui/Button";
import { buildStreet, type Ink } from "@/lib/street/progress";
import { HIRAGANA_SHOPS } from "@/lib/street/shops";
import { cn } from "@/lib/utils";

const LETTERS = [
  { character: "あ", romaji: "a" },
  { character: "い", romaji: "i" },
  { character: "う", romaji: "u" },
  { character: "え", romaji: "e" },
  { character: "お", romaji: "o" },
];
const HOUSE = HIRAGANA_SHOPS[0];

/**
 * The tracing square visitors can use without an account. Each of the five letters written
 * colours more of the first house, as it does in the town. Nothing is saved.
 */
export function TryTracing() {
  const [letter, setLetter] = useState(LETTERS[0]);
  const [written, setWritten] = useState<Record<string, Ink>>({});
  const count = Object.keys(written).length;
  const house = buildStreet(
    [{ type: "hiragana", letters: LETTERS.map(({ character }) => ({ character, written: character in written, strokes: written[character] ?? null })) }],
    [HOUSE],
  ).shops[0];
  const next = LETTERS.find((l) => !(l.character in written));

  return (
    <div className="flex w-full max-w-[440px] flex-col gap-4">
      <div className="flex items-center gap-4">
        <div className="relative w-[76px] shrink-0 md:w-[92px]">
          {house.open && <Fireworks />}
          <svg aria-hidden viewBox="-1 -5 26 33" shapeRendering="crispEdges" className="relative block w-full">
            <ShopDrawing progress={house} />
          </svg>
        </div>
        <p aria-live="polite" className="leading-snug">
          <strong className="block text-[19px] font-black">
            {house.open ? "Your house is open!" : "Colour in your first house"}
          </strong>
          {house.open
            ? "Your own writing is on the sign."
            : `${count} of 5 letters written`}
        </p>
      </div>
      <div role="group" aria-label="Choose a letter" className="grid grid-cols-5 gap-3">
        {LETTERS.map((option) => {
          const chosen = option.character === letter.character;
          const done = option.character in written;
          return (
            <button
              key={option.character}
              type="button"
              aria-label={`Write ${option.character}`}
              aria-pressed={chosen}
              onClick={() => setLetter(option)}
              className={cn(
                "px-key h-14 pb-1 font-kana text-[26px] font-semibold",
                chosen ? "bg-gold text-cocoa" : done ? "bg-tint" : "bg-sheet"
              )}
            >
              {option.character}
            </button>
          );
        })}
      </div>
      <KanaWriter
        key={letter.character}
        character={letter.character}
        romaji={letter.romaji}
        onComplete={(result) => {
          if (result.passed) setWritten((before) => ({ ...before, [result.character]: result.ink }));
        }}
      />
      {house.open ? (
        <Button href="/signup" full>Create a free account and start your town</Button>
      ) : (
        letter.character in written && next && (
          <Button variant="second" full onClick={() => setLetter(next)}>
            Next letter: {next.character}
          </Button>
        )
      )}
    </div>
  );
}
