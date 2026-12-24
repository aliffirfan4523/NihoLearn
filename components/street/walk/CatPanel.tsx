"use client";

import { Pixels } from "@/components/street/Pixels";
import { GamePanel, PANEL_SIDES } from "@/components/street/walk/GamePanel";
import { Button } from "@/components/ui/Button";
import { SoundButton } from "@/components/ui/SoundButton";
import { playSound } from "@/lib/audio";
import { bigCat } from "@/lib/street/cat-art";
import { catOf, CATS, meowOf, type CatId } from "@/lib/street/cats";
import { bigTama } from "@/lib/street/scenery";

/** A cat up close: its name, a word for its coat, and the swap. */
export function CatPanel({ id, as, walk, close }: { id: CatId; as: CatId | null; walk: (id: CatId | null) => void; close: () => void }) {
  const { name, japanese, coat, about } = catOf(id);
  return (
    <GamePanel look={bigCat(id)} title={`This is ${name}`} turn={0} turns={0} close={close}>
      <div className={PANEL_SIDES}>
        {/* Press the cat and it meows again. */}
        <button type="button" aria-label={`にゃあ ♪ Hear ${name} meow`} onClick={() => playSound(meowOf(id))} className="mx-auto cursor-pointer self-center">
          <Pixels picture={bigCat(id)} className="h-24 w-auto @[560px]:h-28 @[800px]:h-44" />
          <span aria-hidden lang="ja" className="block font-kana text-[18px] font-semibold">にゃあ ♪</span>
        </button>
        <div className="flex flex-col items-start gap-2">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <p className="flex items-center gap-3">
              <span lang="ja" className="font-kana text-[30px] leading-tight font-semibold">{japanese}</span>
              <SoundButton small text={japanese} label={`Hear ${name}`} />
            </p>
            <p className="flex items-center gap-3 text-[16px] leading-snug">
              <span><span lang="ja" className="font-kana text-[20px] font-semibold">{coat.japanese}</span> {coat.romaji}, {coat.english}</span>
              <SoundButton small text={coat.japanese} label={`Hear the word for ${coat.english}`} />
            </p>
          </div>
          {/* A phone held sideways has no room for it: the buttons matter more. */}
          <p className="text-[15px] leading-snug [@media(max-height:480px)]:hidden">{about}</p>
          <div className="flex flex-wrap gap-3">
            <Button className="px-4" onClick={() => { playSound(meowOf(id)); walk(id); }}>{`Play as ${name}`}</Button>
            <Button variant="second" className="px-4" onClick={close}>{as ? `Stay as ${catOf(as).name}` : "Stay as Tama"}</Button>
          </div>
        </div>
      </div>
    </GamePanel>
  );
}

/** In the bag: every cat, the ones met to walk as and where to find the rest. */
export function CatList({ met, as, walk }: { met: CatId[]; as: CatId | null; walk: (id: CatId | null) => void }) {
  const rows = [
    { id: null, name: "Tama", japanese: "たま", note: "Your own cat.", picture: bigTama("look"), known: true },
    ...CATS.map((cat) => {
      const known = met.includes(cat.id);
      return { id: cat.id, name: known ? cat.name : "Not met yet", japanese: known ? cat.japanese : null, note: known ? cat.coat.english : cat.where, picture: bigCat(cat.id), known };
    }),
  ];
  return (
    <section>
      <h3 className="text-[16px] font-black">Cats: {met.length} of {CATS.length} met</h3>
      <ul className="mt-1.5 grid gap-2 @[560px]:grid-cols-2">
        {rows.map(({ id, name, japanese, note, picture, known }) => (
          <li key={id ?? "tama"} data-cat-row={id ?? "tama"} className="flex min-h-11 items-center gap-2.5 text-[15px] leading-tight">
            <Pixels picture={picture} className={`h-10 w-auto shrink-0 ${known ? "" : "opacity-60 brightness-0"}`} />
            <span className="flex-1">
              <span className="block font-bold">{japanese && <span lang="ja" className="mr-1.5 font-kana text-[17px] font-semibold">{japanese}</span>}{name}</span>
              <span className="first-letter:uppercase">{note}</span>
            </span>
            {known && (as === id
              ? <span className="bg-gold px-2 py-1 font-black text-cocoa">Playing</span>
              : <button type="button" onClick={() => walk(id)} className="px-key min-h-11 bg-sheet px-3 pb-1.5 font-black">Play<span className="sr-only"> as {name}</span></button>)}
          </li>
        ))}
      </ul>
    </section>
  );
}
