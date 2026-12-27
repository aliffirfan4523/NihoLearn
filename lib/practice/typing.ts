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

/** Whether a dictation answer matches the sentence, in kana or with kanji. */
export function matchesSentence(typed: string, sentence: { japanese: string; reading: string }): boolean {
  const text = soundsOf(typed);
  return text !== "" && (text === soundsOf(sentence.japanese) || text === soundsOf(sentence.reading));
}

/** Whether what was typed is this reading, in kana or in the usual spellings with Latin letters. */
export function matchesReading(typed: string, reading: string): boolean {
  const text = tidy(typed);
  if (!text) return false;
  if (/^[a-z]+$/.test(reading)) return matchesKana(text, { romaji: reading, character: "" });
  const sound = soundsOf(reading);
  return soundsOf(text) === sound || romajiToHiragana(text) === sound || text === kanaToRomaji(sound);
}
