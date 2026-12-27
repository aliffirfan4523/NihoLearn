/** Each word of a Japanese line with its reading and a short meaning right under it. */
import { kanaToRomaji } from "../japanese-utils";
import WORDS from "./gloss-words";

const MEANING = new Map(WORDS.split("|").reverse().map((entry) => entry.trim().split(":") as [string, string]));
/** What may be hung on the end of a word. Longest first, so that "から" is not read as "ら". */
const ENDINGS = ["からは", "までは", "ですか", "ですね", "ですよ", "です", "だよ", "だね", "から", "まで", "より", "だけ", "など", "には", "では", "とは", "へは", "にも", "でも", "は", "が", "を", "に", "で", "へ", "と", "も", "の", "か", "よ", "ね", "や", "な", "わ", "だ"];
/** Endings that change what the word means, as far as English can say it in one small word. */
const ADDED: Record<string, [before: string, after: string]> = { から: ["from ", ""], まで: ["until ", ""], も: ["", " too"], の: ["", "’s"], へ: ["to ", ""], と: ["", " and"] };
const SPOKEN: Record<string, string> = { は: "wa", へ: "e", を: "o", では: "dewa", には: "niwa", とは: "towa", へは: "ewa", からは: "karawa", までは: "madewa" };
/** Words whose last は is said "wa". */
const WHOLE: Record<string, string> = { こんにちは: "konnichiwa", こんばんは: "konbanwa" };
const KANA = /^[\u3040-\u30ffー]+$/;
const EDGE = /^([\s。、！？!?…「」『』（）()・:：,.〜~♪]*)(.*?)([\s。、！？!?…「」『』（）()・:：,.〜~♪]*)$/;

const reading = (kana: string) => WHOLE[kana] ?? (KANA.test(kana) ? kanaToRomaji(kana).replace(/([aiueo])-/g, "$1$1") : "");

/** Words written the same that mean different things, told apart by the line they are said in: the first that fits wins. */
const BY_LINE: Record<string, [line: RegExp, meaning: string][]> = {
  // きを つけて is "be careful", not "put on a tree".
  き: [[/きを[ _　]?つけ/, "care"], [/./, "tree"]],
  つけて: [[/きを[ _　]?つけ/, "take"], [/./, "put on"]],
  かい: [[/(上|下|」)[ _　]?の[ _　]かい|さんがい/, "floor"], [/./, "shell"]],
  ふく: [[/(そっと|つよく|くちで|いきを|かぜが)[ _　]ふく/, "blow"], [/./, "clothes"]],
  こい: [[/こいです/, "dark"], [/かざって[ _　]こい/, "come"], [/./, "carp"]],
  かみ: [[/かみを[ _　]あらう/, "hair"], [/./, "paper"]],
  ひ: [[/(あめの|さむい)[ _　]ひ/, "day"], [/./, "fire"]],
  かた: [[/かた(に|を)/, "mould"], [/./, "person"]],
  はし: [[/みちの[ _　]はし/, "edge"]],
  おき: [[/おきを[ _　]?つけ/, "care"]],
  とり: [[/とりに[ _　](来|き)/, "collect"]],
  じ: [[/かけじくの[ _　]じ/, "writing"]],
  せん: [[/きいろい[ _　]せん/, "line"]],
  かえる: [[/かえる[_ 　]?は/, "frog"]],
  かんじ: [[/かんじ[ _　]の[ _　]まち|かんじを/, "kanji"], [/./, "feeling"]],
};

export function gloss(word: string, line = ""): { romaji: string; meaning: string } {
  const plain = word.replace(/_/g, "");
  const hung: string[] = [];
  let stem = plain;
  while (!MEANING.has(stem)) {
    const end = ENDINGS.find((e) => stem.length > e.length && stem.endsWith(e));
    if (!end) break;
    hung.unshift(end);
    stem = stem.slice(0, -end.length);
  }
  const found = BY_LINE[stem]?.find(([fits]) => fits.test(line))?.[1] ?? MEANING.get(stem);
  if (!found) return { romaji: reading(plain), meaning: "" };
  const [before, after] = (hung.length === 1 && ADDED[hung[0]]) || ["", ""];
  const tail = hung.map((e) => SPOKEN[e] ?? reading(e)).join(" ");
  const head = reading(stem);
  return { romaji: head && [head, tail].filter(Boolean).join(" "), meaning: before + found + after };
}

/** Writes a line into `box`, word by word. The box's text stays the line itself: the help is drawn by the style sheet. */
export function glossed(box: HTMLElement, line: string) {
  box.replaceChildren(...line.split(/( +|\u3000+|(?<=[、。！？…])(?![、。！？…」』）\s]))/).filter((part) => part !== undefined).map((part) => {
    const [, lead = "", word = "", tail = ""] = EDGE.exec(part) ?? [];
    if (!/[\u3040-\u30ff\u4e00-\u9fff]/.test(word)) return document.createTextNode(part);
    const { romaji, meaning } = gloss(word, line);
    const span = document.createElement("span");
    span.className = "w";
    span.dataset.r = romaji;
    span.dataset.m = meaning;
    span.textContent = lead + word + tail;
    return span;
  }));
}
