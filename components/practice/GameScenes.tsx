import { Pixels } from "@/components/street/Pixels";
import { BigTama } from "@/components/street/BigTama";
import { KanaSquare } from "@/components/ui/KanaSquare";
import { RedCircle } from "@/components/ui/Marks";
import { coinArt } from "@/lib/practice/coin-art";
import type { Money } from "@/lib/practice/till";
import { kanaPaths } from "@/lib/strokes";
import { cn } from "@/lib/utils";

/*
 * One small picture for each game on /practice: the move you make in it, in real Japanese.
 * All decorative (the card's text says what the game is). Each one moves when its card
 * is pointed at or has the keyboard, so the card needs the class `group`.
 * The stage colours are the same day and night, and match the game's own start screen.
 */

const LIFT = "transition-transform duration-300 group-hover:-translate-y-1.5 group-focus-visible:-translate-y-1.5";

/** Tama has written a letter; the teacher's circle is on the part to look at. */
function TeachTama() {
  return (
    <>
      <BigTama pose="look" className="w-[44%] max-w-[92px] self-end" />
      <span className="relative ml-1 block w-[44%] max-w-[84px]">
        <KanaSquare character="き" label="" weight={7} />
        <RedCircle label="" className="absolute -right-2 bottom-0 size-[62%] -rotate-12 transition-transform duration-300 group-hover:scale-125 group-focus-visible:scale-125" />
      </span>
    </>
  );
}

/** お without its dot. The dot draws itself back in. */
function MissingStroke() {
  const strokes = kanaPaths["お"];
  return (
    <span className="relative block w-[62%] max-w-[96px]">
      <KanaSquare character="お" strokes={strokes.slice(0, -1)} label="" weight={7}>
        <path
          d={strokes[strokes.length - 1]}
          fill="none"
          stroke="var(--start)"
          strokeWidth={8}
          strokeLinecap="round"
          pathLength={1}
          className="opacity-0 transition-[stroke-dashoffset,opacity] duration-700 [stroke-dasharray:1_2] [stroke-dashoffset:1] group-hover:opacity-100 group-hover:[stroke-dashoffset:0] group-focus-visible:opacity-100 group-focus-visible:[stroke-dashoffset:0]"
        />
      </KanaSquare>
      {/* Where the dot belongs. */}
      <span className="px absolute top-[12%] right-[5%] grid size-7 place-items-center bg-start text-base font-black text-on-start transition-opacity group-hover:opacity-0 group-focus-visible:opacity-0">?</span>
    </span>
  );
}

const COINS: Money[] = [100, 100, 100, 50];

/** A price and the coins that pay it. */
function ShopTill() {
  return (
    <span className="flex w-full flex-col items-center gap-3">
      <span lang="ja" className="px -rotate-3 bg-white px-3 py-0.5 font-kana text-2xl font-semibold text-cocoa">350円</span>
      <span className="flex justify-center">
        {COINS.map((money, i) => (
          <span key={i} style={{ transitionDelay: `${i * 60}ms` }} className={cn("relative -mx-0.5 grid size-9 place-items-center text-[11px] font-black text-cocoa sm:size-11 sm:text-[13px]", LIFT)}>
            <Pixels picture={coinArt(money)} className="absolute inset-0 size-full" />
            <span className={cn("relative", money === 50 && "mt-2.5")}>{money}</span>
          </span>
        ))}
      </span>
    </span>
  );
}

/** A message from a friend and the answer. */
function QuickReply() {
  return (
    <span lang="ja" className="flex w-full flex-col gap-2.5 px-3 font-kana text-lg font-semibold text-cocoa sm:max-w-[200px] sm:text-xl">
      <span className="px self-start bg-white px-3 py-1">げんき？</span>
      <span className={cn("px self-end bg-[#FF7F5C] px-3 py-1", LIFT)}>うん！</span>
    </span>
  );
}

const CARD = "px grid aspect-[3/4] w-[27%] max-w-[56px] place-items-center font-semibold text-cocoa";

/** A letter and its sound, found. One card still face down. */
function Pairs() {
  return (
    <span className="flex w-full items-center justify-center gap-2.5">
      <span lang="ja" className={cn(CARD, "-rotate-6 bg-white font-kana text-3xl", LIFT)}>ね</span>
      <span className={cn(CARD, "bg-[#FF7F5C]")}>
        <span className="size-4 rotate-45 border-[3px] border-[#2A1C18] bg-white" />
      </span>
      <span className={cn(CARD, "rotate-6 bg-white text-2xl", LIFT)}>ne</span>
    </span>
  );
}

const DROPS = [
  { word: "ねこ", place: "left-[7%] top-[14%]", delay: "0ms" },
  { word: "そら", place: "left-[38%] top-[46%]", delay: "90ms" },
  { word: "いぬ", place: "right-[7%] top-[22%]", delay: "45ms" },
];
const STARS = ["left-[30%] top-[18%]", "left-[62%] top-[10%]", "left-[18%] top-[62%]", "right-[20%] top-[64%]"];

/** Words coming down at night. */
function FallingWords() {
  return (
    <>
      {STARS.map((star) => <span key={star} className={cn("absolute size-1 bg-[#FFF3DC]", star)} />)}
      {DROPS.map((drop) => (
        <span
          key={drop.word}
          lang="ja"
          style={{ transitionDelay: drop.delay }}
          className={cn("absolute border-2 border-[#0C0622] bg-[#FFF3DC] px-1.5 font-kana text-[17px] font-semibold text-cocoa transition-transform duration-700 group-hover:translate-y-3 group-focus-visible:translate-y-3 sm:text-lg", drop.place)}
        >
          {drop.word}
        </span>
      ))}
      <span className="absolute inset-x-0 bottom-0 h-3 border-t-[3px] border-[#0C0622] bg-[#FFB938]" />
    </>
  );
}

export const SCENES = {
  "teach-tama": { picture: <TeachTama />, stage: "bg-[#DCCEFC]" },
  "missing-stroke": { picture: <MissingStroke />, stage: "bg-[#FFD98A]" },
  "shop-till": { picture: <ShopTill />, stage: "bg-[#FFC2CF]" },
  "quick-reply": { picture: <QuickReply />, stage: "bg-[#FFE3D8]" },
  pairs: { picture: <Pairs />, stage: "bg-[#DCCEFC]" },
  "falling-words": { picture: <FallingWords />, stage: "bg-[#3A2A78]" },
};

export type Scene = keyof typeof SCENES;
