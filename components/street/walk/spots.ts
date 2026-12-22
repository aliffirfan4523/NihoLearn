import type { WalkHouse } from "@/components/street/walk/houses";
import type { Job, Jobs } from "@/components/street/walk/jobs";
import { PERSON_SCALE } from "@/components/street/walk/People";
import { HOSTS } from "@/lib/street/neighbours";
import { askable, askFor, findThing, lettersBefore, nextWant, PEOPLE, type PersonId } from "@/lib/street/people";
import { PERSON_HEIGHT } from "@/lib/street/people-art";
import { thingArt } from "@/lib/street/room-art";
import { BOARD_TOP, BOARD_X, BOOK_X, DOOR_X, FLOOR, HOST_X, ROOM_THINGS, thingFoot, THINGS_X } from "@/lib/street/rooms";
import { GATE_X, HOUSES, STALL_X, STREET } from "@/lib/street/street-map";
import { groundAt } from "@/lib/street/walk";

/** Something or someone Tama can stand by, with one thing to do. */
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
  /** Anything else the button does. */
  deed?: Deed;
}

export type Deed =
  | { kind: "ask"; who: PersonId; word: string }
  | { kind: "give"; who: PersonId }
  | { kind: "take"; word: string }
  | { kind: "putBack" }
  | { kind: "thanked" }
  | { kind: "game" };

/** What someone says once Tama has brought them something. */
export interface Answered { who: PersonId; asked: string; given: string }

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

/** Everyone on the street. With a job on, only the person it is for has something to say about it. */
export function peopleSpots(houses: WalkHouse[], { done, now }: Jobs, answered: Answered | null): Spot[] {
  const words = askable(houses);
  return PEOPLE.map((person): Spot => {
    const { id, name, x } = person;
    const foot = groundAt(STREET, x);
    const at = { id, x, reach: 8, top: foot - PERSON_HEIGHT * PERSON_SCALE - 11, foot };
    if (answered?.who === id) {
      const given = findThing(answered.given)!.thing;
      if (answered.given === answered.asked) return { ...at, japanese: "ありがとう！", romaji: "arigatou", text: "thank you!", detail: `${given.word} is ${given.meaning}.`, action: "Bye", deed: { kind: "thanked" } };
      return { ...at, japanese: `${answered.asked}？`, text: "Not this one.", detail: `You brought ${given.word}, ${given.meaning}.`, action: "Look again", deed: { kind: "thanked" } };
    }
    if (now?.who === id) {
      // What was asked for stands in the corner, so it is not said twice.
      if (now.carrying) return { ...at, text: capital(name), action: "Give it", deed: { kind: "give", who: id } };
      return { ...at, text: capital(name), detail: "Is waiting for you.", action: "Listen", say: askFor(findThing(now.word)!.thing).spoken };
    }
    const hello = { ...at, japanese: "こんにちは。", romaji: "konnichiwa", text: `says ${name}`, action: "Say hello", say: "こんにちは。" };
    if (now) return { ...hello, detail: "You have a job to finish first." };
    const word = nextWant(person, words, done);
    if (!word) return { ...hello, detail: `Write ${lettersBefore(person)} from memory, then come back for a job.` };
    const { japanese, romaji } = askFor(findThing(word)!.thing);
    return { ...at, japanese, romaji, text: `says ${name}`, detail: `Can you find it in ${findThing(word)!.place}?`, action: "Yes", deed: { kind: "ask", who: id, word } };
  });
}

export function roomSpots(house: WalkHouse, job: Job | null): Spot[] {
  const host = HOSTS[house.id];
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
      if (job?.carrying === thing.word) return { ...at, text: "You have this one", action: "Put it back", deed: { kind: "putBack" } };
      if (job) {
        const take = { ...at, text: thing.meaning, action: "Take it", deed: { kind: "take", word: thing.word } as const };
        // A word the learner can write is asked for by its meaning. A new one is found by its letters.
        return house.known.includes(thing.word) ? take : { ...take, japanese: thing.word, romaji: thing.romaji };
      }
      if (house.known.includes(thing.word)) return { ...at, japanese: thing.word, romaji: thing.romaji, text: thing.meaning, action: "Listen", say: thing.word };
      return { ...at, text: "What could this be?", detail: `Learn to write ${[...new Set(thing.word)].join("")} and it gets its colours.`, action: "Learn the letters", href: house.lessonHref };
    }),
    ...(house.storyHref ? [{ id: "story", x: BOOK_X, reach: 11, top: FLOOR - 20, foot: FLOOR, text: "A story", detail: `From ${house.place}.`, action: "Read it", href: house.storyHref }] : []),
    host.game === "till"
      ? { id: "host", x: HOST_X, reach: 17, top: FLOOR - 24, foot: FLOOR, japanese: "いらっしゃいませ！", romaji: "irasshaimase", text: "welcome!", detail: "Buy three things.", action: "Buy", deed: { kind: "game" } }
      : { id: "host", x: HOST_X, reach: 17, top: FLOOR - 24, foot: FLOOR, text: capital(host.name), detail: "Wants to talk with you.", action: "Talk", deed: { kind: "game" } },
  ];
}

const capital = (text: string) => text[0].toUpperCase() + text.slice(1);
