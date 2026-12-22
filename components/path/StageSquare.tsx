import type { StageState } from "@/lib/path/progress";
import { cn } from "@/lib/utils";

const LOOK: Record<StageState, string> = {
  // The same day and night: at night the main colour is the current stage's coral.
  done: "border-cocoa bg-cocoa text-on-cocoa",
  current: "border-start bg-start text-on-start",
  ahead: "border-line bg-sheet text-letter-soft",
};

/** A stage's own character. Put its name and state in text beside it. */
export function StageSquare({ character, state, large = false }: { character: string; state: StageState; large?: boolean }) {
  return (
    <span aria-hidden lang="ja" className={cn("flex shrink-0 items-center justify-center border-[1.5px] font-kana font-semibold", large ? "size-[72px] text-[40px]" : "size-14 text-3xl", LOOK[state])}>
      {character}
    </span>
  );
}
