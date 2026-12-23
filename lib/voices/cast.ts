import type { LookId } from "@/lib/street/people-art";

/**
 * Who speaks how. The recordings are made ahead of time: the voices for letters and words, below, with VOICEVOX by
 * scripts/voices/record.py, and the people on the street with Irodori-TTS by scripts/voices/act.py, from scripts/voices/people.json.
 */

export interface Voice {
  /** The VOICEVOX speaker, named on /sources as its terms ask. */
  speaker: string;
  /** The number of the speaker's style in VOICEVOX. */
  style: number;
  /** Added to the pitch. 0.05 is about half a tone. */
  pitch?: number;
  /** 1 is the speaker's own speed. */
  speed?: number;
}

const voice = (speaker: string, style: number, pitch = 0, speed = 1): Voice => ({ speaker, style, pitch, speed });

/** The voices a learner can pick for words, letters and sentences. */
export const NARRATORS = {
  sora: { name: "Calm woman", ...voice("九州そら", 16, 0, 1.15) },
  cul: { name: "Bright woman", ...voice("WhiteCUL", 23) },
  takehiro: { name: "Young man", ...voice("玄野武宏", 11) },
  sourin: { name: "Older man", ...voice("麒ヶ島宗麟", 53) },
} satisfies Record<string, Voice & { name: string }>;

export type NarratorId = keyof typeof NARRATORS;
/** "device" is the Japanese voice of the phone or computer. */
export type VoiceChoice = NarratorId | "device";

/** Someone on the streets or in the town, with a voice of their own. */
export type Speaker = LookId;

export const SPEAKERS = Object.values(NARRATORS).map(({ speaker }) => speaker);
