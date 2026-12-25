/**
 * Which letters the player can write from memory (in the town, or in the app before coming), and the
 * lessons that add to them, on the town's writing pad (pad.ts).
 */
import { kanaToRomaji } from "@/lib/japanese-utils";
import { canTrace } from "@/lib/strokes/session";
import { openPad } from "./pad";
import type { Game } from "./rooms/api";

const KEY = "letters.written";
/** The app hands over what is already written from memory, after the # of the address. */
const fromApp = [...(new URLSearchParams(location.hash.slice(1)).get("known") ?? "")];

export const known = (game: Game) => new Set([...fromApp, ...((game.save.flags[KEY] as string[] | undefined) ?? [])]);
function learn(game: Game, letter: string) {
  const kept = (game.save.flags[KEY] as string[] | undefined) ?? [];
  if (!kept.includes(letter)) game.save.flags[KEY] = [...kept, letter];
  game.keep();
}

/**
 * One letter. `trace` draws over the shape; `memory` hides it. `done` gets false if the pad was closed.
 * The pad lets on only once it was written without help.
 */
export function writeLetter(game: Game, title: string, letter: string, mode: "trace" | "memory", done: (written: boolean) => void) {
  game.closeMenu();
  openPad(letter, {
    title,
    mode,
    speak: game.speak,
    onDone: () => {
      if (mode === "memory") learn(game, letter);
      game.chime("good");
      done(true);
    },
    onClose: () => done(false),
  });
}

/** Letters of a word, one after another: each new one is traced, then written from memory. */
export function learnLetters(game: Game, letters: string[], done: () => void) {
  const [letter, ...rest] = letters.filter((l) => canTrace(l) && !known(game).has(l));
  if (!letter) return done();
  const sound = kanaToRomaji(letter);
  writeLetter(game, `A new letter: ${letter} (${sound})`, letter, "trace", (traced) => {
    if (traced) writeLetter(game, `Now from memory: ${sound}`, letter, "memory", (written) => written && learnLetters(game, rest, done));
  });
}
