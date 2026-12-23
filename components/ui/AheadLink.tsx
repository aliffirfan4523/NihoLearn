"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useSyncExternalStore, type ComponentProps } from "react";
import { savedSinceLastLook } from "@/lib/saved";

type Connection = { saveData?: boolean; effectiveType?: string };

let ready = false;
const waiting = new Set<() => void>();

/** Loading ahead waits until the first page is finished, and stays off for people saving data or on 2G. */
function startWhenQuiet() {
  const connection = (navigator as Navigator & { connection?: Connection }).connection;
  if (connection?.saveData || connection?.effectiveType?.endsWith("2g")) return;
  const start = () => {
    ready = true;
    waiting.forEach((tell) => tell());
  };
  const whenIdle = () => ("requestIdleCallback" in window ? requestIdleCallback(start, { timeout: 3000 }) : setTimeout(start, 500));
  if (document.readyState === "complete") whenIdle();
  else window.addEventListener("load", whenIdle, { once: true });
}
if (typeof window !== "undefined") startWhenQuiet();

const subscribe = (tell: () => void) => {
  waiting.add(tell);
  return () => void waiting.delete(tell);
};

/**
 * A link whose whole page is loaded before it is tapped, so it opens at once.
 * For the few places people go next, not for long lists: each one is a real page load on the server.
 * Not for games either, or the same round would come back.
 */
export function AheadLink(props: Omit<ComponentProps<typeof Link>, "prefetch">) {
  const ahead = useSyncExternalStore(subscribe, () => ready, () => false);
  return <Link {...props} prefetch={ahead ? true : null} />;
}

/**
 * Pages loaded ahead are kept for five minutes. Once something is saved they show old progress,
 * so they are thrown away as the learner leaves for another page.
 * Refreshing is how Next.js drops them. It must be followed by a move to another page in the same
 * moment, which cancels the refresh of this one: a game would otherwise start again.
 */
export function useFreshLinks() {
  const router = useRouter();
  useEffect(() => {
    const follow = (event: MouseEvent) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest("a") : null;
      if (!link || link.origin !== location.origin || (link.target && link.target !== "_self") || link.hasAttribute("download")) return;
      if (link.pathname === location.pathname && link.search === location.search) return;
      if (savedSinceLastLook()) router.refresh();
    };
    // Before the link's own handler.
    document.addEventListener("click", follow, true);
    return () => document.removeEventListener("click", follow, true);
  }, [router]);
}

/** Opens a page from code, like tapping a link to it. */
export function useOpenPage() {
  const router = useRouter();
  return (href: string) => {
    if (savedSinceLastLook()) router.refresh();
    router.push(href);
  };
}
