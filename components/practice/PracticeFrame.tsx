import type { ReactNode } from "react";
import { BackLink } from "@/components/learn/BackLink";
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
    <div className="flex flex-col gap-6">
      <div className="bleed relative -mt-6 lg:-mt-11">
        <Awning colour="#FF7F5C" stripes={10} className="h-12 w-full lg:hidden" />
        <Awning colour="#FF7F5C" stripes={26} className="hidden h-16 w-full lg:block" />
      </div>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <BackLink href={back.href}>{back.label}</BackLink>
          <h1 className="mt-1 font-sign text-[28px] leading-[1.1] text-balance lg:text-[44px]">{title}</h1>
          {intro && <p className="mt-2.5 max-w-[40em] text-[17px]">{intro}</p>}
        </div>
        <span className="px pop-in mt-3 mr-1 shrink-0 bg-[#FFD98A] p-2 lg:p-3"><Pixels picture={gameArt(art)} className="w-14 lg:w-24" /></span>
      </div>
      {children}
    </div>
  );
}
