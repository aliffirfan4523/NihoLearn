"use client";

import { useSyncExternalStore } from "react";
import { dayOf } from "@/lib/street/save";

/** A page left open over midnight catches up when it is looked at again, or within a minute. */
function subscribe(changed: () => void) {
  const timer = setInterval(changed, 60_000);
  document.addEventListener("visibilitychange", changed);
  return () => {
    clearInterval(timer);
    document.removeEventListener("visibilitychange", changed);
  };
}

/** The learner's own day. Empty on the server, which does not know their calendar. */
export const useToday = () => useSyncExternalStore(subscribe, () => dayOf(), () => "");
