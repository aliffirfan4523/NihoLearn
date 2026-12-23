"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { fillScreen } from "@/components/street/walk/PlayScreen";
import { keepSpot, placeName, useStreetSpot } from "@/lib/street/back";

/**
 * Across the top of every page opened on the way from the street. Choosing Today ends that trip.
 * A question or game on a phone needs the whole screen, so it waits until that is over.
 */
export function BackToStreet() {
  const pathname = usePathname();
  const spot = useStreetSpot();
  useEffect(() => {
    if (pathname === "/") keepSpot(null);
  }, [pathname]);
  if (!spot || pathname === "/" || pathname === "/street") return null;
  return (
    <Link
      href={spot.address}
      // A browser only gives the whole screen to a tap.
      onClick={() => spot.play && void fillScreen({ lock: true })}
      className="way-back flex min-h-12 items-center justify-center gap-2 border-b-[3px] border-edge bg-gold px-5 text-[17px] font-black text-cocoa playing:hidden"
    >
      <span aria-hidden>←</span>
      Back to {placeName(spot.address)}
    </Link>
  );
}
