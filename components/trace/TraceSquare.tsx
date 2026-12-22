"use client";

// STAND-IN for the stroke checker branch (change 2). It checks nothing: two
// buttons report a good or a bad attempt, so the lesson can be built and tested.
import type { TraceMode, TraceResult } from "@/lib/strokes";
import { strokeData } from "@/components/kana/strokeData";

export function TraceSquare({ character, mode, romaji, onComplete }: {
  character: string;
  mode: TraceMode;
  romaji?: string;
  onComplete: (result: TraceResult) => void;
}) {
  const finish = (passed: boolean) =>
    onComplete({
      character, mode, passed, helpUsed: !passed,
      mistakes: passed ? [] : [{ stroke: 0, kind: "direction" }],
      ink: [[[20, 20], [80, 80]]],
    });
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 109 109" role="img" aria-label={`Practice square for ${romaji ?? character}`} className="block aspect-square w-full border border-line bg-sheet">
        <path d="M54.5 0V109M0 54.5H109" stroke="var(--line)" strokeWidth=".7" strokeDasharray="3 3" />
        {mode === "trace" && strokeData[character]?.map((d) => <path key={d} d={d} fill="none" stroke="var(--guide)" strokeWidth="6" strokeLinecap="round" />)}
      </svg>
      <div className="grid grid-cols-2 gap-3">
        <button type="button" className="min-h-11 border border-line" onClick={() => finish(true)}>Stand-in: right</button>
        <button type="button" className="min-h-11 border border-line" onClick={() => finish(false)}>Stand-in: wrong</button>
      </div>
    </div>
  );
}
