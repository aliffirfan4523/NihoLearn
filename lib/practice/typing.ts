import { kanaToRomaji, romajiToHiragana } from "@/lib/japanese-utils";

/** Other common ways to type a sound: the Kunrei and keyboard spellings. */
const ALSO: Record<string, string[]> = {
  shi: ["si"], chi: ["ti"], tsu: ["tu"], fu: ["hu"], ji: ["zi"], dji: ["di", "ji"], dzu: ["du", "zu"], wo: ["o"], n: ["nn"],
  sha: ["sya"], shu: ["syu"], sho: ["syo"], cha: ["tya"], chu: ["tyu"], cho: ["tyo"], ja: ["zya", "jya"], ju: ["zyu", "jyu"], jo: ["zyo", "jyo"],
};

// ぢ and づ sound like じ and ず but are typed with their own keys.
const KEYS: Record<string, string[]> = { ぢ: ["di"], ヂ: ["di"], づ: ["du", "dzu"], ヅ: ["du", "dzu"] };

const tidy = (typed: string) => typed.normalize("NFKC").trim().toLowerCase();

/** Whether what was typed names this kana, in any common spelling or as the kana itself. */
export function matchesKana(typed: string, kana: { romaji: string; character: string }): boolean {
  const text = tidy(typed);
  return text === kana.romaji || text === kana.character || (ALSO[kana.romaji] ?? []).includes(text) || (KEYS[kana.character] ?? []).includes(text);
}

/** Katakana to hiragana, without spaces or punctuation, so only the sounds are compared. */
export function soundsOf(text: string): string {
  return text
    .normalize("NFKC")
    .replace(/[\u30a1-\u30f6]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60))
    .replace(/[\s、。，．,.!?！？「」『』・~〜]/g, "");
}

// Particles are written with one kana and said with another.
const SAID: Record<string, string> = { は: "wa", へ: "e", を: "o" };

const VOWEL: Record<string, string> = { a: "a", i: "i", u: "u", e: "e", o: "o" };

/** A pattern for every usual way of typing these sounds with Latin letters. */
function romajiPattern(sounds: string): RegExp {
  let pattern = "";
  let vowel = "";
  let doubled = false;
  for (let i = 0; i < sounds.length; i++) {
    let kana = sounds[i];
    if (kana === "っ") {
      doubled = true;
      continue;
    }
    if (kana === "ー") {
      pattern += vowel === "o" ? "(?:o|u|-)" : `(?:${vowel}|-)`;
      continue;
    }
    if (/[ゃゅょぁぃぅぇぉ]/.test(sounds[i + 1] ?? "") && kanaToRomaji(kana + sounds[i + 1]) !== kanaToRomaji(kana) + kanaToRomaji(sounds[i + 1])) {
      kana += sounds[++i];
    }
    const romaji = kanaToRomaji(kana);
    let ways = kana === "ん" ? ["n", "nn"] : [romaji, ...(ALSO[romaji] ?? []), ...(KEYS[kana] ?? []), ...(SAID[kana] ? [SAID[kana]] : [])];
    // を alone is also typed "o"; お is not "wo".
    if (romaji === "o" && kana !== "を") ways = [romaji];
    if (doubled) ways = ways.flatMap((way) => [way[0] + way, ...(way.startsWith("ch") ? [`t${way}`] : [])]);
    doubled = false;
    vowel = VOWEL[romaji.slice(-1)] ?? "";
    pattern += `(?:${ways.map((way) => way.replace(/[.*+?^${}()|[\]\\-]/g, "\\$&")).join("|")})`;
  }
  return new RegExp(`^${pattern}$`);
}

/** Whether a dictation answer matches the sentence, in kana, with kanji or in Latin letters. */
export function matchesSentence(typed: string, sentence: { japanese: string; reading: string }): boolean {
  const text = soundsOf(typed);
  if (!text) return false;
  if (text === soundsOf(sentence.japanese) || text === soundsOf(sentence.reading)) return true;
  const letters = text.toLowerCase().replace(/['’]/g, "");
  return /^[a-z-]+$/.test(letters) && romajiPattern(soundsOf(sentence.reading)).test(letters);
}

/** Whether what was typed is this reading, in kana or in the usual spellings with Latin letters. */
export function matchesReading(typed: string, reading: string): boolean {
  const text = tidy(typed);
  if (!text) return false;
  if (/^[a-z]+$/.test(reading)) return matchesKana(text, { romaji: reading, character: "" });
  const sound = soundsOf(reading);
  return soundsOf(text) === sound || romajiToHiragana(text) === sound || text === kanaToRomaji(sound);
}
