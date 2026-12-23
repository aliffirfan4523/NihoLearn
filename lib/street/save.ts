import { CAT_IDS, isCat, type CatId } from "@/lib/street/cats";
import { GOODS, isGood, LIKES, type GoodId } from "@/lib/street/goods";
import type { LookId } from "@/lib/street/people-art";
import { cleanHome, type Home } from "@/lib/street/tama-house";

/** Money, friendship and shopping: plain rules without a browser or a database, so both can use them. */

export interface TownSave {
  /** Goes up with every change. Of two saves the one with the higher number is newer. */
  rev: number;
  money: number;
  /** How many letters pocket money has been paid for. */
  letters: number;
  friends: Partial<Record<LookId, number>>;
  bag: Partial<Record<GoodId, number>>;
  wearing: GoodId | null;
  /** Where the learner says they come from, as an id in COUNTRIES. */
  from: string | null;
  /** The day `did` is about: most rewards are paid once a day. */
  day: string;
  did: string[];
  /** The furniture in Tama's house. */
  home: Home;
  /** Hidden letters that have been found and written. */
  found: string[];
  /** Talks answered without a mistake, as "tanaka days-off". */
  heard: string[];
  /** The story quests: the one being followed, how far each has got, and those finished at least once. */
  story: { now: string | null; at: Record<string, number>; done: string[] };
  /** Stamps from the events of the year, as "new-year-2027". */
  stamps: string[];
  /** The other cats Tama has said hello to. */
  cats: CatId[];
  /** Which of them the learner walks as. Null is Tama. */
  as: CatId | null;
}

export const START: TownSave = { rev: 0, money: 300, letters: 0, friends: {}, bag: {}, wearing: null, from: null, day: "", did: [], home: {}, found: [], heard: [], story: { now: null, at: {}, done: [] }, stamps: [], cats: [], as: null };

export const LETTER_PAY = 50;
export const PRICE_PAY = 30;
export const JOB_PAY = 100;
export const FRIEND_JOB_PAY = 150;
export const BOSS_PAY = 500;
export const BOSS_FINE = 100;
export const FOUND_PAY = 20;
export const FOUND_ROW_PAY = 100;
export const CHAPTER_PAY = 100;
/** When a reply did not fit the first time. */
export const CHAPTER_MISSED_PAY = 50;
export const QUEST_PAY = 500;
export const FISH_PAY = 20;

const MOST_MONEY = 9_999_990;
const LEAST = -5;
const MOST = 99;

/** Points needed for each level above a stranger. */
export const LEVELS = [3, 7, 14] as const;
export type Level = 0 | 1 | 2 | 3;
export const LEVEL_NAMES: { japanese: string; romaji: string; english: string }[] = [
  { japanese: "はじめまして", romaji: "hajimemashite", english: "just met" },
  { japanese: "しりあい", romaji: "shiriai", english: "someone you know" },
  { japanese: "ともだち", romaji: "tomodachi", english: "friend" },
  { japanese: "なかよし", romaji: "nakayoshi", english: "good friend" },
];

export const pointsOf = (save: TownSave, who: LookId) => save.friends[who] ?? 0;
export const levelOf = (save: TownSave, who: LookId) => LEVELS.filter((points) => pointsOf(save, who) >= points).length as Level;
/** Friends drop the polite forms, take less and pay more. */
export const isFriend = (save: TownSave, who: LookId) => levelOf(save, who) >= 2;
export const isAngry = (save: TownSave, who: LookId) => pointsOf(save, who) < 0;

/** The learner's own calendar day. */
export const dayOf = (now = new Date()) => [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, "0")).join("-");

export const didToday = (save: TownSave, what: string, day: string) => save.day === day && save.did.includes(what);
const mark = (save: TownSave, what: string, day: string): TownSave => ({ ...save, day, did: [...(save.day === day ? save.did : []), what] });

const clamp = (n: number, from: number, to: number) => Math.min(to, Math.max(from, n));
const pay = (save: TownSave, yen: number): TownSave => ({ ...save, money: clamp(save.money + yen, 0, MOST_MONEY) });
const befriend = (save: TownSave, who: LookId, points: number): TownSave => ({ ...save, friends: { ...save.friends, [who]: clamp(pointsOf(save, who) + points, LEAST, MOST) } });

export interface Gain { yen: number; points: number; /** Rewarded earlier today, so nothing this time. */ already?: boolean; /** The level just reached. */ level?: Level }
export type Outcome = [TownSave, Gain];

function reward(save: TownSave, who: LookId, yen: number, points: number): Outcome {
  const next = befriend(pay(save, yen), who, points);
  const level = levelOf(next, who);
  return [next, { yen: next.money - save.money, points, level: level > levelOf(save, who) ? level : undefined }];
}

function daily(save: TownSave, what: string, day: string, who: LookId, yen: number, points: number): Outcome {
  if (didToday(save, what, day)) return [save, { yen: 0, points: 0, already: true }];
  // A round without one right answer can be tried again for its reward.
  if (yen <= 0 && points <= 0) return [save, { yen: 0, points: 0 }];
  return reward(mark(save, what, day), who, yen, points);
}

/** Something a townsperson asked for. */
export const finishJob = (save: TownSave, who: LookId): Outcome => reward(save, who, isFriend(save, who) ? FRIEND_JOB_PAY : JOB_PAY, 2);
/** Paying for a shopkeeper's three things. */
export const finishErrand = (save: TownSave, who: LookId, right: number, day: string): Outcome => daily(save, `errand ${who}`, day, who, right * PRICE_PAY, right > 0 ? 1 : 0);

/** A round of fishing from the old fisherman's boat: each game pays once a day. */
export const finishFishing = (save: TownSave, game: "hear" | "write", right: number, day: string): Outcome => daily(save, `fish ${game}`, day, "fisher", right * FISH_PAY, right > 0 ? 1 : 0);

/** What came of a talk: how many replies fitted, and which talk it was. */
export interface Talked { right: number; all: boolean; topic: string }
export const heardTalk = (save: TownSave, who: LookId, topic: string) => save.heard.includes(`${who} ${topic}`);
/** The first talk of the day makes friends fastest. After that, a talk that is new still counts a little. */
function talked(before: TownSave, who: LookId, { all, topic }: Talked, settle: (save: TownSave) => Outcome): Outcome {
  const isNew = all && !heardTalk(before, who, topic);
  const [next, gain] = settle(isNew ? { ...before, heard: [...before.heard, `${who} ${topic}`] } : before);
  return isNew && gain.already ? reward(next, who, 0, 1) : [next, gain];
}
export const finishTalk = (save: TownSave, who: LookId, talk: Talked, day: string): Outcome =>
  talked(save, who, talk, (now) => daily(now, `talk ${who}`, day, who, 0, talk.right));

export const gaveToday = (save: TownSave, who: LookId, day: string) => didToday(save, `gift ${who}`, day);
export function give(save: TownSave, who: LookId, gift: GoodId, day: string): Outcome {
  if (!save.bag[gift] || gaveToday(save, who, day)) return [save, { yen: 0, points: 0, already: true }];
  return reward(mark({ ...save, bag: { ...save.bag, [gift]: save.bag[gift]! - 1 } }, `gift ${who}`, day), who, 0, LIKES[who] === gift ? 4 : 2);
}

/** A friend's price is a fifth lower, in whole tens. */
export const priceFor = (save: TownSave, good: GoodId, seller: LookId) => (isFriend(save, seller) ? Math.floor((GOODS[good].price * 0.8) / 10) * 10 : GOODS[good].price);

export function buy(save: TownSave, good: GoodId, seller: LookId): Outcome {
  const price = priceFor(save, good, seller);
  const { use } = GOODS[good];
  if (save.money < price || (use === "wear" && save.bag[good])) return [save, { yen: 0, points: 0 }];
  const bought = pay(save, -price);
  // A meal pleases the cook. Clothes go on at once.
  if (use === "meal") {
    const [next, gain] = reward(bought, seller, 0, 1);
    return [next, { ...gain, yen: -price }];
  }
  return [{ ...bought, bag: { ...bought.bag, [good]: (bought.bag[good] ?? 0) + 1 }, wearing: use === "wear" ? good : bought.wearing }, { yen: -price, points: 0 }];
}

/** Pocket money for every letter newly written from memory. */
export const payLetters = (save: TownSave, written: number): TownSave => (written > save.letters ? pay({ ...save, letters: written }, (written - save.letters) * LETTER_PAY) : save);

/** Greeting the boss politely, or saying sorry. Friends of his get a little money. */
export function greetBoss(save: TownSave, who: LookId, talk: Talked, day: string): Outcome {
  if (isAngry(save, who) && talk.right > 0) return reward(save, who, 0, talk.right);
  return talked(save, who, talk, (now) => daily(now, `talk ${who}`, day, who, talk.all && isFriend(now, who) ? BOSS_PAY : 0, talk.right));
}
/** Winning wins his respect and his money. Losing costs a coffee and some of his good will. */
export function argueBoss(save: TownSave, who: LookId, won: boolean, day: string): Outcome {
  if (won) return daily(save, `argue ${who}`, day, who, BOSS_PAY, 3);
  return reward(save, who, -Math.min(BOSS_FINE, save.money), -2);
}

/** One letter for each hiding place a day. The last one of a row pays extra. */
export function keepLetter(save: TownSave, what: string, character: string, last: boolean, day: string): Outcome {
  if (save.found.includes(character) || didToday(save, what, day)) return [save, { yen: 0, points: 0, already: true }];
  const next = pay({ ...mark(save, what, day), found: [...save.found, character] }, FOUND_PAY + (last ? FOUND_ROW_PAY : 0));
  return [next, { yen: next.money - save.money, points: 0 }];
}

/** Starts a quest, or goes back to it. A finished one starts again from the beginning. */
export function followQuest(save: TownSave, id: string, chapters: number): TownSave {
  const at = (save.story.at[id] ?? 0) >= chapters ? 0 : (save.story.at[id] ?? 0);
  return { ...save, story: { ...save.story, now: id, at: { ...save.story.at, [id]: at } } };
}
export const dropQuest = (save: TownSave): TownSave => ({ ...save, story: { ...save.story, now: null } });

/** The next chapter of a quest is through. It pays the first time the quest is played, not when it is played again. */
export function finishChapter(save: TownSave, id: string, chapter: number, chapters: number, who: LookId, clean: boolean): Outcome {
  if (save.story.now !== id || (save.story.at[id] ?? 0) !== chapter) return [save, { yen: 0, points: 0 }];
  const last = chapter + 1 >= chapters;
  const first = !save.story.done.includes(id);
  const story = {
    now: last ? null : id,
    at: { ...save.story.at, [id]: chapter + 1 },
    done: last && first ? [...save.story.done, id] : save.story.done,
  };
  const next = { ...save, story };
  if (!first) return [next, { yen: 0, points: 0 }];
  return reward(next, who, (clean ? CHAPTER_PAY : CHAPTER_MISSED_PAY) + (last ? QUEST_PAY : 0), last ? 2 : 1);
}

/** Saying hello to a cat: from then on the learner can walk as it. */
export const meetCat = (save: TownSave, id: CatId): TownSave => (save.cats.includes(id) ? save : { ...save, cats: [...save.cats, id] });
/** Walk as a cat that has been met, or as Tama again. */
export const walkAs = (save: TownSave, id: CatId | null): TownSave => (save.as === id || (id && !save.cats.includes(id)) ? save : { ...save, as: id });

const questId = (id: unknown): id is string => typeof id === "string" && /^[a-z0-9-]{1,40}$/.test(id);
function cleanStory(value: unknown): TownSave["story"] {
  const story = (value && typeof value === "object" ? value : {}) as Partial<Record<keyof TownSave["story"], unknown>>;
  return {
    now: questId(story.now) ? story.now : null,
    at: Object.fromEntries(entries(story.at).filter(([id]) => questId(id)).slice(0, 100).map(([id, n]) => [id, whole(n, 0, 50, 0)])),
    done: Array.isArray(story.done) ? [...new Set(story.done.filter(questId))].slice(0, 100) : [],
  };
}

export const EVENT_PAY = 200;
export const STAMP_PAY = 500;
/** Joining in an event's talk, once a day. */
export const finishEventTalk = (save: TownSave, who: LookId, right: number, day: string): Outcome => daily(save, `event ${who}`, day, who, right === 0 ? 0 : EVENT_PAY, right > 0 ? 1 : 0);
/** Writing an event's word, once a year for each. */
export function keepStamp(save: TownSave, keepsake: string): Outcome {
  if (save.stamps.includes(keepsake)) return [save, { yen: 0, points: 0, already: true }];
  const next = pay({ ...save, stamps: [...save.stamps, keepsake] }, STAMP_PAY);
  return [next, { yen: next.money - save.money, points: 0 }];
}
export const drewToday = (save: TownSave, day: string) => didToday(save, "fortune", day);
/** One paper fortune a day. */
export function drawFortune(save: TownSave, yen: number, day: string): Outcome {
  if (drewToday(save, day)) return [save, { yen: 0, points: 0, already: true }];
  const next = pay(mark(save, "fortune", day), yen);
  return [next, { yen: next.money - save.money, points: 0 }];
}

const whole = (value: unknown, from: number, to: number, otherwise: number) => (Number.isInteger(value) ? clamp(value as number, from, to) : otherwise);
const entries = (value: unknown) => (value && typeof value === "object" && !Array.isArray(value) ? Object.entries(value) : []);

/** Whatever is stored may be old, damaged or made up, so only what makes sense is kept. */
export function cleanSave(value: unknown): TownSave | null {
  if (!value || typeof value !== "object") return null;
  const save = value as Partial<Record<keyof TownSave, unknown>>;
  const rev = whole(save.rev, 0, 2_000_000_000, -1);
  if (rev < 0) return null;
  const bag = Object.fromEntries(entries(save.bag).filter(([id]) => isGood(id)).map(([id, n]) => [id, whole(n, 0, 999, 0)])) as TownSave["bag"];
  const cats = CAT_IDS.filter((id) => Array.isArray(save.cats) && save.cats.includes(id));
  const wearing = typeof save.wearing === "string" && isGood(save.wearing) && GOODS[save.wearing].use === "wear" && bag[save.wearing] ? save.wearing : null;
  return {
    rev,
    money: whole(save.money, 0, MOST_MONEY, START.money),
    letters: whole(save.letters, 0, 1000, 0),
    friends: Object.fromEntries(entries(save.friends).filter(([id]) => Object.hasOwn(LIKES, id)).map(([id, n]) => [id, whole(n, LEAST, MOST, 0)])),
    bag,
    wearing,
    from: typeof save.from === "string" && /^[a-z]{1,20}$/.test(save.from) ? save.from : null,
    day: typeof save.day === "string" && /^\d{4}-\d\d-\d\d$/.test(save.day) ? save.day : "",
    did: Array.isArray(save.did) ? save.did.filter((what): what is string => typeof what === "string" && what.length < 40).slice(0, 200) : [],
    home: cleanHome(save.home),
    story: cleanStory(save.story),
    found: Array.isArray(save.found) ? [...new Set(save.found.filter((letter): letter is string => typeof letter === "string" && /^[\u3041-\u30ff\u4e00-\u9fff]$/.test(letter)))].slice(0, 1000) : [],
    heard: Array.isArray(save.heard) ? [...new Set(save.heard.filter((talk): talk is string => typeof talk === "string" && /^[A-Za-z-]{1,30} [a-z0-9-]{1,50}$/.test(talk)))].slice(0, 2000) : [],
    stamps: Array.isArray(save.stamps) ? [...new Set(save.stamps.filter((stamp): stamp is string => typeof stamp === "string" && /^[a-z-]{1,20}-\d{4}$/.test(stamp)))].slice(0, 500) : [],
    cats,
    as: isCat(save.as) && cats.includes(save.as) ? save.as : null,
  };
}
