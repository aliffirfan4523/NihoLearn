import type { LookId } from "@/lib/street/people-art";
import type { OpenLine, Said, TalkLine } from "@/lib/street/neighbours";
import type { Level } from "@/lib/street/save";
import { kanaToRomaji } from "@/lib/japanese-utils";
import { HOUSE_TALKS } from "./houses";
import { STREET_TALKS } from "./street";
import { TOWN_TALKS } from "./town";

/**
 * Reads the talks in town.ts, street.ts and houses.ts. They are kept as plain text, so that they are quick to read
 * and to check:
 *
 *   # 1 | Days off                       from which friendship level, and what it is about
 *   どこ_へ いきます_か。 = Where to?      what they say, and what it means
 *   + えき_へ いきます。 = To the station.  the reply that fits
 *   - えき_を たべます。 = I eat it.       two replies that do not
 *   * うみ_へ。 = To the sea. > いい_ね！ = Nice!
 *                                        or, in place of + and -, two replies that both fit, and what they say to each
 *
 * _ is a space in the romaji only: え_を かく is "e o kaku". It also tells the particles は, へ and を from the letters.
 * Levels 0 and 1 are for people Tama does not know well, so they are polite. From level 2 on friends talk casually.
 */

export interface Talk { id: string; title: string; from: Level; lines: TalkLine[] }

const PARTICLES: Record<string, string> = { は: "wa", へ: "e", を: "o" };
const MARKS: Record<string, string> = { "、": ", ", "。": "", "！": "! ", "？": "? ", "…": "... ", "「": ' "', "」": '"' };

/** Long vowels are written twice, and ん before a vowel gets an apostrophe, as in the other talks. */
const soundsOf = (kana: string) => kanaToRomaji(kana.replace(/ん(?=[あいうえおやゆよアイウエオヤユヨ])/g, "ん'")).replace(/(.)-+/g, "$1$1");

export function romajiOf(text: string): string {
  const sounds = text.replace(/(^|[_ ])([はへを])(?=[_ 、。！？…「」]|$)/g, (_, before: string, particle: string) => `${before}${PARTICLES[particle]}`).replace(/こん(にち|ばん)は/g, (_, time: string) => `こん${time}わ`);
  return sounds
    .split(/([_ 、。！？…「」-])/)
    .map((part, i, all) => (part === "_" ? " " : part === "。" && all.slice(i + 1).some((rest) => /[ぁ-ヶ]/.test(rest)) ? ". " : (MARKS[part] ?? (/[ぁ-ヶ]/.test(part) ? soundsOf(part) : part))))
    .join("")
    .replace(/ +/g, " ")
    .replace(/ (?=[,.!?])/g, "")
    // A closing mark keeps to its word, an opening one is at the start or after a space.
    .replace(/ "(?= |$)/g, '"')
    .replace(/([!?]) (?=[!?])/g, "$1")
    .trim();
}

export function said(source: string): Said {
  const [japanese, english] = source.split(" = ");
  return { japanese: japanese.trim().replaceAll("_", "").replaceAll("-", ""), romaji: romajiOf(japanese.trim()), english: (english ?? "").trim() };
}

export function readTalks(source: string): Talk[] {
  interface Draft { text: Said; right?: Said; wrong: Said[]; answers: OpenLine["answers"] }
  const talks: (Omit<Talk, "lines"> & { lines: Draft[] })[] = [];
  let line: Draft | null = null;
  for (const row of source.split("\n").filter(Boolean)) {
    const rest = row.slice(2);
    if (row.startsWith("# ")) {
      const [level, title] = rest.split(" | ");
      talks.push({ id: title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""), title, from: Number(level) as Level, lines: [] });
    } else if (row.startsWith("+ ")) line!.right = said(rest);
    else if (row.startsWith("- ")) line!.wrong.push(said(rest));
    else if (row.startsWith("* ")) {
      const [reply, then] = rest.split(" > ");
      line!.answers.push({ reply: said(reply), then: said(then) });
    } else {
      line = { text: said(row), wrong: [], answers: [] };
      talks.at(-1)!.lines.push(line);
    }
  }
  return talks.map((talk) => ({ ...talk, lines: talk.lines.map(({ text, right, wrong, answers }): TalkLine => (right ? { text, right, wrong: wrong as [Said, Said] } : { text, answers })) }));
}

const sourceOf = (who: LookId): string => {
  if (who.startsWith("host-")) return HOUSE_TALKS[who.slice(5) as keyof typeof HOUSE_TALKS] ?? "";
  return (TOWN_TALKS as Record<string, string>)[who] ?? (STREET_TALKS as Record<string, string>)[who] ?? "";
};
/** Everything there is to talk about with someone, besides their first talk. */
export const talksOf = (who: LookId): Talk[] => readTalks(sourceOf(who));
