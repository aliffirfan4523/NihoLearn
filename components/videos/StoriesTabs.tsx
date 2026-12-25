import { Pixels } from "@/components/street/Pixels";
import { AheadLink } from "@/components/ui/AheadLink";
import { gameArt, menuArt } from "@/lib/street/scenery";
import { cn } from "@/lib/utils";

/** Stories to read and videos to watch, as two places with their pictures. */
export function StoriesTabs({ current }: { current: "/stories" | "/stories/watch" }) {
  const places = [
    { label: "Read", href: "/stories", art: menuArt("Stories") },
    { label: "Watch", href: "/stories/watch", art: gameArt("screen") },
  ];
  return (
    <nav aria-label="Read or watch" className="grid w-full max-w-[320px] grid-cols-2 gap-2.5 px-[3px] sm:gap-4">
      {places.map(({ label, href, art }) => (
        <AheadLink
          key={href}
          href={href}
          aria-current={href === current ? "page" : undefined}
          className={cn("hop px-key flex min-h-14 items-center justify-center gap-2.5 pb-1.5 text-[17px] font-black", href === current ? "bg-gold text-cocoa" : "bg-sheet text-ink")}
        >
          <Pixels picture={art} className="hop-up size-8" />
          {label}
        </AheadLink>
      ))}
    </nav>
  );
}
