"use client";

import { Logo } from "@/components/layout/Logo";
import { NavIcon } from "@/components/layout/NavIcon";
import { AheadLink } from "@/components/ui/AheadLink";
import { mainNav, secondaryNav, type NavItem, type NavName } from "@/lib/routes";
import { useStreetSpot } from "@/lib/street/back";
import { cn } from "@/lib/utils";

/** The cocoa menu on wide screens. */
export function SideNav({ active }: { active?: NavName }) {
  // The menu leads back to the very place the learner left.
  const spot = useStreetSpot();
  const link = (item: NavItem, icon: boolean) => (
    <AheadLink
      key={item.href}
      href={item.label === "Street" && active !== "Street" && spot ? spot.address : item.href}
      aria-current={item.label === active ? "page" : undefined}
      className={cn(
        "flex min-h-14 items-center gap-3.5 px-3.5 transition focus-visible:outline-start",
        icon ? "text-[17px]" : "text-base",
        item.label === active ? "px bg-gold font-black text-cocoa" : "text-on-cocoa hover:bg-white/10",
      )}
    >
      {icon && <NavIcon name={item.label} />}
      {item.label}
    </AheadLink>
  );

  return (
    <nav
      aria-label="Main"
      className="sticky top-0 hidden h-dvh w-[232px] shrink-0 flex-col gap-2.5 overflow-y-auto border-r-[3px] border-edge bg-nav px-[18px] py-7 lg:flex"
    >
      <AheadLink href="/" className="mb-6 px-2.5 text-on-cocoa focus-visible:outline-start">
        <Logo />
      </AheadLink>
      {mainNav.map((item) => link(item, true))}
      <div className="mt-auto flex flex-col gap-1.5 pt-6">{secondaryNav.map((item) => link(item, false))}</div>
    </nav>
  );
}
