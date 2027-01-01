import { CATS, type CatId } from "@/lib/street/cats";
import { whichOne } from "@/lib/kana-twins";
import type { WalkHouse } from "@/components/street/walk/houses";
import { tamaDoor } from "@/components/street/walk/tama-spots";
import type { Job, Jobs } from "@/components/street/walk/jobs";
import { nameOf } from "@/components/street/walk/names";
import { sizeOf } from "@/components/street/walk/People";
import { countFound, TILE_HEIGHT, type HiddenLetter } from "@/lib/street/hidden";
import { hostIdOf, hostOf } from "@/lib/street/neighbours";
import { askable, askFor, findThing, lettersBefore, nextWant, PEOPLE, type PersonId } from "@/lib/street/people";
import { PERSON_HEIGHT, type LookId } from "@/lib/street/people-art";
import { thingArt } from "@/lib/street/room-art";
import { BOARD_TOP, BOARD_X, BOOK_X, DOOR_X, FLOOR, HOST_X, lettersIn, readingOf, ROOM_THINGS, thingFoot, THINGS_X } from "@/lib/street/rooms";
import { dayOf, didToday, gaveToday, isAngry, isFriend, levelOf, priceFor, PRICE_PAY, type Gain, type Level, type TownSave } from "@/lib/street/save";
import { GIFTS, GOODS, type GoodId } from "@/lib/street/goods";
import { addressOf } from "@/lib/street/line";
import type { YearEvent } from "@/lib/street/events";
import { eventStandX } from "@/lib/street/event-places";
import type { AreaId, StreetId } from "@/lib/street/shops";
import { GATE_X, MAPS, STALL_X, STREET } from "@/lib/street/street-map";
import { isTown, TOWNS, type Place, type TownId } from "@/lib/street/town";
import type { FurnitureId } from "@/lib/street/tama-house";
import { building, fixtureArt, goodArt, sightArt } from "@/lib/street/town-art";
import { helloOf, TOWNSFOLK, type TownspersonId } from "@/lib/street/townsfolk";
import { kanaToRomaji } from "@/lib/japanese-utils";
import { yen } from "@/lib/practice/till";
import { groundAt } from "@/lib/street/walk";

/** Something or someone Tama can stand by, with one thing to do. */
export interface Spot {
  id: string;
  x: number;
  reach: number;
  /** Tama has to stand at this height to reach it, such as on a roof. */
  stand?: number;
  /** Its top edge: the note sits above it. */
  top: number;
  foot: number;
  /** The top of their head, when this is someone who talks. */
  head?: number;
  japanese?: string;
  /** The same in kana, when there is kanji in it. */
  kana?: string;
  romaji?: string;
  text: string;
  detail?: string;
  /** What the button says. */
  action: string;
  /** The address of the place this leads to. */
  go?: string;
  say?: string;
  /** Who says it. Left out, it is the voice the learner picked. */
  speaker?: LookId;
  href?: string;
  /** Anything else the button does. */
  deed?: Deed;
  /** How well Tama knows whoever this is. */
  level?: Level;
  /** They like to chat, besides whatever the button does. */
  talk?: LookId;
  /** There is a gift in the bag for them. */
  more?: LookId;
  /** Furniture that Tama can pick up. */
  move?: FurnitureId;
  /** It is wherever Tama is, such as "Put it here". */
  follow?: boolean;
}

export type Deed =
  | { kind: "ask"; who: PersonId; word: string }
  | { kind: "give"; who: PersonId }
  | { kind: "take"; word: string }
  | { kind: "putBack" }
  | { kind: "thanked" }
  | { kind: "game" }
  | { kind: "furniture" }
  | { kind: "place"; id: FurnitureId }
  | { kind: "store" }
  | { kind: "talk"; who: LookId }
  | { kind: "quest" }
  | { kind: "buy"; good: GoodId }
  | { kind: "train" }
  | { kind: "event" }
  | { kind: "fish" }
  | { kind: "letter"; letter: HiddenLetter }
  | { kind: "cat"; id: CatId };

/** What someone says once Tama has brought them something. */
export interface Answered { who: PersonId; asked: string; given: string; gain: Gain | null }

/** The friendship of whoever stands here, and whether they can get a gift today. */
export const about = (save: TownSave, who: LookId): Pick<Spot, "level" | "more"> => ({
  level: levelOf(save, who),
  more: GIFTS.some((id) => save.bag[id]) && !gaveToday(save, who, dayOf()) ? who : undefined,
});

const station = (x: number, foot: number): Spot => ({
  id: "station", x, reach: 17, top: foot - building("station").picture.height, foot, japanese: "えき", romaji: "eki", text: "station", detail: "The train stops at five places.", action: "Take the train", deed: { kind: "train" },
});

const BOARDS = {
  katakana: { text: "The katakana board", detail: "Every katakana letter in one table.", action: "Read it", href: "/kana/katakana" },
  kanji: { text: "The kanji board", detail: "Every N5 kanji in one list.", action: "Read it", href: "/n5/kanji" },
};

/** What stands on a street: its houses, its station and what is at its ends. */
export function streetSpots(street: StreetId, houses: WalkHouse[]): Spot[] {
  const { houses: places, ground, stationX, boardX } = MAPS[street];
  const gateFoot = groundAt(STREET, GATE_X);
  const stallFoot = groundAt(STREET, STALL_X);
  const doors = houses.map((house): Spot => {
    const { x, y } = places.find((h) => h.id === house.id)!;
    return { id: house.id, x, reach: 13, top: y - 27, foot: y, japanese: house.sign, kana: house.reading, romaji: house.romaji === house.meaning ? undefined : house.romaji, text: house.meaning, detail: house.status, action: "Go in", go: `/street?house=${house.id}` };
  });
  const train = station(stationX, groundAt(ground, stationX));
  if (street !== "street") {
    const foot = groundAt(ground, boardX!);
    return [train, { id: "board", x: boardX!, reach: 15, top: foot - 27, foot, ...BOARDS[street] }, ...doors];
  }
  return [
    { id: "gate", x: GATE_X, reach: 15, top: gateFoot - 29, foot: gateFoot, text: "The path", detail: "Every stage, in order.", action: "Open the path", href: "/path" },
    tamaDoor(),
    ...doors,
    { id: "stall", x: STALL_X, reach: 16, top: stallFoot - 30, foot: stallFoot, text: "The games stall", detail: "Play with what you know.", action: "Play a game", href: "/practice" },
    train,
  ];
}

/** Everyone on one street. With a job on, only the person it is for has something to say about it. */
export function peopleSpots(street: StreetId, houses: WalkHouse[], { done, now }: Jobs, answered: Answered | null, save: TownSave): Spot[] {
  const words = askable(houses);
  return PEOPLE.filter((person) => person.street === street).map((person): Spot => {
    const { id, name, x } = person;
    const foot = groundAt(MAPS[street].ground, x);
    const at = { id, speaker: id, x, reach: 8, top: foot - PERSON_HEIGHT - 11, foot, head: foot - PERSON_HEIGHT, ...about(save, id) };
    // Hands are full with a job on.
    if (now) at.more = undefined;
    const friend = isFriend(save, id);
    if (answered?.who === id) {
      const given = findThing(answered.given)!.thing;
      if (answered.given === answered.asked) return { ...at, japanese: "ありがとう！", romaji: "arigatou", text: "thank you!", detail: `${given.word} is ${given.meaning}. ${answered.gain ? `You earned ${yen(answered.gain.yen)}.` : ""}`, action: "Bye", deed: { kind: "thanked" } };
      return { ...at, japanese: `${answered.asked}？`, text: "Not this one.", detail: `You brought ${given.word}, ${given.meaning}.`, action: "Look again", deed: { kind: "thanked" } };
    }
    if (now?.who === id) {
      // What was asked for stands in the corner, so it is not said twice.
      if (now.carrying) return { ...at, text: capital(name), action: "Give it", deed: { kind: "give", who: id } };
      return { ...at, text: capital(name), detail: "Is waiting for you.", action: "Listen", say: askFor(findThing(now.word)!.thing, friend).spoken };
    }
    const greeting = helloOf(levelOf(save, id));
    const hello = { ...at, japanese: greeting.japanese, romaji: greeting.romaji, text: `says ${name}`, action: "Talk", deed: { kind: "talk", who: id } as const };
    if (now) return { ...hello, detail: "You have a job to finish first." };
    const word = nextWant(person, words, done);
    if (!word) return { ...hello, detail: `Write ${lettersBefore(person)} from memory, then come back for a job.` };
    const { japanese, kana, romaji } = askFor(findThing(word)!.thing, friend);
    return { ...at, talk: id, japanese, kana, romaji, text: `says ${name}`, detail: `Can you find it in ${findThing(word)!.place}?`, action: "Yes", say: askFor(findThing(word)!.thing, friend).spoken, deed: { kind: "ask", who: id, word } };
  });
}

/** Letters that hide here today. One the learner can write already is only named by its sound. */
export function letterSpots(hidden: HiddenLetter[], known: string[], save: TownSave): Spot[] {
  return hidden.map((letter): Spot => {
    const { place, character, x, y, stand } = letter;
    const romaji = kanaToRomaji(character);
    const { found, all } = countFound(save);
    const at = { id: `letter-${place}`, x, reach: 8, stand, top: y, foot: y + TILE_HEIGHT, deed: { kind: "letter", letter } as const, detail: `${found} of ${all} found so far.` };
    if (known.includes(character)) return { ...at, text: `This one says ${romaji}. Can you still write it?`, action: `Write ${romaji}${whichOne(character)}` };
    return { ...at, japanese: character, romaji, text: "a hidden letter!", action: "Write it" };
  });
}

/** The other cats out here. The one the learner walks as is not waiting anywhere. */
export function catSpots(area: AreaId, save: TownSave): Spot[] {
  const ground = isTown(area) ? TOWNS[area].ground : MAPS[area].ground;
  return CATS.filter((cat) => cat.area === area && cat.id !== save.as).map((cat): Spot => {
    const { id, name, japanese, x } = cat;
    const foot = groundAt(ground, x);
    const met = save.cats.includes(id);
    return {
      id: `cat-${id}`, x, reach: 7, top: foot - 15, foot,
      japanese: met ? japanese : "にゃあ", romaji: met ? name : "nyaa",
      text: met ? "the cat" : "says a cat", detail: met ? undefined : "Someone you have not met.",
      action: met ? "Visit" : "Say hello", deed: { kind: "cat", id },
    };
  });
}

/** Whoever stands out on the street for what is on. */
export function eventSpots(event: YearEvent | null, area: AreaId, save: TownSave): Spot[] {
  const x = event && eventStandX(area);
  if (!event || !x) return [];
  const foot = groundAt(isTown(area) ? TOWNS[area].ground : MAPS[area].ground, x);
  const height = PERSON_HEIGHT * sizeOf(event.host);
  return [{
    id: "event", x, reach: 8, top: foot - height - 11, foot, head: foot - height,
    japanese: event.sign, romaji: event.romaji, text: `${event.meaning}, with ${nameOf(event.host)}`,
    detail: didToday(save, `event ${event.host}`, dayOf()) ? "You have joined in today." : undefined,
    action: "Join in", deed: { kind: "event" },
  }];
}

/** Whoever Tama can talk with in the town. */
function townsperson(id: TownspersonId, x: number, foot: number, reach: number, save: TownSave): Spot {
  const hello = helloOf(isAngry(save, id) ? 0 : levelOf(save, id), TOWNSFOLK[id]);
  return {
    id, x, reach, top: foot - PERSON_HEIGHT * sizeOf(id) - 11, foot, head: foot - PERSON_HEIGHT * sizeOf(id), ...about(save, id),
    japanese: hello.japanese, romaji: hello.romaji, text: `says ${nameOf(id)}`,
    detail: isAngry(save, id) ? "Still angry with you." : didToday(save, `talk ${id}`, dayOf()) ? "You have talked today." : undefined,
    action: "Talk", deed: { kind: "talk", who: id },
  };
}

export function townSpots(town: TownId, save: TownSave): Spot[] {
  const { ground, stationX, places, outside, sights } = TOWNS[town];
  return [
    station(stationX, groundAt(ground, stationX)),
    ...places.map(({ id, x, sign, romaji, meaning, detail }): Spot => {
      const foot = groundAt(ground, x);
      const { width, height } = building(id).picture;
      return { id, x, reach: Math.min(width / 2, 19), top: foot - height, foot, japanese: sign, romaji, text: meaning, detail, action: "Go in", go: `/street?place=${id}` };
    }),
    ...sights.map(({ art, x, word, romaji, meaning, note }): Spot => {
      const foot = groundAt(ground, x);
      const { width, height } = sightArt(art);
      const at = { id: art, x, reach: Math.min(width / 2, 14), top: foot - height, foot, japanese: word, romaji, text: meaning };
      if (art === "boat") return { ...at, detail: "Fish from it with Genzou.", action: "Go fishing", deed: { kind: "fish" } };
      return { ...at, detail: note, action: "Listen", say: word };
    }),
    ...outside.map(({ id, x }) => townsperson(id, x, groundAt(ground, x), 8, save)),
  ];
}

export function placeSpots(place: Place, save: TownSave): Spot[] {
  return [
    { id: "door", x: DOOR_X, reach: 12, top: FLOOR - 26, foot: FLOOR, text: "The door", action: "Go outside", go: addressOf(place.area) },
    { id: "sign", x: BOARD_X, reach: 14, top: BOARD_TOP, foot: FLOOR, japanese: place.sign, romaji: place.romaji, text: place.meaning, action: "Listen", say: place.sign },
    ...(place.goods ?? []).map((id, i): Spot => {
      const { word, romaji, meaning, use } = GOODS[id];
      const price = priceFor(save, id, place.host);
      const at = { id, x: THINGS_X[i], reach: 12, top: FLOOR - 11 - goodArt(id).height, foot: FLOOR, japanese: word, romaji, text: meaning };
      if (use === "wear" && save.bag[id]) return { ...at, detail: "You have this. It is in your bag.", action: "Listen", say: word };
      if (save.money < price) return { ...at, detail: `It costs ${yen(price)}. You need ${yen(price - save.money)} more.`, action: "Listen", say: word };
      return { ...at, detail: yen(price), action: use === "meal" ? "Eat it" : "Buy it", deed: { kind: "buy", good: id } };
    }),
    ...(place.fixtures ?? []).map(({ art, word, romaji, meaning, on, note }, i): Spot => (
      { id: art, x: THINGS_X[i], reach: 12, top: thingFoot({ on }) - fixtureArt(art).height, foot: FLOOR, japanese: word, romaji, text: meaning, detail: note, action: "Listen", say: word }
    )),
    ...(place.visitor ? [townsperson(place.visitor, BOOK_X, FLOOR, 11, save)] : []),
    townsperson(place.host, HOST_X, FLOOR, 17, save),
  ];
}

export function roomSpots(house: WalkHouse, job: Job | null, save: TownSave): Spot[] {
  const hostId = `host-${hostIdOf(house.id)}` as const;
  const host = hostOf(house.id);
  const missing = house.letters.filter((l) => !l.written).map((l) => l.character);
  return [
    { id: "door", x: DOOR_X, reach: 12, top: FLOOR - 26, foot: FLOOR, text: "The door", action: "Go outside", go: addressOf(house.street) },
    {
      id: "board", x: BOARD_X, reach: 17, top: BOARD_TOP, foot: FLOOR,
      text: missing.length === 0 ? (house.street === "kanji" ? "You can write these kanji" : "You can write this row") : `${house.letters.length - missing.length} of ${house.letters.length} ${house.street === "kanji" ? "kanji" : "letters"} written`,
      detail: missing.length === 0 ? "Practise again any time." : "Write the pale ones from memory.",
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
        return house.known.includes(thing.word) ? take : { ...take, japanese: thing.word, kana: thing.reading, romaji: thing.romaji };
      }
      if (house.known.includes(thing.word)) return { ...at, japanese: thing.word, kana: thing.reading, romaji: thing.romaji, text: thing.meaning, action: "Listen", say: readingOf(thing) };
      return { ...at, text: "What could this be?", detail: `Learn to write ${lettersIn(thing.word).join("")} and it gets its colours.`, action: house.street === "kanji" ? "Learn the kanji" : "Learn the letters", href: house.lessonHref };
    }),
    ...(house.storyHref ? [{ id: "story", x: BOOK_X, reach: 11, top: FLOOR - 20, foot: FLOOR, text: "A story", detail: `From ${house.place}.`, action: "Read it", href: house.storyHref }] : []),
    host.game === "read"
      ? { id: "host", x: HOST_X, reach: 17, top: FLOOR - 24, foot: FLOOR, head: FLOOR - 24, text: capital(host.name), detail: "Asks how these kanji are read.", action: "Answer", deed: { kind: "game" }, talk: hostId, ...about(save, hostId) }
    : host.game === "till"
      ? { id: "host", x: HOST_X, reach: 17, top: FLOOR - 24, foot: FLOOR, head: FLOOR - 24, japanese: "いらっしゃいませ！", romaji: "irasshaimase", text: "welcome!", detail: `Do some shopping for ${host.name}. ${yen(PRICE_PAY)} for each right price.`, action: "Help", deed: { kind: "game" }, talk: hostId, ...about(save, hostId) }
      : { id: "host", x: HOST_X, reach: 17, top: FLOOR - 24, foot: FLOOR, head: FLOOR - 24, text: capital(host.name), detail: "Wants to talk with you.", action: "Talk", deed: { kind: "game" }, ...about(save, hostId) },
  ];
}

const capital = (text: string) => text[0].toUpperCase() + text.slice(1);
