import type { Spot } from "@/components/street/walk/spots";
import { BASE, TAMA_X } from "@/lib/street/street-map";
import { BOARD_TOP, DOOR_X, FLOOR } from "@/lib/street/rooms";
import { footOf, FURNITURE_X, furnitureOf, placed, reachPoints, stored, TAMA_WIDTH, type FurnitureId, type Home } from "@/lib/street/tama-house";
import { furnitureArt, tamaHouse } from "@/lib/street/tama-house-art";

/** What there is to do at and in Tama's own house. */

export const TAMA_HOME = "/street?home=tama";

export const tamaDoor = (): Spot => (
  { id: "tama", x: TAMA_X, reach: 13, top: BASE - tamaHouse().height, foot: BASE, japanese: "たまの いえ", romaji: "tama no ie", text: "Tama's house", detail: "Fill it with words you can write.", action: "Go in", go: TAMA_HOME }
);

/** `holding` is what Tama is carrying. `full` when there is no place left for it. */
export function tamaSpots(home: Home, holding: FurnitureId | null, full: boolean): Spot[] {
  const door: Spot = { id: "door", x: DOOR_X, reach: 12, top: FLOOR - 26, foot: FLOOR, text: "The door", action: "Go outside", go: "/street" };
  const box: Spot = { id: "furniture", x: FURNITURE_X, reach: 12, top: BOARD_TOP, foot: FLOOR, text: "", action: "" };
  if (holding) {
    const { meaning } = furnitureOf(holding);
    return [
      door,
      { ...box, text: "The box", detail: `Keep the ${meaning} for later.`, action: "Put it away", deed: { kind: "store" } },
      { id: "put", x: TAMA_WIDTH / 2, reach: TAMA_WIDTH, top: FLOOR, foot: FLOOR, follow: true, text: `Tama has the ${meaning}`, ...(full
        ? { detail: "There is no room for it. Put it back in the box.", action: "Put it away", deed: { kind: "store" } }
        : { action: "Put it here", deed: { kind: "place", id: holding } }) },
    ];
  }
  const waiting = stored(home).length;
  return [
    door,
    { ...box, text: "Furniture", detail: waiting ? `${waiting} in the box, ready to use.` : placed(home).length ? "Spell a word to get more." : "Spell a word and it is yours.", action: "Open", deed: { kind: "furniture" } },
    ...reachPoints(home).map(({ id, x }): Spot => {
      const { word, romaji, meaning } = furnitureOf(id);
      const { width, height } = furnitureArt(id);
      const foot = footOf(home, id);
      return { id, x, reach: Math.max(7, width / 2), top: foot - height, foot, japanese: word, romaji, text: meaning, action: "Listen", say: word, move: id };
    }),
  ];
}
