import type { ReactNode } from "react";
import { BigTama } from "@/components/street/BigTama";
import { Burst } from "@/components/street/Fireworks";
import { cn } from "@/lib/utils";

/** Tama asks the question in a speech bubble, then cheers or droops at the answer. */
export function TamaAsks({ right, children }: { right?: boolean | null; children: ReactNode }) {
  return (
    <div className="flex items-end gap-4 playing:gap-3">
      <div className="relative w-[92px] shrink-0 playing:w-[64px] sm:w-[116px]">
        {right && <Burst />}
        <div key={String(right)} className={cn(right === true && "tama-jump", right === false && "tama-shake")}>
          <BigTama pose={right === true ? "happy" : right === false ? "sad" : "look"} className="-mr-3 w-[calc(100%+12px)]" />
        </div>
      </div>
      <div className="px bubble relative mb-3 min-w-0 flex-1 bg-sheet px-4 py-3.5 playing:mb-1 playing:px-3.5 playing:py-2.5">{children}</div>
    </div>
  );
}

/** What the right answer was, on a gold or a pink slip. The status region is always there, so it is read out. */
export function Verdict({ right, children }: { right: boolean | null; children?: ReactNode }) {
  return (
    <div role="status" className={cn("text-[17px]", right !== null && "px slip px-4 py-3", right === true && "bg-gold text-cocoa", right === false && "bg-mark-soft")}>
      {right !== null && children}
    </div>
  );
}
