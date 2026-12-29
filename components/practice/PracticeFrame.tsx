import type { ReactNode } from "react";
import { BackLink } from "@/components/learn/BackLink";
import { Ja } from "@/components/path/Ja";
import { Awning } from "@/components/practice/Stall";
import { Pixels } from "@/components/street/Pixels";
import { gameArt, type GameArt } from "@/lib/street/scenery";

/** Where a page leads back to. */
export interface Back {
  href: string;
  label: string;
}

export const DRILLS: Back = { href: "/practice?show=drills", label: "Back to practice" };

/** Behind the counter of one stall: its roof, its sign and the way out. */
export function PracticeFrame({
  title,
  intro,
  back = DRILLS,
  art = "cards",
  children,
}: {
  title: string;
  intro?: ReactNode;
  back?: Back;
  art?: GameArt;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-6 playing:gap-2 playing:[&>nav]:order-last playing:[&>nav]:mt-4">
      <div className="frame-awning bleed relative -mt-6 playing:hidden lg:-mt-11">
        <Awning colour="#FF7F5C" stripes={10} className="h-12 w-full lg:hidden" />
        <Awning colour="#FF7F5C" stripes={26} className="hidden h-16 w-full lg:block" />
      </div>
      <div className="frame-head flex items-start justify-between gap-4">
        <div className="min-w-0 playing:flex playing:flex-1 playing:items-center playing:justify-between playing:gap-4">
          <BackLink href={back.href}>{back.label}</BackLink>
          <h1 className="mt-1 font-sign text-[28px] leading-[1.1] text-balance playing:mt-0 playing:text-end playing:text-base lg:text-[44px]"><Ja>{title}</Ja></h1>
          {intro && <p className="mt-2.5 max-w-[40em] text-[17px] playing:hidden">{typeof intro === "string" ? <Ja>{intro}</Ja> : intro}</p>}
        </div>
        <span className="frame-art px pop-in playing:hidden mt-3 mr-1 shrink-0 bg-[#FFD98A] p-2 lg:p-3"><Pixels picture={gameArt(art)} className="w-14 lg:w-24" /></span>
      </div>
      {children}
    </div>
  );
}
