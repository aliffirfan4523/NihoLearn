/**
 * The usual street and the town seen from above each keep their own save. Progress on the street is copied into the
 * town once, and the street's save is only ever read. The other way, the profile and a friend's visit see both.
 */
import { isCat } from "@/lib/street/cats";
import { QUESTS } from "@/lib/street/quests/quests";
import { START, type TownSave } from "@/lib/street/save";
import { FURNITURE_IDS, freePlace, TAMA_WIDTH, type Home } from "@/lib/street/tama-house";
import type { LookId } from "@/lib/street/people-art";
import type { Town25Save } from "@/lib/town25-save";

/** Set in the town's save once the street's progress is in it. */
export const CARRIED = "carried.street";

type Friends = TownSave["friends"];
interface Townsfolk { friends?: Friends; heard?: string[]; day?: string; did?: string[] }

const list = (value: unknown): string[] => (Array.isArray(value) ? value.filter((one): one is string => typeof one === "string") : []);
const map = <T>(value: unknown) => (value && typeof value === "object" && !Array.isArray(value) ? value : {}) as Record<string, T>;
const both = (a: unknown, b: string[]) => [...new Set([...list(a), ...b])];

/** Whoever stands higher with someone, wins. Someone only one side has met keeps that side's number, angry or not. */
function friendsOf(a: Friends, b: Friends): Friends {
  const out: Friends = { ...a };
  for (const [who, points] of Object.entries(b) as [LookId, number][]) out[who] = who in out ? Math.max(out[who]!, points) : points;
  return out;
}

/** Money and things are added to what the town holds. Everything found or done counts on whichever side it happened. */
export function carry(street: TownSave, town: Town25Save): Town25Save {
  if (town.flags[CARRIED]) return town;
  const flags: Record<string, unknown> = { ...town.flags, [CARRIED]: true };

  const bag = { ...town.bag };
  for (const [id, n] of Object.entries(street.bag)) if (n) bag[id] = (bag[id] ?? 0) + n;

  const folk = map<unknown>(flags["friends.save"]) as Townsfolk;
  const day = (folk.day ?? "") > street.day ? folk.day! : street.day;
  flags["friends.save"] = {
    friends: friendsOf(folk.friends ?? {}, street.friends),
    heard: both(folk.heard, street.heard),
    day,
    // What was already paid today stays paid.
    did: [...new Set([...(folk.day === day ? list(folk.did) : []), ...(street.day === day ? street.did : [])])],
  };

  // Furniture owned on the street waits in the box of the town's house, which has another shape.
  const home = { ...map<unknown>(flags["home.items"]) };
  for (const id of FURNITURE_IDS) if (id in street.home && !(id in home)) home[id] = null;
  flags["home.items"] = home;

  flags["letters.found"] = both(flags["letters.found"], street.found);
  flags["events.stamps"] = both(flags["events.stamps"], street.stamps);
  flags["cats.met"] = both(flags["cats.met"], street.cats);
  if (!isCat(flags["cats.as"]) && street.as) flags["cats.as"] = street.as;
  if (!flags.shops_wearing && street.wearing) flags.shops_wearing = street.wearing;

  // A chapter of a street quest is a step of the same side quest in the town.
  const at = { ...map<number>(flags.story_at) };
  for (const quest of QUESTS) {
    const reached = street.story.done.includes(quest.id) ? quest.chapters.length : (street.story.at[quest.id] ?? 0);
    if (reached > (at[`side-${quest.id}`] ?? 0)) at[`side-${quest.id}`] = reached;
  }
  flags.story_at = at;

  return { yen: town.yen + street.money, bag, flags };
}

/**
 * How the learner stands, for the profile and for friends: the better of the two for people and for Tama's house.
 * Money is what they have where they played last.
 */
export function standing(street: TownSave | null, town: Town25Save | null, townIsLater: boolean): TownSave | null {
  if (!town) return street;
  const base = street ?? START;
  const folk = map<unknown>(town.flags["friends.save"]) as Townsfolk;
  const friends = friendsOf(base.friends, folk.friends ?? {});
  const home: Home = { ...base.home };
  const placedInTown = map<unknown>(town.flags["home.items"]);
  for (const id of FURNITURE_IDS) {
    if (!(id in placedInTown) || typeof home[id] === "number") continue;
    home[id] = placedInTown[id] ? freePlace(home, id, TAMA_WIDTH / 2) : null;
  }
  return { ...base, friends, home, money: townIsLater || !street ? town.yen : street.money };
}
