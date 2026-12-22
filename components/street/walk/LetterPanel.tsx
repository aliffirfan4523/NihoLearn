"use client";

import { useEffect, useRef, useState } from "react";
import { logPractice } from "@/components/practice/log-practice";
import { TraceSquare } from "@/components/trace/TraceSquare";
import { Button } from "@/components/ui/Button";
import { SoundButton } from "@/components/ui/SoundButton";
import { playJapaneseAudio } from "@/lib/audio";
import { kanaToRomaji } from "@/lib/japanese-utils";
import { yen } from "@/lib/practice/till";
import { countFound } from "@/lib/street/hidden";
import type { Gain, TownSave } from "@/lib/street/save";
import { useStudyTimer } from "@/lib/use-study-timer";

/** Writing a letter Tama has found. A new one is traced; one the learner knows is written from memory. */
export function LetterPanel({ character, known, save, found, close }: {
  character: string;
  known: boolean;
  save: TownSave;
  /** Keeps the letter and pays for it. */
  found: () => Gain & { row?: string[] };
  close: () => void;
}) {
  const romaji = kanaToRomaji(character);
  const panel = useRef<HTMLDivElement>(null);
  const [got, setGot] = useState<(Gain & { row?: string[] }) | null>(null);
  const [helped, setHelped] = useState(false);
  const minutes = useStudyTimer();
  useEffect(() => {
    panel.current?.focus({ preventScroll: true });
    playJapaneseAudio(character, { onError: () => {} });
  }, [character]);

  const title = got ? "You found it!" : helped ? "Once more, without help" : known ? `Write ${romaji} from memory` : "Trace it to keep it";
  const { found: count, all } = countFound(save);
  return (
    <div
      data-street-game
      className="walk-game @container absolute inset-0 z-10 flex items-center justify-center bg-black/35 p-2 select-text"
      onKeyDown={(event) => {
        // Escape closes this, not the full screen around it.
        if (event.key !== "Escape") return;
        event.stopPropagation();
        close();
      }}
    >
      <div ref={panel} tabIndex={-1} role="group" aria-label={known && !got ? `A hidden letter, ${romaji}` : `The hidden letter ${character}, ${romaji}`} className="px max-h-full w-full max-w-[820px] overflow-y-auto bg-paper p-3 outline-none @[900px]:p-6">
        <TraceSquare
          character={character}
          romaji={romaji}
          mode={known ? "memory" : "trace"}
          onComplete={({ passed, mistakes }) => {
            if (got) return;
            setHelped(!passed);
            if (!passed) return;
            logPractice({ activity: "street-letter", minutes: minutes(), right: mistakes.length === 0 ? 1 : 0, total: 1 });
            setGot(found());
          }}
          panel={{
            top: (
              <div className="flex items-center gap-3">
                <SoundButton small text={character} label={`Hear ${romaji}`} />
                <h2 className="min-w-0 flex-1 text-[18px] leading-tight font-black @[900px]:text-[24px]">{title}</h2>
                <button type="button" aria-label="Close" onClick={close} className="px-key flex size-11 shrink-0 items-center justify-center bg-sheet pb-1 text-[22px] leading-none font-black">{"\u00d7"}</button>
              </div>
            ),
            end: got && <Found gain={got} count={count} all={all} close={close} />,
          }}
        />
      </div>
    </div>
  );
}

function Found({ gain, count, all, close }: { gain: Gain & { row?: string[] }; count: number; all: number; close: () => void }) {
  const back = useRef<HTMLButtonElement>(null);
  useEffect(() => back.current?.focus({ preventScroll: true }), []);
  return (
    <div className="flex items-center justify-between gap-3">
      <p role="status" className="text-[16px] leading-snug">
        <b>{gain.yen > 0 && `+${yen(gain.yen)}. `}{count} of {all} found.</b>{" "}
        {gain.row ? <>That was the last of <span lang="ja" className="font-kana font-semibold">{gain.row.join("")}</span>!</> : "The next one comes out tomorrow."}
      </p>
      <Button ref={back} className="shrink-0 px-5" onClick={close}>Done</Button>
    </div>
  );
}
