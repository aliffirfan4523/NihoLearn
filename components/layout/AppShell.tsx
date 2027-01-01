"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { ConnectionNotice } from "@/components/layout/ConnectionNotice";
import { BackToStreet } from "@/components/street/BackToStreet";
import { BottomNav } from "@/components/layout/BottomNav";
import { SideNav } from "@/components/layout/SideNav";
import { useFreshLinks } from "@/components/ui/AheadLink";
import { activeNav, isFullScreen } from "@/lib/routes";
import { useStore } from "@/lib/store";
import { useServiceWorker } from "@/lib/pwa";

// Starts as soon as this file runs, without holding up the page.
if (typeof window !== "undefined") void import("@/components/layout/japanese-fonts");

export function AppShell({ children, signedIn }: { children: ReactNode; signedIn: boolean }) {
  const pathname = usePathname();
  useTimezoneCookie();
  useNightMode();
  useMovement();
  useRomajiSetting();
  useFreshLinks();
  useServiceWorker(signedIn);

  if (!signedIn || isFullScreen(pathname)) return (
    <div className="min-h-dvh">
      {children}
      {/* Lessons say it themselves when the learner is offline. */}
      {signedIn && <ConnectionNotice soundOnly />}
    </div>
  );

  const active = activeNav(pathname);
  return (
    <div className="flex min-h-dvh">
      <a
        href="#content"
        className="fixed top-2 left-2 z-50 -translate-y-20 px bg-main px-4 py-3 font-bold text-on-main focus:translate-y-0"
      >
        Skip to content
      </a>
      <SideNav active={active} />
      <main id="content" tabIndex={-1} className="@container min-w-0 flex-1 outline-none">
        <BackToStreet />
        <div className="px-5 pt-6 pb-32 playing:pt-2 playing:pb-3 lg:px-16 lg:pt-11 lg:pb-14 lg:has-[[data-wide]]:px-6 lg:has-[[data-wide]]:pt-2 xl:has-[[data-wide]]:px-4 xl:has-[[data-wide]]:pb-2">
          <div className="mx-auto max-w-[1040px] has-[[data-wide]]:max-w-[1600px] xl:has-[[data-wide]]:max-w-none">{children}</div>
        </div>
      </main>
      <BottomNav active={active} />
      <ConnectionNotice />
    </div>
  );
}

/** The server counts study days in the learner's own time zone. */
function useTimezoneCookie() {
  useEffect(() => {
    document.cookie = `x-timezone-offset=${new Date().getTimezoneOffset()}; path=/; max-age=31536000; SameSite=Lax`;
  }, []);
}

function useNightMode() {
  const appearance = useStore((state) => state.appearance);
  useEffect(() => {
    const device = matchMedia("(prefers-color-scheme: dark)");
    const apply = () =>
      document.documentElement.classList.toggle("dark", appearance === "night" || (appearance === "auto" && device.matches));
    apply();
    device.addEventListener("change", apply);
    return () => device.removeEventListener("change", apply);
  }, [appearance]);
}

function useMovement() {
  const movement = useStore((state) => state.movement);
  useEffect(() => {
    const device = matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      const ask = movement === "auto" && device.matches;
      document.documentElement.classList.toggle("still", ask || movement === "off");
      document.documentElement.toggleAttribute("data-ask-movement", ask);
    };
    apply();
    device.addEventListener("change", apply);
    return () => device.removeEventListener("change", apply);
  }, [movement]);
}

function useRomajiSetting() {
  const showRomaji = useStore((state) => state.showRomaji);
  useEffect(() => {
    document.documentElement.toggleAttribute("data-hide-romaji", !showRomaji);
  }, [showRomaji]);
}
