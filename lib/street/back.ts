"use client";

import { useMemo, useSyncExternalStore } from "react";

/** Where the learner was walking when they last left the street, so there is one way back to that very place. Kept for this tab only. */
export interface StreetSpot {
  /** The address of the street, house or shop. */
  address: string;
  /** Where Tama stood. */
  x: number;
  /** The street filled the screen. */
  play: boolean;
}

const KEY = "niholearn-street-spot";
const listeners = new Set<() => void>();

function stored(): string | null {
  try {
    return sessionStorage.getItem(KEY);
  } catch {
    return null;
  }
}

function parse(text: string | null): StreetSpot | null {
  if (!text) return null;
  try {
    const spot = JSON.parse(text) as StreetSpot;
    return typeof spot.address === "string" && /^\/street($|\?)/.test(spot.address) && typeof spot.x === "number" ? spot : null;
  } catch {
    return null;
  }
}

export const readSpot = () => parse(stored());

export function keepSpot(spot: StreetSpot | null) {
  try {
    if (spot) sessionStorage.setItem(KEY, JSON.stringify(spot));
    else sessionStorage.removeItem(KEY);
  } catch {
    // Storage is switched off: the menu still leads to the street.
  }
  listeners.forEach((tell) => tell());
}

const subscribe = (tell: () => void) => {
  listeners.add(tell);
  return () => void listeners.delete(tell);
};

export function useStreetSpot() {
  const text = useSyncExternalStore(subscribe, stored, () => null);
  return useMemo(() => parse(text), [text]);
}

/** What to call the place behind an address. */
export const placeName = (address: string) => (/[?&](place=|at=(town|seaside))/.test(address) ? "the town" : "the street");
