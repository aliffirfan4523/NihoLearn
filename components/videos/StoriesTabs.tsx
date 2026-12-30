import { Pixels } from "@/components/street/Pixels";
import { AheadLink } from "@/components/ui/AheadLink";
import { gameArt, menuArt } from "@/lib/street/scenery";
import { cn } from "@/lib/utils";

/** Stories to read, stories with a song and videos to watch, as three places with their pictures. */
export function StoriesTabs({ current }: { current: "/stories" | "/stories/songs" | "/stories/watch" }) {
  const places = [
    { label: "Read", href: "/stories", art: menuArt("Stories") },
    { label: "Songs", href: "/stories/songs", art: gameArt("record") },
    { label: "Watch", href: "/stories/watch", art: gameArt("screen") },
  ];
  return (
    <nav aria-label="Read, listen or watch" className="grid w-full max-w-[480px] grid-cols-3 gap-2.5 px-[3px] sm:gap-4">
      {places.map(({ label, href, art }) => (
        <AheadLink
          key={href}
          href={href}
          aria-current={href === current ? "page" : undefined}
          className={cn("hop px-key flex min-h-14 items-center justify-center gap-1 pb-1.5 text-[15px] font-black min-[360px]:gap-1.5 min-[360px]:text-[17px] min-[400px]:gap-2.5", href === current ? "bg-gold text-cocoa" : "bg-sheet text-ink")}
        >
          <Pixels picture={art} className="hop-up size-6 min-[360px]:size-7 min-[400px]:size-8" />
          {label}
        </AheadLink>
      ))}
    </nav>
  );
}
