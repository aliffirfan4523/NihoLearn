"use client";

import { useEffect } from "react";

const SEEN_KEY = "niholearn-street-seen";

/** Raises any shop that opened since the last visit from the ground up, once. */
export function BuildNewShops({ open }: { open: string[] }) {
  const openIds = open.join(",");
  useEffect(() => {
    const ids = openIds.split(",").filter(Boolean);
    let seen: string[] = [];
    try {
      seen = JSON.parse(localStorage.getItem(SEEN_KEY) ?? "[]");
      localStorage.setItem(SEEN_KEY, JSON.stringify(ids));
    } catch {
      return; // Storage is off: show the street without the animation.
    }
    for (const id of ids.filter((shop) => !seen.includes(shop))) {
      document.querySelectorAll(`[data-shop="${id}"]`).forEach((shop) => shop.classList.add("street-build"));
    }
  }, [openIds]);
  return null;
}
