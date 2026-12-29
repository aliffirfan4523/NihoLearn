import { Pixels } from "@/components/street/Pixels";
import { AheadLink } from "@/components/ui/AheadLink";
import { LevelLine } from "@/components/ui/LevelLine";
import { formatLevel, jlptLevels } from "@/lib/routes";
import { gameArt, menuArt, type Picture } from "@/lib/street/scenery";
import { cn } from "@/lib/utils";

const PLACES: { label: string; detail: string; href: string; art: Picture }[] = [
  { label: "Path", detail: "Step by step", href: "/path", art: menuArt("Learn") },
  { label: "Kana", detail: "Every letter", href: "/kana", art: gameArt("brush") },
  { label: "Kanji", detail: "Five at a time", href: "/kanji", art: gameArt("kanji") },
  { label: "Everyday", detail: "How people talk", href: "/everyday", art: gameArt("chat") },
  { label: "JLPT", detail: "Test levels", href: `/${jlptLevels[0]}`, art: gameArt("exam") },
];
const LEVELS = jlptLevels.map((level) => ({ label: formatLevel(level), href: `/${level}` }));

/** The five places to learn, as picture keys. The five test levels only show once JLPT is chosen. */
export function LevelTabs({ current }: { current: string }) {
  const onLevel = LEVELS.some((level) => level.href === current);
  return (
    <nav aria-label="Ways to learn" className="flex max-w-[640px] flex-col gap-4">
      <ul className="grid grid-cols-5 gap-1.5 px-[3px] sm:gap-3">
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
                <span className="text-[13px] leading-tight font-black min-[400px]:text-[15px] sm:text-lg">{label}</span>
                <span className={cn("hidden text-sm leading-tight sm:block", !on && "text-muted")}>{detail}</span>
              </AheadLink>
            </li>
          );
        })}
      </ul>
      {onLevel && <LevelLine label="JLPT level" stops={LEVELS} current={current} />}
    </nav>
  );
}
