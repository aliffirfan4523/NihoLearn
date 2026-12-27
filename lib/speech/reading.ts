import path from "node:path";
import kuromoji, { type IpadicFeatures, type Tokenizer } from "@sglkc/kuromoji";

/** For the server only: the kana of a sentence written with kanji, as speech recognisers write them. */

let tokenizer: Promise<Tokenizer<IpadicFeatures>> | null = null;

export function words() {
  tokenizer ??= new Promise<Tokenizer<IpadicFeatures>>((resolve, reject) => {
    kuromoji.builder({ dicPath: path.join(process.cwd(), "node_modules/@sglkc/kuromoji/dict") }).build((error, built) => (error ? reject(error) : resolve(built)));
  }).catch((error) => {
    tokenizer = null;
    throw error;
  });
  return tokenizer;
}

const DIGITS = ["", "一", "二", "三", "四", "五", "六", "七", "八", "九"];

/** 1500 as 千五百, which the dictionary can read. Up to 99,999,999; longer numbers stay as they are. */
export function inKanji(figures: string): string {
  const n = Number(figures);
  if (n === 0) return "零";
  if (n >= 1e8) return figures;
  const under = (m: number) => [[1000, "千"], [100, "百"], [10, "十"], [1, ""]].map(([size, mark]) => {
    const digit = Math.floor(m / (size as number)) % 10;
    return digit === 0 ? "" : (digit === 1 && mark ? "" : DIGITS[digit]) + mark;
  }).join("");
  return (n >= 10000 ? `${under(Math.floor(n / 10000))}万` : "") + under(n % 10000);
}

/** Words the dictionary reads another way than people say them in these talks. */
const SAID: [string, string][] = [["何色", "なにいろ"], ["日本", "にほん"], ["四時", "よじ"], ["一匹", "いっぴき"], ["一人様", "ひとりさま"], ["七時", "しちじ"], ["九時", "くじ"]];

export async function readingsOf(texts: string[]): Promise<string[]> {
  const split = await words();
  return texts.map((text) =>
    split
      .tokenize(SAID.reduce((all, [written, kana]) => all.replaceAll(written, kana), text.normalize("NFKC").replace(/\d+/g, inKanji)))
      // Kana stays as written: the dictionary would read the particle は as "wa".
      .map(({ surface_form, reading }) => (/\p{Script=Han}/u.test(surface_form) && reading ? reading : surface_form))
      .join(""),
  );
}
