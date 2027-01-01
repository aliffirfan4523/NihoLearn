import Link from "next/link";
import { Ja } from "@/components/path/Ja";
import { BigTama } from "@/components/street/BigTama";
import { ShopDrawing } from "@/components/street/ShopDrawing";
import { Pixels } from "@/components/street/Pixels";
import { AheadLink } from "@/components/ui/AheadLink";
import { RedCircle } from "@/components/ui/Marks";
import type { StageProgress } from "@/lib/path/progress";
import { PARTS } from "@/lib/path/stages";
import { lantern, postbox, torii, tree, vending, type Picture } from "@/lib/street/scenery";
import { HIRAGANA_SHOPS } from "@/lib/street/shops";
import { cn } from "@/lib/utils";

/** What stands beside the road in each part of town, taken in turn. */
const LOOKS: { ground: string; props: Picture[]; size: number[] }[] = [
  { ground: "var(--ground-1)", props: [tree("blossom"), postbox(), tree("wisteria"), tree("blossom"), tree("ginkgo")], size: [88, 40, 88, 104, 88] },
  { ground: "var(--ground-2)", props: [tree("maple"), vending(), tree("ginkgo"), lantern(), tree("maple")], size: [96, 56, 88, 44, 88] },
  { ground: "var(--ground-3)", props: [lantern(), torii(), tree("blossom"), lantern(), tree("wisteria")], size: [48, 128, 88, 48, 88] },
  { ground: "var(--ground-1)", props: [vending(), tree("maple"), lantern(), postbox(), tree("ginkgo")], size: [56, 96, 44, 40, 88] },
];

/** The stages, on one road that winds through the parts of town. It starts at stage `from`. A part past stage `at` is shut until asked for. */
export function TownRoad({ path, from = 1, at: here }: { path: StageProgress[]; from?: number; at?: number }) {
  return PARTS.map((part, i) => {
    const stages = path.filter(({ stage }) => stage.number >= part.from && stage.number <= part.to);
    const done = stages.filter((s) => s.state === "done").length;
    const look = LOOKS[i];
    if (part.to < from) return null;
    // Stages above are out of sight, so no road comes in from them.
    const start = part.from <= from;
    const final = i === PARTS.length - 1;
    const later = here !== undefined && part.from > here;
    const stops = (
      <ol start={Math.max(from, part.from)} className="relative mx-auto max-w-[640px]">
        {stages.map((s, at) => s.stage.number >= from && <Stop key={s.stage.number} progress={s} left={at % 2 === 0} first={later ? at === 0 : s.stage.number === from} last={at === stages.length - 1} end={final && at === stages.length - 1} part={i} prop={look.props[at % 5]} size={look.size[at % 5]} />)}
      </ol>
    );
    if (later)
      return (
        // The last part reaches under the room the page leaves at its foot, as the road does.
        <details key={part.title} className={cn("group bleed relative overflow-hidden border-t-[3px] border-edge", final && "pb-32 lg:pb-14")} style={{ background: look.ground }}>
          <summary className="relative block cursor-pointer list-none px-5 py-5 text-center [&::-webkit-details-marker]:hidden">
            <GroundTexture id={`ground-${i}`} />
            <span className="px-key relative inline-flex flex-col items-center bg-start px-7 pt-3 pb-4 text-on-start">
              <h2 className="font-sign text-xl lg:text-2xl">{part.title}</h2>
              <span className="font-bold">
                {done} of {stages.length} stages done. <span className="underline underline-offset-4 group-open:hidden">Show</span>
                <span className="underline underline-offset-4 not-group-open:hidden">Hide</span>
              </span>
            </span>
          </summary>
          <div className="relative pt-3">
            <GroundTexture id={`ground-${i}-road`} />
            {stops}
          </div>
        </details>
      );
    return (
      <section key={part.title} className="bleed relative overflow-hidden border-t-[3px] border-edge" style={{ background: look.ground }}>
        <GroundTexture id={`ground-${i}`} />
        <div className={cn("relative mx-auto max-w-[640px] px-5 pt-8 text-center", start ? "pb-10" : "pb-20")}>
          {!start && (
            <>
              <span aria-hidden className={cn(road, "top-0 left-[76%] bottom-[18px] w-9 -translate-x-1/2 border-x-[3px] border-edge")} />
              <span aria-hidden className={cn(road, "right-[24%] bottom-0 left-[24%] -mx-[18px] h-9 border-[3px] border-edge")} />
            </>
          )}
          <div className="px relative mx-auto inline-block bg-start px-7 py-4 text-on-start">
            <h2 className="font-sign text-2xl lg:text-3xl">{part.title}</h2>
            <p className="font-bold">{done === stages.length ? `All ${done} stages done` : `${done} of ${stages.length} stages done`}</p>
          </div>
        </div>
        {stops}
      </section>
    );
  });
}

const road = "absolute bg-[var(--road)]";

function Stop({ progress: { stage, state, lessons }, left, first, last, end, part, prop, size }: { progress: StageProgress; left: boolean; first: boolean; last: boolean; end: boolean; part: number; prop: Picture; size: number }) {
  const next = lessons.find((lesson) => !lesson.done);
  const now = state === "current";
  const done = lessons.filter((l) => l.done).length;
  const side = left ? "left-[24%]" : "left-[76%]";
  const StageLink = now ? AheadLink : Link;
  return (
    <li className={cn("relative", now ? "min-h-[250px]" : "min-h-[164px]")}>
      {/* The road: into this stage from above, out at the bottom, then across. */}
      <span aria-hidden className={cn(road, side, "z-[2] w-9 -translate-x-1/2 border-x-[3px] border-edge", first ? "top-12" : "-top-[15px]", end ? "h-12" : last ? "bottom-0" : "-bottom-[15px]")} />
      {!last && <span aria-hidden className={cn(road, "right-[24%] left-[24%] -bottom-[18px] z-[1] -mx-[18px] h-9 border-[3px] border-edge")} />}
      <span aria-hidden className={cn("road-dots absolute z-[2] w-1.5 -translate-x-1/2", side, first ? "top-12" : "top-4", "bottom-6", end && "hidden")} />
      <Pixels picture={prop} className={cn("absolute -bottom-3 z-[2]", left ? "right-[4%] sm:-right-[14%]" : "left-[4%] sm:-left-[14%]")} style={{ width: size }} />
      {/* Wide screens have room for more of the town. */}
      <span aria-hidden className={cn("absolute top-0 z-[2] hidden md:block", left ? "-left-[27%]" : "-right-[27%]")}>
        {part < 2 && stage.number % 2 === 1 ? <TownShop at={stage.number} className="w-32" /> : <Pixels picture={tree(NEAR[(stage.number + part) % 3])} className="w-24" />}
      </span>

      {/* The box keeps it on the road: a key moves itself when it hops or is pressed. */}
      <div className={cn("absolute z-[4] -translate-x-1/2", side, now ? "top-3" : "top-5")}>
      <StageLink
        href={`/path/${stage.number}`}
        aria-label={`Stage ${stage.number}: ${stage.title}${state === "done" ? ", done" : now ? ", you are here" : ""}`}
        className={cn(
          "px-key relative flex items-center justify-center font-kana font-semibold",
          now ? "stage-now size-[104px] bg-start pb-1.5 text-6xl text-on-start" : "size-20 pb-1.5 text-[44px]",
          state === "done" && "bg-gold text-cocoa", state === "ahead" && "bg-tint text-letter-soft",
        )}
      >
        <span lang="ja" aria-hidden>{stage.character}</span>
        {state === "done" && <span className="px absolute -right-3 -bottom-2 bg-white p-0.5"><RedCircle label="" /></span>}
      </StageLink>
      </div>

      <div className={cn("absolute z-[3] w-[52%]", now ? "top-3" : "top-5", left ? "left-[42%]" : "right-[42%] flex justify-end")}>
        {now ? (
          <div className="px bg-sheet p-4 text-left">
            <BigTama pose="happy" className={cn("absolute -top-[74px] w-[92px]", left ? "right-0" : "left-0")} />
            <h3 className="font-sign text-xl leading-tight"><Ja>{stage.title}</Ja></h3>
            <p className="mt-1.5 text-[15px] leading-snug font-bold">{done} of {lessons.length} lessons done</p>
            <p className="text-[15px] leading-snug">Next: {next ? <Ja>{next.title}</Ja> : "the stage check"}</p>
          </div>
        ) : (
          <div className="px w-fit bg-sheet px-3 py-2 text-left">
            <h3 className="leading-snug font-black"><Ja>{stage.title}</Ja></h3>
          </div>
        )}
      </div>
    </li>
  );
}

const NEAR = ["blossom", "maple", "wisteria"] as const;

function TownShop({ at, className }: { at: number; className?: string }) {
  const shop = HIRAGANA_SHOPS[at % HIRAGANA_SHOPS.length];
  const sign = [...shop.sign].map((character) => ({ character, ink: null }));
  return (
    <svg viewBox="0 0 24 28" shapeRendering="crispEdges" className={className}>
      <ShopDrawing progress={{ shop, sign, written: 1, total: 1, open: true, missing: [], skipped: [] }} />
    </svg>
  );
}

/** Fallen petals and pebbles, so the ground is never one flat colour. */
function GroundTexture({ id }: { id: string }) {
  return (
    <svg aria-hidden className="absolute inset-0 size-full">
      <pattern id={id} width="128" height="128" patternUnits="userSpaceOnUse" shapeRendering="crispEdges">
        <path fill="#fff" fillOpacity=".34" d="M12 20h8v4h-8zM16 16h4v12h-4zM92 52h4v4h-4zM60 100h8v4h-8zM100 116h4v4h-4z" />
        <path fill="var(--edge)" fillOpacity=".13" d="M44 44h12v4h-12zM104 12h8v4h-8zM24 84h8v4h-8zM80 84h4v4h-4z" />
      </pattern>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
