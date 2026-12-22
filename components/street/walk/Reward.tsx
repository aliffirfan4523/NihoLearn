import { Pixels } from "@/components/street/Pixels";
import { LEVEL_NAMES, type Gain, type Level } from "@/lib/street/save";
import { yen } from "@/lib/practice/till";
import { heart } from "@/lib/street/town-art";

export function Hearts({ level, className = "h-4" }: { level: Level; className?: string }) {
  const { japanese, english } = LEVEL_NAMES[level];
  return (
    <span className="inline-flex items-center gap-1">
      <span className="sr-only">Friendship: <span lang="ja">{japanese}</span>, {english}</span>
      {[1, 2, 3].map((n) => <Pixels key={n} picture={heart(level >= n)} className={`${className} w-auto`} />)}
    </span>
  );
}

/** What a round brought, in money and friendship. */
export function Reward({ gain: { yen: money, points, already, level } }: { gain: Gain }) {
  if (already) return <p className="text-[15px] leading-snug">You had today&apos;s reward already. Come back tomorrow for more.</p>;
  if (!money && !points) return null;
  return (
    <div className="text-[16px] leading-snug font-bold">
      <p className="flex flex-wrap items-center gap-x-4 gap-y-1">
        {money !== 0 && <span>{money > 0 ? "+" : "\u2212"}{yen(Math.abs(money))}</span>}
        {points !== 0 && <span className="inline-flex items-center gap-1.5"><Pixels picture={heart(points > 0)} className="h-4 w-auto" />{points > 0 ? `+${points}` : `\u2212${-points}`} friendship</span>}
      </p>
      {level && <p>Now you are <span lang="ja" className="font-kana text-[19px]">{LEVEL_NAMES[level].japanese}</span>, <span data-romaji>{LEVEL_NAMES[level].romaji}, </span>{LEVEL_NAMES[level].english}.{level === 2 && " Friends speak casually and give you better prices."}</p>}
    </div>
  );
}
