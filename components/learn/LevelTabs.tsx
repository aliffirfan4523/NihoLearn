import { Pixels } from "@/components/street/Pixels";
import { AheadLink } from "@/components/ui/AheadLink";
import { formatLevel, jlptLevels } from "@/lib/routes";
import { gameArt, menuArt, train, type Picture } from "@/lib/street/scenery";
import { cn } from "@/lib/utils";

const PLACES: { label: string; detail: string; href: string; art: Picture }[] = [
  { label: "Path", detail: "Step by step", href: "/path", art: menuArt("Learn") },
  { label: "Kana", detail: "Every letter", href: "/kana", art: gameArt("brush") },
  { label: "Everyday", detail: "How people talk", href: "/everyday", art: gameArt("chat") },
  { label: "JLPT", detail: "Test levels", href: `/${jlptLevels[0]}`, art: gameArt("kanji") },
];
const LEVELS = jlptLevels.map((level) => ({ label: formatLevel(level), href: `/${level}` }));

/** The four places to learn, as picture keys. The five test levels only show once JLPT is chosen. */
export function LevelTabs({ current }: { current: string }) {
  const onLevel = LEVELS.some((level) => level.href === current);
  return (
    <nav aria-label="Ways to learn" className="flex max-w-[640px] flex-col gap-4">
      <ul className="grid grid-cols-4 gap-2.5 px-[3px] sm:gap-4">
        {PLACES.map(({ label, detail, href, art }) => {
          const on = href === current || (label === "JLPT" && onLevel);
          return (
            <li key={href}>
              <AheadLink
                href={href}
                aria-current={href === current && !onLevel ? "page" : on ? "true" : undefined}
                className={cn("hop px-key flex h-full flex-col items-center gap-1.5 px-1 pt-3 pb-4 text-center", on ? "bg-gold text-cocoa" : "bg-sheet text-ink")}
              >
                <Pixels picture={art} className="hop-up size-10 sm:size-12" />
                <span className="text-[15px] leading-tight font-black sm:text-lg">{label}</span>
                <span className={cn("hidden text-sm leading-tight sm:block", !on && "text-muted")}>{detail}</span>
              </AheadLink>
            </li>
          );
        })}
      </ul>
      {onLevel && (
        <div className="relative px-[3px] pt-5">
          {/* The levels are stops on one line, with the train at the chosen one. */}
          <span aria-hidden className="absolute inset-x-0 top-[17px] h-[3px] bg-muted" />
          <ul className="grid grid-cols-5 gap-2.5 sm:gap-4">
            {LEVELS.map(({ label, href }) => (
              <li key={href} className="relative">
                {href === current && <Pixels picture={train()} className="absolute -top-[17px] left-1/2 h-[14px] w-[72px] -translate-x-1/2" />}
                <AheadLink
                  href={href}
                  aria-current={href === current ? "page" : undefined}
                  className={cn("px-key flex min-h-12 items-center justify-center pb-1.5 text-[17px] font-black", href === current ? "bg-gold text-cocoa" : "bg-sheet text-ink")}
                >
                  {label}
                </AheadLink>
              </li>
            ))}
          </ul>
        </div>
      )}
    </nav>
  );
}
