import type { WalkHouse } from "@/components/street/walk/houses";
import { thingArt } from "@/lib/street/room-art";
import { BOARD_TOP, BOARD_X, BOOK_X, DOOR_X, FLOOR, ROOM_THINGS, thingFoot, THINGS_X } from "@/lib/street/rooms";
import { GATE_X, HOUSES, STALL_X, STREET } from "@/lib/street/street-map";
import { groundAt } from "@/lib/street/walk";

/** Something Tama can stand by. It has one thing to do: go somewhere, say a word or open a page. */
export interface Spot {
  id: string;
  x: number;
  reach: number;
  /** Its top edge: the note sits above it. */
  top: number;
  foot: number;
  japanese?: string;
  romaji?: string;
  text: string;
  detail?: string;
  /** What the button says. */
  action: string;
  /** A house to go into, or null for back outside. */
  go?: string | null;
  say?: string;
  href?: string;
}

export function streetSpots(houses: WalkHouse[]): Spot[] {
  const gateFoot = groundAt(STREET, GATE_X);
  const stallFoot = groundAt(STREET, STALL_X);
  return [
    { id: "gate", x: GATE_X, reach: 15, top: gateFoot - 29, foot: gateFoot, text: "The path", detail: "All 24 stages, in order.", action: "Open the path", href: "/path" },
    ...houses.map((house): Spot => {
      const { x, y } = HOUSES.find((h) => h.id === house.id)!;
      return { id: house.id, x, reach: 13, top: y - 27, foot: y, japanese: house.sign, romaji: house.romaji === house.meaning ? undefined : house.romaji, text: house.meaning, detail: house.status, action: "Go in", go: house.id };
    }),
    { id: "stall", x: STALL_X, reach: 16, top: stallFoot - 30, foot: stallFoot, text: "The games stall", detail: "Play with what you know.", action: "Play a game", href: "/practice" },
  ];
}

export function roomSpots(house: WalkHouse): Spot[] {
  const missing = house.letters.filter((l) => !l.written).map((l) => l.character);
  return [
    { id: "door", x: DOOR_X, reach: 12, top: FLOOR - 26, foot: FLOOR, text: "The door", action: "Go outside", go: null },
    {
      id: "board", x: BOARD_X, reach: 17, top: BOARD_TOP, foot: FLOOR,
      text: missing.length === 0 ? "You can write this row" : `${house.letters.length - missing.length} of ${house.letters.length} letters written`,
      detail: missing.length === 0 ? "Practise it again any time." : "Write the pale ones from memory.",
      action: missing.length === 0 ? "Practise" : `Write ${missing[0]}`,
      href: house.lessonHref,
    },
    ...ROOM_THINGS[house.id].map((thing, i): Spot => {
      const height = thingArt(thing.art, true).height;
      const at = { id: thing.word, x: THINGS_X[i], reach: 12, top: thingFoot(thing) - height, foot: FLOOR };
      if (house.known.includes(thing.word)) return { ...at, japanese: thing.word, romaji: thing.romaji, text: thing.meaning, action: "Listen", say: thing.word };
      return { ...at, text: "What could this be?", detail: `Learn to write ${[...new Set(thing.word)].join("")} and it gets its colours.`, action: "Learn the letters", href: house.lessonHref };
    }),
    ...(house.storyHref ? [{ id: "story", x: BOOK_X, reach: 11, top: FLOOR - 20, foot: FLOOR, text: "A story", detail: `From ${house.place}.`, action: "Read it", href: house.storyHref }] : []),
  ];
}
