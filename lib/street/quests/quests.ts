import type { Said, TalkLine } from "@/lib/street/neighbours";
import { readTalks, said } from "@/lib/street/talks/read";
import { TOWNS, type TownId } from "@/lib/street/town";
import type { TownspersonId } from "@/lib/street/townsfolk";
import { shuffle } from "@/lib/practice/steps";
import { QUESTS_TEXT } from "./text";

/**
 * Stories told in chapters around the town and the seaside. Each chapter is a short talk with one person, who then
 * says in Japanese where to go next. Kept as plain text in text.ts:
 *
 *   # lost-cat | N5 | まいごの_ねこ | The lost cat | Mei's cat did not come home.
 *   > こうえん_で ... = ...            the news that starts it, told by the station worker
 *   @ mei                              a chapter, and who it is with
 *   ねこ_が いない。 = My cat is gone.  lines and replies, written as in ../talks/read.ts
 *   ? なまえ_は？ = Its name? > ミケ    a word to spell from what was said (not every chapter has one)
 *   > としょかん_で ... = ...           where to go next; after the last chapter, goodbye
 */

export interface Chapter { who: TownspersonId; lines: TalkLine[]; spell?: { ask: Said; answer: string }; next: Said }
export interface Quest { id: string; level: "N5" | "N4"; sign: string; title: string; about: string; start: Said; chapters: Chapter[] }

/** Who brings the news that starts a quest. */
export const HERALD: TownspersonId = "stationWorker";

export function readQuests(source: string): Quest[] {
  return source.split(/^# /m).slice(1).map((block) => {
    const [head, ...rows] = block.split("\n").filter(Boolean);
    const [id, level, sign, title, about] = head.split(" | ");
    const [start, ...rest] = rows;
    const chapters = rest.join("\n").split(/^@ /m).slice(1).map((part): Chapter => {
      const [who, ...talk] = part.split("\n").filter(Boolean);
      const spelling = talk.find((row) => row.startsWith("? "));
      const next = talk.find((row) => row.startsWith("> "))!;
      const [{ lines }] = readTalks(`# 0 | ${id}\n${talk.filter((row) => row !== spelling && row !== next).join("\n")}`);
      const [ask, answer] = spelling?.slice(2).split(" > ") ?? [];
      return { who: who as TownspersonId, lines, spell: spelling ? { ask: said(ask), answer } : undefined, next: said(next.slice(2)) };
    });
    return { id, level: level as Quest["level"], sign: sign.replaceAll("_", ""), title, about, start: said(start.slice(2)), chapters };
  });
}

export const QUESTS = readQuests(QUESTS_TEXT);
export const questOf = (id: string | null) => QUESTS.find((quest) => quest.id === id) ?? null;

/** Everything someone says in the quests, for their recordings. */
export const questLinesOf = (who: string): string[] => QUESTS.flatMap((quest) => [
  ...(who === HERALD ? [quest.start.japanese] : []),
  ...quest.chapters.filter((chapter) => chapter.who === who).flatMap(({ lines, spell, next }) => [
    ...lines.flatMap((line) => [line.text.japanese, ...("answers" in line ? line.answers.map(({ then }) => then.japanese) : [])]),
    ...(spell ? [spell.ask.japanese] : []),
    next.japanese,
  ]),
]);

/** Where to find someone: the town, the spot on its street, and the place they are inside. */
export function whereIs(who: TownspersonId): { area: TownId; x: number; place: string | null } {
  for (const town of Object.values(TOWNS)) {
    const out = town.outside.find(({ id }) => id === who);
    if (out) return { area: town.id, x: out.x, place: null };
    const place = town.places.find(({ host, visitor }) => host === who || visitor === who);
    if (place) return { area: town.id, x: place.x, place: place.meaning };
  }
  throw new Error(`Nobody knows where ${who} is`);
}

/** The letters of a word to spell, with three that do not belong. */
export function tilesOf(answer: string, random = Math.random): string[] {
  const katakana = /[ァ-ヶ]/.test(answer);
  const others = [...(katakana ? "アイカコサシスタトナハマラリンロ" : "あいうかきくこさしすたちつなにはまもよりるん")].filter((letter) => !answer.includes(letter));
  return shuffle([...answer, ...shuffle(others, random).slice(0, 3)], random);
}
