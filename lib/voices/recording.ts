import { NARRATORS, type NarratorId, type Speaker } from "./cast";
import { RECORDED } from "./recorded";

/** Short name for a line, the same in the browser and where the recordings are made (cyrb53, in base 36). */
export function nameOfLine(line: string): string {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < line.length; i++) {
    const code = line.charCodeAt(i);
    h1 = Math.imul(h1 ^ code, 2654435761);
    h2 = Math.imul(h2 ^ code, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}

/** Spaces only help a beginner to read, so they do not make another recording. */
export const spokenLine = (text: string) => text.normalize("NFC").replace(/\s+/g, "");

/** People who got another voice later, and the voices for letters and words after their short lines were recorded again. Browsers keep a recording for a month, so theirs went to a new folder. */
const NEW_VOICE: Partial<Record<string, number>> = { sora: 2, cul: 2, takehiro: 2, sourin: 2, kuroda: 2, tanaka: 2, ryou: 2, clerk: 2, "host-phone": 2 };
const folderOf = (who: string) => (NEW_VOICE[who] ? `${who}-${NEW_VOICE[who]}` : who);

export const recordingOf = (who: Speaker | NarratorId, text: string) =>
  `/voices/${who in NARRATORS ? "" : "people/"}${folderOf(who)}/${nameOfLine(spokenLine(text))}.mp3`;

/** The stories have a narrator of their own, whoever is picked in the settings. */
export const storyRecordingOf = (text: string) => `/voices/story/${nameOfLine(spokenLine(text))}.mp3`;

/** Words read like an easier word but stressed another way, such as 飴 and 雨. Their recording goes by the word, not the reading. */
export const WORDS_APART = new Set(["厚い", "飴", "億", "変える", "急", "着る", "～代", "漬ける", "鳴る", "箸", "貼る", "服", "寄る", "様"]);

const MARK_LENGTH = 5;
export const markOf = (text: string) => nameOfLine(spokenLine(text)).slice(-MARK_LENGTH).padStart(MARK_LENGTH, "0");
let marks: Set<string> | null = null;

/** Where the recording of a line is, or null when nobody has recorded it. */
export function findRecording(who: Speaker | NarratorId, text: string): string | null {
  if (who in NARRATORS) {
    marks ??= new Set(RECORDED.match(new RegExp(`.{${MARK_LENGTH}}`, "g")));
    if (!marks.has(markOf(text))) return null;
  }
  return recordingOf(who, text);
}
