"use client";

import { useEffect, useRef, useState } from "react";
import { Pixels } from "@/components/street/Pixels";
import { Verdict } from "@/components/street/TamaAsks";
import { GamePanel, PANEL_SIDES } from "@/components/street/walk/GamePanel";
import { Button } from "@/components/ui/Button";
import { playJapaneseAudio } from "@/lib/audio";
import { yen } from "@/lib/practice/till";
import type { TownSave } from "@/lib/street/save";
import { FURNITURE_IDS, furnitureOf, lettersToLearn, placed, stored, tilesFor, type FurnitureId } from "@/lib/street/tama-house";
import { furnitureArt, furnitureBox } from "@/lib/street/tama-house-art";
import { cn } from "@/lib/utils";

/** So many fit on a phone held sideways, without scrolling. */
const PER_PAGE = 6;
const CARD = "flex h-full min-h-14 w-full items-center gap-2.5 px-2.5 pt-1 pb-2 text-left leading-tight";

/** Everything there is for the house: what waits in the box, what can be spelled, and what still has letters to learn. */
export function TamaHousePanel({ save, written, buy, carry, learn, close }: {
  save: TownSave;
  /** Letters the learner writes from memory. */
  written: Set<string>;
  buy: (id: FurnitureId) => void;
  carry: (id: FurnitureId) => void;
  /** Opens the lesson with this letter. */
  learn: (letter: string) => void;
  close: () => void;
}) {
  const [spelling, setSpelling] = useState<FurnitureId | null>(null);
  const [page, setPage] = useState(0);
  if (spelling) return <SpellPanel key={spelling} id={spelling} written={written} buy={() => buy(spelling)} carry={() => carry(spelling)} back={() => setSpelling(null)} close={close} />;

  const waiting = stored(save.home);
  const others = FURNITURE_IDS.filter((id) => save.home[id] === undefined);
  const list = [...waiting, ...others.filter((id) => lettersToLearn(id, written).length === 0), ...others.filter((id) => lettersToLearn(id, written).length > 0)];
  const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
  const shown = Math.min(page, pages - 1);
  return (
    <GamePanel
      look={furnitureBox()}
      title={`Furniture: ${placed(save.home).length} of ${FURNITURE_IDS.length} in the house`}
      turn={0}
      turns={0}
      aside={pages > 1 && (
        <div className="flex items-center gap-2">
          <PageButton label="Page before" disabled={shown === 0} onClick={() => setPage(shown - 1)}>{"\u2039"}</PageButton>
          <p className="text-[15px] font-bold whitespace-nowrap"><span className="sr-only">Page </span>{shown + 1}<span aria-hidden>/</span><span className="sr-only"> of </span>{pages}</p>
          <PageButton label="Next page" disabled={shown === pages - 1} onClick={() => setPage(shown + 1)}>{"\u203a"}</PageButton>
        </div>
      )}
      close={close}
    >
      {list.length === 0 && <p className="text-[17px]">Every piece is in the house. Tama has everything she could want.</p>}
      <ul aria-label="Furniture" className="grid auto-rows-fr grid-cols-1 gap-2.5 @[330px]:grid-cols-2 @[560px]:grid-cols-3">
        {list.slice(shown * PER_PAGE, (shown + 1) * PER_PAGE).map((id) => <li key={id}><Card id={id} save={save} written={written} spell={() => setSpelling(id)} carry={() => carry(id)} learn={learn} /></li>)}
      </ul>
    </GamePanel>
  );
}

function PageButton({ label, disabled, onClick, children }: { label: string; disabled: boolean; onClick: () => void; children: string }) {
  return <button type="button" aria-label={label} disabled={disabled} onClick={onClick} className="px-key flex size-10 items-center justify-center bg-sheet pb-1 text-[22px] leading-none font-black disabled:opacity-40">{children}</button>;
}

function Card({ id, save, written, spell, carry, learn }: { id: FurnitureId; save: TownSave; written: Set<string>; spell: () => void; carry: () => void; learn: (letter: string) => void }) {
  const { word, meaning, price } = furnitureOf(id);
  const missing = lettersToLearn(id, written);
  const picture = <span className="flex h-10 w-11 shrink-0 items-center justify-center"><Pixels picture={furnitureArt(id, missing.length === 0)} className="max-h-10 max-w-11" /></span>;
  // It was bought when its letters were known, so it stays the learner's.
  if (save.home[id] === null) {
    return (
      <button type="button" onClick={carry} className={cn("px-key bg-gold text-cocoa", CARD)}>
        <span className="flex h-10 w-11 shrink-0 items-center justify-center"><Pixels picture={furnitureArt(id)} className="max-h-10 max-w-11" /></span>
        <span><span lang="ja" className="block font-kana text-[17px] font-semibold">{word}</span><span className="text-[14px]">{meaning}, yours</span></span>
      </button>
    );
  }
  if (missing.length > 0) {
    return (
      <button type="button" onClick={() => learn(missing[0])} className={cn("px-key bg-tint", CARD)}>
        {picture}
        <span className="text-[14px]"><span className="block font-bold first-letter:uppercase">{meaning}</span>Learn <span lang="ja" className="font-kana text-[17px] font-semibold">{missing.join("")}</span></span>
      </button>
    );
  }
  // The word is not shown: spelling it is the point.
  const short = price - save.money;
  const text = <span className="text-[14px]"><span className="block text-[16px] font-bold first-letter:uppercase">{meaning}</span>{yen(price)}{short > 0 && `, ${short} more to earn`}</span>;
  if (short > 0) return <div className={cn("px bg-sheet", CARD)}>{picture}{text}</div>;
  return <button type="button" onClick={spell} className={cn("px-key bg-sheet", CARD)}>{picture}{text}</button>;
}

/** The word comes from memory: put its letters in the right order, and the furniture is delivered. */
function SpellPanel({ id, written, buy, carry, back, close }: { id: FurnitureId; written: Set<string>; buy: () => void; carry: () => void; back: () => void; close: () => void }) {
  const { word, romaji, meaning, price } = furnitureOf(id);
  const letters = [...word];
  const [tiles] = useState(() => tilesFor(id, written));
  /** Which tile stands in each place. */
  const [places, setPlaces] = useState<(number | null)[]>(() => letters.map(() => null));
  const [misses, setMisses] = useState(0);
  const [said, setSaid] = useState("");
  const [done, setDone] = useState(false);
  const next = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (done) next.current?.focus();
  }, [done]);

  function put(tile: number) {
    const free = places.indexOf(null);
    if (free < 0) return;
    const now = places.with(free, tile);
    setSaid("");
    if (now.includes(null)) return setPlaces(now);
    const right = now.map((at, i) => tiles[at!] === letters[i]);
    if (right.every(Boolean)) {
      setPlaces(now);
      setDone(true);
      buy();
      playJapaneseAudio(word, { onError: () => {} });
      return;
    }
    // The letters that are right stay. After a second miss the word is shown.
    setPlaces(now.map((at, i) => (right[i] ? at : null)));
    setMisses(misses + 1);
    setSaid(misses > 0 ? `It is ${word}, ${romaji}. Now you.` : right.some(Boolean) ? "Not quite. The right letters stay." : "Not quite. Try another order.");
  }

  return (
    <GamePanel look={furnitureBox()} title={done ? "It is yours" : "Spell the word"} turn={0} turns={0} aside={!done && <button type="button" onClick={back} className="px-key min-h-10 bg-sheet px-3 pb-1.5 text-[15px] font-black">Back</button>} close={close}>
      <div className={PANEL_SIDES}>
        <div className="flex items-center gap-4">
          <Pixels picture={furnitureArt(id)} className="max-h-20 max-w-28 shrink-0 @[900px]:max-h-36 @[900px]:max-w-44" style={{ height: furnitureArt(id).height * 4 }} />
          <p className="text-[19px] leading-snug font-black"><span className="block first-letter:uppercase">{meaning}</span><span className="text-[15px] font-bold">{yen(price)}</span></p>
        </div>
        <div className="flex flex-col gap-2.5">
          <ol aria-label="The word" className="flex gap-1.5">
            {places.map((tile, i) => (
              <li key={i}>
                <button type="button" lang="ja" disabled={tile === null || done} aria-label={tile === null ? `Letter ${i + 1}, empty` : `Take back ${tiles[tile]}`} onClick={() => setPlaces(places.with(i, null))} className={cn("px flex size-12 items-center justify-center font-kana text-[26px] leading-none font-semibold", done ? "bg-gold text-cocoa" : "bg-sheet")}>
                  {tile !== null && tiles[tile]}
                </button>
              </li>
            ))}
          </ol>
          {done ? (
            <div className="flex flex-col items-start gap-2.5">
              <Verdict right><strong><span lang="ja" className="font-kana">{word}</span></strong>, <span data-romaji>{romaji}, </span>{meaning}. You paid {yen(price)}.</Verdict>
              <Button ref={next} className="min-h-12 px-5 pt-2 pb-3" onClick={carry}>Find a place for it</Button>
            </div>
          ) : (
            <>
              <ul aria-label="Letters" className="flex flex-wrap gap-2">
                {tiles.map((letter, i) => (
                  <li key={i}><button type="button" lang="ja" disabled={places.includes(i)} onClick={() => put(i)} className="px-key flex size-11 items-center justify-center bg-start pb-1 font-kana text-[24px] leading-none font-semibold text-on-start disabled:opacity-25">{letter}</button></li>
                ))}
              </ul>
              <p role="status" className={cn("text-[15px] font-bold", !said && "sr-only")}>{said}</p>
            </>
          )}
        </div>
      </div>
    </GamePanel>
  );
}
