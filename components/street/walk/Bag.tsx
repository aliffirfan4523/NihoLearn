"use client";

import { Pixels } from "@/components/street/Pixels";
import { CatList } from "@/components/street/walk/CatPanel";
import { FoundLetters } from "@/components/street/walk/FoundLetters";
import { GamePanel } from "@/components/street/walk/GamePanel";
import { Hearts } from "@/components/street/walk/Reward";
import { nameOf } from "@/components/street/walk/names";
import { yen } from "@/lib/practice/till";
import type { CatId } from "@/lib/street/cats";
import { GIFTS, GOODS, LIKES, WEAR, type GoodId } from "@/lib/street/goods";
import { personArt, type LookId } from "@/lib/street/people-art";
import { FRIEND_JOB_PAY, isAngry, JOB_PAY, LETTER_PAY, LEVEL_NAMES, levelOf, pointsOf, type TownSave } from "@/lib/street/save";
import { goodArt, purse } from "@/lib/street/town-art";

/** The purse beside the map: how much money there is, and what just came in. */
export function PurseButton({ money, news, open }: { money: number; news: { text: string; id: number } | null; open: () => void }) {
  return (
    <div className="flex flex-col items-end gap-1.5">
      <button type="button" onClick={open} aria-label={`Your bag. You have ${yen(money)}.`} className="px-key flex h-11 items-center gap-2 bg-sheet px-2.5 pb-1 text-[16px] font-black whitespace-nowrap text-ink">
        <Pixels picture={purse()} className="h-6 w-auto" />{yen(money)}
      </button>
      <p role="status" className="pointer-events-none">{news && <span key={news.id} className="walk-news px block bg-gold px-2.5 py-0.5 text-[15px] font-black whitespace-nowrap text-cocoa">{news.text}</span>}</p>
    </div>
  );
}

/** Money, things and everyone Tama has got to know. */
export function BagPanel({ save, wear, walk, close }: { save: TownSave; wear: (id: GoodId | null) => void; walk: (id: CatId | null) => void; close: () => void }) {
  const gifts = GIFTS.filter((id) => save.bag[id]);
  const clothes = WEAR.filter((id) => save.bag[id]);
  const known = (Object.keys(save.friends) as LookId[]).filter((id) => pointsOf(save, id) !== 0).sort((a, b) => pointsOf(save, b) - pointsOf(save, a));
  return (
    <GamePanel look={purse()} title={`Your bag: ${yen(save.money)}`} turn={0} turns={0} close={close}>
      <div className="grid gap-4 @[560px]:grid-cols-2">
        <section>
          <h3 className="text-[16px] font-black">Things</h3>
          {gifts.length + clothes.length === 0 ? <p className="text-[15px] leading-snug">Nothing yet. The train at the end of your street goes to the shops.</p> : (
            <ul className="mt-1.5 flex flex-col gap-2">
              {gifts.map((id) => <li key={id} className="flex items-center gap-2.5 text-[15px]"><Pixels picture={goodArt(id)} className="h-6 w-7 shrink-0" /><span><span lang="ja" className="font-kana text-[17px] font-semibold">{GOODS[id].word}</span> {GOODS[id].meaning}, {save.bag[id]}</span></li>)}
              {clothes.map((id) => (
                <li key={id} className="flex items-center gap-2.5 text-[15px]">
                  <Pixels picture={goodArt(id)} className="h-6 w-7 shrink-0" />
                  <span className="flex-1"><span lang="ja" className="font-kana text-[17px] font-semibold">{GOODS[id].word}</span> {GOODS[id].meaning}</span>
                  <button type="button" onClick={() => wear(save.wearing === id ? null : id)} className="px-key min-h-11 bg-sheet px-3 pb-1.5 font-black">{save.wearing === id ? "Take off" : "Put on"}<span className="sr-only"> {GOODS[id].meaning}</span></button>
                </li>
              ))}
            </ul>
          )}
          <h3 className="mt-3 text-[16px] font-black">How to earn</h3>
          <p className="text-[15px] leading-snug">{yen(LETTER_PAY)} for each letter you write from memory, {JOB_PAY} to {yen(FRIEND_JOB_PAY)} for a job on your street, and more from shopkeepers. Spend it in the town, or on furniture for Tama&apos;s house.</p>
        </section>
        <section>
          <h3 className="text-[16px] font-black">People you know</h3>
          {known.length === 0 ? <p className="text-[15px] leading-snug">Talk with people, help them and bring gifts. Friends speak casually, take less and pay more.</p> : (
            <ul className="mt-1.5 flex flex-col gap-2">
              {known.map((id) => {
                const level = levelOf(save, id);
                return (
                  <li key={id} className="flex items-center gap-2.5 text-[15px] leading-tight">
                    <Pixels picture={personArt(id)} className="h-9 w-auto shrink-0" />
                    <span className="flex-1"><span className="block font-bold first-letter:uppercase">{nameOf(id)}</span>{isAngry(save, id) ? "Angry with you" : level === 0 ? "You just met" : `${LEVEL_NAMES[level].romaji}, ${LEVEL_NAMES[level].english}. Likes ${GOODS[LIKES[id]].meaning}.`}</span>
                    <Hearts level={level} />
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
      <CatList met={save.cats} as={save.as} walk={walk} />
      <FoundLetters save={save} />
    </GamePanel>
  );
}
