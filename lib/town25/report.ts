// Tells the app, when the town is inside it, that a letter was written from memory. The app decides what counts.
import { WROTE, type Wrote } from "@/lib/town25-learning";

export function wrote(letter: string, correct: boolean) {
  if (window.parent === window) return;
  window.parent.postMessage({ type: WROTE, letter, correct } satisfies Wrote, location.origin);
}
