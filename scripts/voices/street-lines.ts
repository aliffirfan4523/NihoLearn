import { sayPrice } from "@/lib/practice/till";
import { eventLines, EVENTS } from "@/lib/street/events";
import type { GoodId } from "@/lib/street/goods";
import { OUTDOORS } from "@/lib/street/outdoors";
import { SKY_LINES } from "@/lib/street/talks/weather";
import { HOSTS } from "@/lib/street/neighbours";
import { askFor, findThing, PEOPLE } from "@/lib/street/people";
import type { LookId } from "@/lib/street/people-art";
import { questLinesOf } from "@/lib/street/quests/quests";
import type { HostShopId } from "@/lib/street/pixels";
import { priceFor, START } from "@/lib/street/save";
import { talksOf } from "@/lib/street/talks/read";
import { PLACES } from "@/lib/street/town";
import { APOLOGY, ARGUMENTS, BOSS_BEATEN, BOSS_WINS, askTopic, helloOf, thanksFor, TOWNSFOLK, WHERE_FROM, type TownspersonId } from "@/lib/street/townsfolk";

const LEVELS = [0, 1, 2, 3] as const;
/** Every price in the houses on the street, and in the small shop of the till game. */
export const TENS = Array.from({ length: 95 }, (_, i) => (i + 5) * 10);

/** Everything someone on the street or in the town can say, in the kana the app asks for. */
export function linesOf(who: LookId): string[] {
  const out: string[] = [];
  const town = who in TOWNSFOLK ? TOWNSFOLK[who as TownspersonId] : null;
  const host = who.startsWith("host-") ? HOSTS[who.slice(5) as HostShopId] : null;
  const person = PEOPLE.find(({ id }) => id === who);

  // Thanks for a gift, and at the end of a talk or a job.
  for (const friend of [true, false]) for (const loved of [true, false]) out.push(thanksFor(friend, { loved, rough: who === "kuroda" || who === "tetsu" }).japanese);
  out.push(thanksFor(true).japanese);

  const talks = town ?? (host?.game === "chat" ? host : null);
  if (talks) for (const { text } of [...talks.polite, ...talks.casual]) out.push(text.spoken ?? text.japanese);
  for (const { lines } of talksOf(who)) for (const line of lines) out.push(line.text.japanese, ...("answers" in line ? line.answers.map(({ then }) => then.japanese) : []));
  out.push(...questLinesOf(who));
  const manner = { rough: town?.rough, formal: town?.formal };
  out.push(askTopic(false, manner).japanese, askTopic(true, manner).japanese);
  if (host?.game === "read") out.push("なんてよむ？", "これはなんとよみますか。");
  if (host?.game === "till") out.push(...TENS.map(sayPrice));
  if (person) {
    for (const word of person.wants) for (const friend of [true, false]) out.push(askFor(findThing(word)!.thing, friend).spoken);
    for (const level of LEVELS) out.push(helloOf(level).japanese);
  }
  if (OUTDOORS.has(who)) out.push(...SKY_LINES);
  if (who === "stationWorker") out.push(WHERE_FROM.japanese);
  if (who === "kuroda") {
    for (const level of LEVELS) out.push(helloOf(level, { rough: true }).japanese);
    out.push(...[APOLOGY, ...ARGUMENTS].map(({ text }) => text.japanese), BOSS_BEATEN.japanese, BOSS_WINS.japanese);
  }
  for (const event of EVENTS) if (event.host === who) out.push(...eventLines(event));
  const shop = PLACES.find((place) => place.host === who);
  for (const good of (shop?.goods ?? []) as GoodId[]) {
    const friendly = { ...START, friends: { [who]: 99 } };
    for (const save of [START, friendly]) out.push(`${sayPrice(priceFor(save, good, who))}です。`);
    out.push("ありがとう ございます。");
  }
  return out;
}
