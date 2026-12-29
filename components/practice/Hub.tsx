// The pieces of /practice. Nothing else uses them.
import Link from "next/link";
import { Ja } from "@/components/path/Ja";
import { SCENES, type Scene } from "@/components/practice/GameScenes";
import { Awning, Rays } from "@/components/practice/Stall";
import { BigTama } from "@/components/street/BigTama";
import { Pixels } from "@/components/street/Pixels";
import { Button } from "@/components/ui/Button";
import { RedCircle } from "@/components/ui/Marks";
import { gameArt, type GameArt } from "@/lib/street/scenery";
import { cn } from "@/lib/utils";

const HERO = "px relative overflow-hidden bg-gold text-cocoa";
// The pictures are paper on a coloured stage, as on the game intros: the same day and night.
const PAPER = "contents [--sheet:#FFFFFF] [--ink:#2A1C18] [--line:#A98BEB] [--edge:#2A1C18] [--mark:#B5203C]";

// A real game of shiritori: each word starts with the letter the one before ends on.
// The first word is left out on narrow screens.
const CHAIN = [
  { kana: "しりとり", romaji: "shiritori", wideOnly: true },
  { kana: "りんご", romaji: "ringo" },
  { kana: "ごりら", romaji: "gorira" },
];

const TILE = "pop-in grid size-7 place-items-center border-2 border-[#2A1C18] text-lg font-semibold sm:size-10 sm:text-2xl";
const LINK_TILE = "bg-[#FF7F5C]";

function Arrow({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 8 7" shapeRendering="crispEdges" className={cn("mt-2.5 w-3 shrink-0 fill-[#4B2A20] sm:mt-3.5 sm:w-4", className)}>
      <path d="M0 3h5V1h1v1h1v1h1v1H7v1H6v1H5V4H0z" />
    </svg>
  );
}

/** The featured game: a word chain that stops where the learner comes in. */
export function ShiritoriHero() {
  let tile = 0;
  const pop = () => ({ animationDelay: `${tile++ * 70}ms` });
  return (
    <section className={HERO}>
      <Rays x={36} y={4} />
      <div className="relative flex flex-col gap-3.5 p-4 sm:gap-5 sm:p-7">
        <h2 className="font-sign text-2xl leading-tight lg:text-[32px]">Shiritori with Tama</h2>
        <div aria-hidden lang="ja" className="flex flex-wrap items-start gap-x-1.5 gap-y-3 font-kana sm:gap-x-2.5">
          {CHAIN.map((word, at) => (
            <div key={word.kana} className={cn("flex items-start gap-1.5 sm:gap-2.5", word.wideOnly && "max-sm:hidden")}>
              {/* The arrow into the second word goes with the first one on narrow screens. */}
              {at > 0 && <Arrow className={CHAIN[at - 1].wideOnly ? "max-sm:hidden" : undefined} />}
              <span className="flex flex-col items-center gap-1">
                <span className="flex gap-0.5 sm:gap-1">
                  {[...word.kana].map((letter, i, all) => {
                    // The letters that join two words. The very first letter joins nothing.
                    const joins = i === all.length - 1 || (i === 0 && at > 0);
                    return <span key={i} style={pop()} className={cn(TILE, joins ? LINK_TILE : "bg-white")}>{letter}</span>;
                  })}
                </span>
                <span lang="en" data-romaji className="font-sans text-[13px] font-bold">{word.romaji}</span>
              </span>
            </div>
          ))}
          <div className="flex items-start gap-1.5 sm:gap-2.5">
            <Arrow />
            <span className="flex gap-0.5 sm:gap-1">
              <span style={pop()} className={cn(TILE, LINK_TILE)}>ら</span>
              <span style={pop()} className={cn(TILE, "border-dashed bg-[#FFF3DC]")}>?</span>
            </span>
          </div>
        </div>
        {/* Room on the right for Tama. */}
        <div className="flex flex-col items-start gap-3.5 pr-20 min-[360px]:pr-24 sm:pr-48">
          <p className="max-w-[22em] text-[17px] leading-snug font-bold">Your word starts with the last letter of Tama&apos;s.</p>
          <Button variant="start" className="min-h-14 px-4 text-lg min-[360px]:px-7" href="/practice/shiritori">Play shiritori</Button>
        </div>
      </div>
      <BigTama pose="happy" className="absolute right-2 -bottom-1 w-[84px] min-[360px]:w-[104px] sm:right-5 sm:w-[176px]" />
    </section>
  );
}

export interface Game {
  name: string;
  detail: string;
  href: string;
  scene: Scene;
}

/** One game: a picture of the move you make in it, then its name. */
export function GameCard({ game }: { game: Game }) {
  const { picture, stage } = SCENES[game.scene];
  return (
    <li>
      <Link href={game.href} className="px-key group flex h-full flex-col bg-sheet">
        <span aria-hidden className={cn("relative flex h-28 items-center justify-center overflow-hidden border-b-[3px] border-edge py-2 sm:h-36 sm:py-3", stage)}>
          <span className={PAPER}>{picture}</span>
        </span>
        <span className="px-3 pt-2.5 text-[17px] leading-tight font-black">{game.name}</span>
        <span className="px-3 pt-1 pb-4 text-[15px] leading-snug text-muted"><Ja>{game.detail}</Ja></span>
      </Link>
    </li>
  );
}

/** The drills' featured round: ten questions from what is weakest. */
export function MixedHero({ ready }: { ready: boolean }) {
  return (
    <section className={HERO}>
      <Rays x={36} y={4} />
      <div className="relative flex flex-col items-start gap-3.5 p-4 sm:gap-5 sm:p-7">
        <h2 className="font-sign text-2xl leading-tight lg:text-[32px]">Mixed ten</h2>
        <span aria-hidden className="grid grid-cols-10 gap-[3px] sm:gap-1.5">
          {Array.from({ length: 10 }, (_, i) => (
            <span key={i} style={{ animationDelay: `${i * 70}ms` }} className="pop-in grid size-6 place-items-center border-2 border-dashed border-[#2A1C18] bg-[#FFF3DC] text-sm font-black sm:size-10 sm:text-xl">?</span>
          ))}
        </span>
        <div className="flex flex-col items-start gap-3.5 pr-20 min-[360px]:pr-24 sm:pr-48">
          <p className="text-[17px] leading-snug font-bold">{ready ? "Ten mixed questions, weakest first." : "Ten mixed questions open after your first lesson."}</p>
          <Button variant="start" className="min-h-14 px-4 text-lg min-[360px]:px-7" href={ready ? "/practice/mixed" : "/lesson"}>{ready ? "Start" : "Go to your lesson"}</Button>
        </div>
      </div>
      <BigTama pose="look" className="absolute right-2 -bottom-1 w-[84px] min-[360px]:w-[104px] sm:right-5 sm:w-[176px]" />
    </section>
  );
}

/** How many mistakes wait, circled by the teacher, and the way to them. */
export function MistakesNote({ count }: { count: number }) {
  return (
    <section className="px flex items-center justify-between gap-3 bg-sheet py-2 pr-3 pl-2 max-sm:w-full">
      <p className="flex items-center gap-2 leading-tight font-bold">
        <span className="relative grid size-11 shrink-0 place-items-center text-lg font-black text-mark-text">
          {count}
          <RedCircle label="" className="absolute inset-0 size-full" />
        </span>{" "}
        {count === 1 ? "mistake" : "mistakes"} to put right.
      </p>
      <Button variant="second" className="min-h-11 shrink-0 px-4 pt-2 pb-3 text-[15px]" href="/practice/mistakes">My mistakes</Button>
    </section>
  );
}

export interface Drill {
  name: string;
  detail: string;
  href: string;
  art: GameArt;
}

export interface DrillGroup {
  title: string;
  character: string;
  awning: string;
  /** The square behind each small picture. */
  tile: string;
  drills: Drill[];
}

/** One stall: its striped roof, its sign and a board with a row for each thing to do. */
export function DrillBoard({ id, title, character, awning, tile, drills }: DrillGroup & { id: string }) {
  return (
    <section id={id} className="scroll-mt-4 break-inside-avoid pb-10">
      <Awning colour={awning} stripes={10} className="relative z-10 -mx-1.5 h-9 w-[calc(100%+12px)]" />
      <div className="px -mt-2 bg-sheet pt-2">
        <h2 className="flex items-center gap-2 border-b-[3px] border-edge px-4 py-2.5 font-sign text-xl">
          <span aria-hidden lang="ja" className="font-kana font-semibold">{character}</span>{title}
        </h2>
        <ul className="divide-y-[3px] divide-tint">
          {drills.map((drill) => (
            <li key={drill.href}>
              <Link href={drill.href} className="hop flex min-h-16 items-center gap-3.5 px-3 py-2.5 transition-colors hover:bg-tint">
                <span className={cn("px grid size-12 shrink-0 place-items-center", tile)}>
                  <Pixels picture={gameArt(drill.art)} className="hop-up size-9" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[17px] leading-tight font-black">{drill.name}</span>
                  <span className="block pt-0.5 text-[15px] leading-snug text-muted"><Ja>{drill.detail}</Ja></span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
