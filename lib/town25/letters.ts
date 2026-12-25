// The hidden letters of the street, out in the town: they peek from behind roofs and tuck into corners, and are kept by writing them.
import { HIDING_PLACES } from "@/lib/street/hidden";
import { openPad } from "./pad";
import type { Game, Row, Save } from "./rooms/api";

export const FOUND_PAY = 20, FOUND_ROW_PAY = 100;
export const LETTERS = HIDING_PLACES.reduce((n, place) => n + place.letters.length, 0);

/** The houses the letters hide behind. Those of the street and kanji town are named as their rooms; the town's rows are not. */
const TOWN_HOUSES: Record<string, string> = { "town-ga": "clothes", "town-za": "konbini", "town-da": "police", "town-ba": "supermarket", "town-pa": "ramen" };
const houseOf = (place: string) => TOWN_HOUSES[place] ?? place.replace(/^kanji-/, "");
const AREA_NAMES: Record<string, string> = { street: "Hiragana Street", katakana: "Katakana City", kanji: "Old Town", town: "Shop Town" };

export interface Building { x: number; base: number; wide: number; high: number; city: boolean }
export interface Spot {
  x: number;
  y: number;
  /** Behind a house: the top of its tile, and the foot of the house that covers the rest. */
  roof?: { top: number; base: number };
}
export interface Hidden extends Spot { place: string; character: string }

const today = () => new Date().toLocaleDateString("en-CA");

export function createLetters(game: Game, save: Save, o: { building: (room: string) => Building | undefined; corners: { x: number; y: number }[]; solid: (x: number, y: number) => boolean; changed: () => void }) {
  const found = (): string[] => (Array.isArray(save.flags["letters.found"]) ? (save.flags["letters.found"] as string[]) : []);
  const days = () => (save.flags["letters.days"] ??= {}) as Record<string, string>;

  const open = (x: number, y: number) => [-4, 0, 4].every((dx) => !o.solid(x + dx, y));
  /** Behind a house, somewhere Tama can stand under the tile. */
  function behind({ x, base, wide, high, city }: Building): Spot | undefined {
    const top = base - high + (city ? -3 : 1);
    for (const dx of [20 - wide / 2, 0, wide / 2 - 30]) for (let y = base - 34; y > top; y -= 6) {
      if (open(x + dx, y)) return { x: Math.round(x + dx), y, roof: { top, base } };
    }
  }
  /** Each row has two places to look out from, and its letters take turns: behind its house, and a corner somewhere else. */
  const spots = new Map<string, Spot[]>();
  function spotsOf(place: string, i: number): Spot[] {
    let s = spots.get(place);
    if (!s) {
      const house = o.building(houseOf(place));
      const roof = house && behind(house);
      s = [roof, o.corners[i]].filter((spot): spot is Spot => !!spot);
      spots.set(place, s);
    }
    return s;
  }

  /** Every letter that is out today: one for each row, until it is written. */
  function out(): Hidden[] {
    const have = found(), day = today(), last = days();
    return HIDING_PLACES.flatMap((place, i) => {
      if (last[place.id] === day) return [];
      const at = place.letters.findIndex((letter) => !have.includes(letter));
      if (at < 0) return [];
      const s = spotsOf(place.id, i);
      return s.length ? [{ ...s[at % s.length], place: place.id, character: place.letters[at] }] : [];
    });
  }
  let shown: Hidden[] | null = null, shownOn = "";
  const list = () => (shown && shownOn === today() ? shown : ((shownOn = today()), (shown = out())));

  function keep(letter: Hidden) {
    const { letters } = HIDING_PLACES.find((p) => p.id === letter.place)!;
    if (!found().includes(letter.character)) {
      save.flags["letters.found"] = [...found(), letter.character];
      days()[letter.place] = today();
      const row = letters.every((l) => found().includes(l));
      game.earn(FOUND_PAY + (row ? FOUND_ROW_PAY : 0));
      game.chime("good");
      game.toast(row ? `+¥${FOUND_PAY + FOUND_ROW_PAY}. That was the last of ${letters.join("")}!` : `+¥${FOUND_PAY}. ${found().length} of ${LETTERS} found. The next one comes out tomorrow.`);
    }
    shown = null;
    o.changed();
  }

  return {
    found,
    list,
    /** Close enough to take it: under a roof letter anywhere behind its house, or right beside a loose one. */
    near: (me: { x: number; y: number }) => list().find((l) => (l.roof ? Math.abs(l.x - me.x) < 12 && me.y > l.roof.top - 4 && me.y < l.roof.base - 24 : Math.hypot(l.x - me.x, l.y - me.y) < 16)),
    under: (x: number, y: number) => list().find((l) => Math.abs(l.x - x) < 9 && (l.roof ? y > l.roof.top - 3 && y < l.roof.top + 12 : y > l.y - 22 && y < l.y + 3)),
    write(letter: Hidden) {
      openPad(letter.character, { title: "Trace it to keep it", speak: game.speak, onDone: () => keep(letter) });
    },
    /** Every letter, row by row, with a gap for each still out there. */
    album() {
      const have = found();
      const rows: Row[] = HIDING_PLACES.map((place, i) => ({
        label: place.letters.map((l) => (have.includes(l) ? l : "・")).join(" "),
        sub: HIDING_PLACES[i - 1]?.area === place.area ? "" : AREA_NAMES[place.area],
        end: `${place.letters.filter((l) => have.includes(l)).length}/${place.letters.length}`,
        pick: () => { const got = place.letters.filter((l) => have.includes(l)); if (got.length) game.speak(got.join("、")); },
      }));
      game.menu(`Hidden letters: ${have.length} of ${LETTERS}`, rows, `Look behind roofs and in quiet corners. Each one you write brings ¥${FOUND_PAY}, and a full row ¥${FOUND_ROW_PAY} more. New ones come out every day.`, "album");
    },
  };
}
export type Letters = ReturnType<typeof createLetters>;
