"use client";

import { NavIcon } from "@/components/layout/NavIcon";
import { AheadLink } from "@/components/ui/AheadLink";
import { mainNav, type NavName } from "@/lib/routes";
import { useStreetSpot } from "@/lib/street/back";
import { cn } from "@/lib/utils";

/** The five-item bar on phones. The rest is reached through the profile, from the picture on Today. */
export function BottomNav({ active }: { active?: NavName }) {
  // The menu leads back to the very place the learner left.
  const spot = useStreetSpot();
  return (
    <nav
      aria-label="Main"
      className="phone-menu fixed inset-x-0 bottom-0 z-40 flex gap-1 border-t-[3px] border-edge bg-nav px-2 pb-[env(safe-area-inset-bottom)] playing:hidden lg:hidden"
    >
      {mainNav.map((item) => (
        <AheadLink
          key={item.href}
          href={item.label === "Street" && active !== "Street" && spot ? spot.address : item.href}
          aria-current={item.label === active ? "page" : undefined}
          className={cn(
            "flex min-h-[66px] flex-1 flex-col items-center justify-center gap-0.5 text-[13px] leading-tight focus-visible:-outline-offset-3",
            item.label === active ? "-mt-3 mb-1.5 bg-gold font-black text-cocoa px" : "text-white",
          )}
        >
          <NavIcon name={item.label} />
          {item.label}
        </AheadLink>
      ))}
    </nav>
  );
}
