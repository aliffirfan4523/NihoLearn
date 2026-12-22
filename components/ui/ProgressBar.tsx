import { Pixels } from "@/components/street/Pixels";
import { train } from "@/lib/street/scenery";
import { cn } from "@/lib/utils";

/** A squared bar with "6 of 80" beside its name. */
export function ProgressBar({ label, value, total, ride = false }: { label: string; value: number; total: number; /** Tama's train rides along, for a round of questions. */ ride?: boolean }) {
  const percent = total > 0 ? Math.min(100, (value / total) * 100) : 0;
  return (
    <div className={cn("flex flex-col gap-1.5", ride && "playing:flex-row-reverse playing:items-center playing:gap-4")}>
      <div className="flex justify-between text-base font-bold">
        <span className={ride ? "playing:sr-only" : undefined}>{label}</span>
        <span>{total > 0 ? `${value} of ${total}` : "None yet"}</span>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={total}
        className={ride ? "relative h-9 playing:flex-1" : "px h-4 bg-tint"}
      >
        {ride ? <Rails percent={percent} /> : <div className="bar-fill h-full bg-gold" style={{ width: `${percent}%` }} />}
      </div>
    </div>
  );
}

/** A track the train runs along. Put it in a box with a height of 9. */
export function Rails({ percent }: { percent: number }) {
  return (
    <>
      <span className="absolute inset-x-0 bottom-1 h-1.5 bg-[repeating-linear-gradient(90deg,#C08A5A_0_4px,transparent_4px_10px)]" />
      <span className="absolute inset-x-0 bottom-2 h-[3px] bg-line" />
      <span className="absolute bottom-2 left-0 h-[3px] bg-gold transition-[width] duration-500" style={{ width: `${percent}%` }} />
      <span className="absolute bottom-[8px] transition-[left] duration-700" style={{ left: `calc(${percent / 100} * (100% - 97px))` }}>
        <Pixels picture={train()} className="h-[19px] w-[97px]" />
      </span>
    </>
  );
}
