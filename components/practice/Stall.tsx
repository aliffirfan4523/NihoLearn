import Link from "next/link";
import type { ReactNode } from "react";
import { Ja } from "@/components/path/Ja";
import { BigTama } from "@/components/street/BigTama";
import { Pixels } from "@/components/street/Pixels";
import { gameArt, type GameArt } from "@/lib/street/scenery";
import { cn } from "@/lib/utils";

export interface Mode {
  name: string;
  detail: string;
  href: string;
  art: GameArt;
}

const TILES = ["bg-[#DCCEFC]", "bg-[#FFD98A]", "bg-[#FFC2CF]", "bg-[#FFE3D8]"];

/** A market stall: a striped roof, a sign and one tile for each thing to play. */
export function Stall({ title, character, awning, modes, tile = 0, id }: { title: string; character: string; awning: string; modes: Mode[]; tile?: number; id?: string }) {
  const wide = modes.length > 3;
  return (
    <section id={id} className={cn("min-w-0 scroll-mt-4", wide && "lg:col-span-2")}>
      <Awning colour={awning} className="relative z-10 -mx-1.5 -mb-5 h-14 w-[calc(100%+12px)]" />
      <div className="px bg-[#C08A5A] px-3 pt-9 pb-5 lg:px-6">
        <h2 className="px mx-auto mb-5 w-fit bg-white px-5 py-1.5 font-sign text-xl text-cocoa">
          <span aria-hidden lang="ja" className="mr-2 font-kana font-semibold">{character}</span>{title}
        </h2>
        <ul className={cn("grid grid-cols-2 gap-4", wide ? "lg:grid-cols-4" : modes.length === 3 && "lg:grid-cols-3")}>
          {modes.map((mode) => (
            <li key={mode.href} className="max-lg:last:odd:col-span-2">
              <Link href={mode.href} className="px-key hop flex h-full flex-col items-center bg-sheet pb-4 text-center">
                <span className={cn("flex w-full justify-center border-b-[3px] border-edge py-3", TILES[tile % TILES.length])}>
                  <Pixels picture={gameArt(mode.art)} className="hop-up w-20" />
                </span>
                <span className="px-2 pt-2.5 text-[17px] leading-tight font-black">{mode.name}</span>
                <span className="px-2 pt-1 text-[15px] leading-snug text-muted"><Ja>{mode.detail}</Ja></span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** The gold band at the top of a page, with turning rays and Tama. */
export function GoldBand({ title, text, children }: { title: ReactNode; text: ReactNode; children?: ReactNode }) {
  return (
    <section className="bleed relative -mt-6 overflow-hidden border-b-[3px] border-edge bg-gold px-5 pt-8 pb-9 text-cocoa lg:-mt-11 lg:px-16 lg:pt-12 lg:pb-14">
      <Rays />
      <div className="relative mx-auto flex max-w-[1040px] items-end gap-3">
        <div className="flex min-w-0 flex-1 flex-col items-start gap-4">
          {title}
          <p className="text-[17px] leading-snug font-bold lg:text-xl">{text}</p>
          {children}
        </div>
        <BigTama pose="happy" className="-mr-3 w-[140px] shrink-0 lg:w-[240px]" />
      </div>
    </section>
  );
}

/** A striped roof, its edge moving a little in the wind. */
export function Awning({ colour, stripes = 12, className }: { colour: string; stripes?: number; className?: string }) {
  return (
    <svg aria-hidden viewBox={`0 0 ${stripes * 10} 12`} preserveAspectRatio="none" shapeRendering="crispEdges" className={cn("block", className)}>
      {Array.from({ length: stripes }, (_, i) => (
        <g key={i} className="awning" style={{ animationDelay: `${i * 0.12}s` }}>
          <path fill="var(--edge)" d={`M${i * 10} 0h10v11h-1v1h-8v-1h-1z`} />
          <path fill={i % 2 ? "#FFFFFF" : colour} d={`M${i * 10} .7h10v9.6h-1v1h-8v-1h-1z`} />
          <path fill="#2A1C18" fillOpacity=".16" d={`M${i * 10} 7.6h10v2.7h-1v1h-8v-1h-1z`} />
        </g>
      ))}
    </svg>
  );
}

export function Rays({ x = 28, y = 14 }: { x?: number; y?: number }) {
  return (
    <svg aria-hidden viewBox="-50 -50 100 100" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full">
      <g transform={`translate(${x} ${y})`}>
        <g className="rays">
          {Array.from({ length: 12 }, (_, i) => <path key={i} fill="#FFFFFF" fillOpacity=".28" transform={`rotate(${i * 30})`} d="M0 0L120 -15V15z" />)}
        </g>
      </g>
    </svg>
  );
}
