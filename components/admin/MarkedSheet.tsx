import { KanaSquare } from "@/components/ui/KanaSquare";
import type { HardSpot } from "@/lib/admin/server";

const MISTAKES: Record<string, string> = { order: "Stroke order", direction: "Stroke direction", shape: "Shape" };
const KINDS: Record<string, string> = { kana: "Letter", word: "Word", kanji: "Kanji" };

// The teacher's loop, drawn around the number of misses.
const LOOP = "M19 4C9 2 2 9 3 19 4 30 13 37 23 35 33 33 38 24 35 15 31 7 22 3 12 7";

/** The hardest items as a marked practice sheet: each in its square, with its misses circled in red underneath. */
export function MarkedSheet({ spots }: { spots: HardSpot[] }) {
  return (
    <ol className="grid grid-cols-3 gap-x-3 gap-y-6 sm:gap-x-4 lg:grid-cols-5">
      {spots.map((spot) => {
        const long = spot.label.length > 2;
        return (
          // Three across leaves a tenth square alone on its row, so a phone shows nine.
          <li key={spot.key} className="flex min-w-0 flex-col gap-2.5 max-sm:[&:nth-child(10)]:hidden">
            <KanaSquare character={long ? "" : spot.label} label="">
              {/* A long word gets smaller letters, so that it stays inside the square. */}
              {long && (
                <text x={54.5} y={56} textAnchor="middle" dominantBaseline="central" fontSize={Math.min(32, 96 / spot.label.length)} fontWeight={600} fill="var(--ink)" className="font-kana">
                  {spot.label}
                </text>
              )}
            </KanaSquare>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 leading-snug">
              <strong lang="ja" className="sr-only">
                {spot.label}
              </strong>
              <svg viewBox="0 0 38 38" className="size-10 shrink-0" role="img" aria-label={`${spot.wrong} wrong`}>
                <path d={LOOP} fill="none" stroke="var(--mark)" strokeWidth={2.4} strokeLinecap="round" />
                <text x={19} y={20} textAnchor="middle" dominantBaseline="central" fontSize={15} fontWeight={700} fill="var(--mark-text)">
                  {spot.wrong}
                </text>
              </svg>
              <strong>of {spot.asked}</strong>
              <span className="basis-full text-[15px] text-muted">{spot.mistake ? (MISTAKES[spot.mistake] ?? spot.mistake) : (KINDS[spot.kind] ?? spot.kind)}</span>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
