import { Pixels } from "@/components/street/Pixels";
import { AheadLink } from "@/components/ui/AheadLink";
import { train } from "@/lib/street/scenery";
import { cn } from "@/lib/utils";

export interface Stop {
  label: string;
  /** Read out instead of the label, where the label is cut short. */
  name?: string;
  /** A stop with an href leads to a page. One without is a button. */
  href?: string;
  value?: string;
}

const KEY = "px-key flex min-h-12 w-full items-center justify-center pb-1.5 text-[17px] font-black";

/** JLPT levels as stops on one line, with the train at the chosen one. */
export function LevelLine({
  label,
  stops,
  current,
  onChange,
  className,
}: {
  label: string;
  stops: Stop[];
  /** href or value of the chosen stop. */
  current: string;
  onChange?: (value: string) => void;
  className?: string;
}) {
  const links = stops.every((stop) => stop.href);
  const Group = links ? "nav" : "div";
  return (
    <Group role={links ? undefined : "group"} aria-label={label} className={cn("relative w-full max-w-[640px] px-[3px] pt-5", className)}>
      <span aria-hidden className="absolute inset-x-0 top-[17px] h-[3px] bg-muted" />
      <div className="grid auto-cols-fr grid-flow-col gap-2 sm:gap-4">
        {stops.map((stop) => {
          const key = stop.href ?? stop.value!;
          const on = key === current;
          const look = cn(KEY, on ? "bg-gold text-cocoa" : "bg-sheet text-ink");
          return (
            <div key={key} className="relative">
              {on && <Pixels picture={train()} className="absolute -top-[17px] left-1/2 h-[14px] w-[72px] -translate-x-1/2" />}
              {stop.href ? (
                <AheadLink href={stop.href} aria-label={stop.name} aria-current={on ? "page" : undefined} className={look}>
                  {stop.label}
                </AheadLink>
              ) : (
                <button type="button" aria-label={stop.name} aria-pressed={on} onClick={() => onChange?.(key)} className={look}>
                  {stop.label}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </Group>
  );
}
