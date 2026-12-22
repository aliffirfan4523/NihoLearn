import type { StageState } from "@/lib/path/progress";
import { cn } from "@/lib/utils";

const LOOK: Record<StageState, string> = {
  done: "bg-gold text-cocoa",
  current: "bg-start text-on-start",
  ahead: "bg-tint text-letter-soft",
};

/** A stage's own character. Put its name and state in text beside it. */
export function StageSquare({ character, state, large = false }: { character: string; state: StageState; large?: boolean }) {
  return (
    <span aria-hidden lang="ja" className={cn("flex shrink-0 items-center justify-center px font-kana font-semibold", large ? "size-[72px] text-[40px]" : "size-14 text-3xl", LOOK[state])}>
      {character}
    </span>
  );
}
