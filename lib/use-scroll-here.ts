import { useEffect, useRef } from "react";

/** Brings a game to the top of the screen when it starts, so its answers are in view on a phone. */
export function useScrollHere<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => ref.current?.scrollIntoView({ block: "start" }), []);
  return ref;
}
