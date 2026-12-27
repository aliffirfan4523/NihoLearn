/** Each word of a Japanese line with its reading and a short meaning right under it. */
import { kanaToRomaji } from "../japanese-utils";
import WORDS from "./gloss-words";

const MEANING = new Map(WORDS.split("|").reverse().map((entry) => entry.trim().split(":") as [string, string]));
/** What may be hung on the end of a word. Longest first, so that "から" is not read as "ら". */
const ENDINGS = ["からは", "までは", "ですか", "ですね", "ですよ", "です", "だよ", "だね", "から", "まで", "より", "だけ", "など", "には", "では", "とは", "へは", "にも", "でも", "は", "が", "を", "に", "で", "へ", "と", "も", "の", "か", "よ", "ね", "や", "な", "わ", "だ"];
/** Endings that change what the word means, as far as English can say it in one small word. */
const ADDED: Record<string, [before: string, after: string]> = { から: ["from ", ""], まで: ["until ", ""], も: ["", " too"], の: ["", "’s"], へ: ["to ", ""], と: ["", " and"] };
const SPOKEN: Record<string, string> = { は: "wa", へ: "e", を: "o", では: "dewa", には: "niwa", とは: "towa", へは: "ewa", からは: "karawa", までは: "madewa" };
/** Words the kana table gets wrong: a last は said "wa", and the small ヮ. */
const WHOLE: Record<string, string> = { こんにちは: "konnichiwa", こんばんは: "konbanwa", シークヮーサー: "shiikwaasaa" };
const KANA = /^[\u3040-\u30ffー]+$/;
const EDGE = /^([\s。、！？!?…「」『』（）()・:：,.〜~♪]*)(.*?)([\s。、！？!?…「」『』（）()・:：,.〜~♪]*)$/;

const reading = (kana: string) => WHOLE[kana] ?? (KANA.test(kana) ? kanaToRomaji(kana).replace(/([aiueo])-/g, "$1$1").replace(/cch/g, "tch") : "");

/**
 * Words written the same that mean different things, told apart by the line they are said in: the first that fits wins,
 * and a word none of them fits keeps the meaning in the list. Lines are matched with single spaces between words.
 */
const BY_LINE: Record<string, [line: RegExp, meaning: string][]> = {
  // きを つけて is "be careful", not "put on a tree".
  き: [[/きを ?つけ/, "care"], [/./, "tree"]],
  つけて: [[/きを ?つけ/, "take"]],
  おき: [[/おきを ?つけ/, "care"]],
  かい: [[/(上|下|」) ?の かい|さんがい/, "floor"], [/./, "shell"]],
  ふく: [[/(そっと|つよく|くちで|いきを|かぜが) ふく/, "blow"], [/./, "clothes"]],
  こい: [[/こいです/, "dark"], [/かざって こい/, "come"], [/./, "carp"]],
  かみ: [[/かみを あらう/, "hair"], [/./, "paper"]],
  ひ: [[/(あめの|さむい) ひ/, "day"], [/./, "fire"]],
  かた: [[/かた(に|を|から)/, "mould"], [/./, "person"]],
  はし: [[/みちの はし/, "edge"]],
  かんじ: [[/かんじ の まち|かんじを/, "kanji"], [/./, "feeling"]],
  とり: [[/とりに (来|き)/, "collect"]],
  じ: [[/かけじくの じ|じを|いう じ/, "writing"]],
  せん: [[/きいろい せん/, "line"]],
  かえる: [[/かえる ?は/, "frog"]],
  きた: [[/ふくを きた/, "wore"], [/きた(へ|に)/, "north"], [/./, "came"]],
  きて: [[/(ゆかた|ライフジャケット|きもの|ふく|コート|はっぴ)を きて/, "wear"], [/./, "come"]],
  きる: [[/(ゆかた|ライフジャケット|きもの|ふく|コート|はっぴ)を きる/, "wear"], [/./, "cut"]],
  たこ: [[/たこを あげ|たこあげ/, "kite"], [/./, "octopus"]],
  にじ: [[/にじが/, "rainbow"]],
  かわ: [[/かわ [0-9]/, "skin"], [/./, "river"]],
  しろ: [[/しろの さかな/, "white"], [/./, "castle"]],
  つる: [[/(を|て) つる/, "fish for"], [/./, "crane"]],
  つく: [[/かねを つく/, "ring"], [/もちを つく/, "pound"], [/./, "arrive"]],
  ついて: [[/かね|いちど ついて/, "ring"], [/ちょうちんが ついて/, "lit"]],
  きれて: [[/つなが きれて/, "snapped"]],
  くれないの: [[/くれないの ぶたい/, "crimson"]],
  かけます: [[/じ、 ?かけます/, "can write"], [/./, "sprinkle"]],
  かけて: [[/こえを かけて/, "call out"]],
  から: [[/は からです/, "empty"]],
  あい: [[/あいに いって/, "meet"]],
  とれました: [[/しゃしんが とれ/, "was taken"]],
  ばん: [[/まえ ?の ばん/, "evening"], [/./, "number"]],
  なみ: [[/ごはんは なみ|なみで/, "regular"], [/./, "wave"]],
  はなして: [[/わたしに はなして/, "talk"]],
  きって: [[/でんわは? きって/, "switch off"], [/./, "stamp"]],
  そば: [[/の そば/, "beside"], [/./, "noodles"]],
  おく: [[/かみに おく/, "put"], [/./, "back"]],
  かめ: [[/かめに みず/, "jar"], [/./, "turtle"]],
  たび: [[/たびを/, "split-toe socks"]],
  み: [[/みに き/, "see"], [/./, "flesh"]],
  あげて: [[/いま あげて/, "fry"], [/./, "give"]],
  りょう: [[/ごはんの りょう/, "amount"]],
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
  const found = BY_LINE[stem]?.find(([fits]) => fits.test(line.replace(/[_ \u3000]+/g, " ")))?.[1] ?? MEANING.get(stem);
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
