import type { LookId } from "@/lib/street/people-art";

/** Who speaks how. The recordings are made ahead of time with VOICEVOX by scripts/voices/record.py, which reads this file. */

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

/** Everyone on the streets and in the town. Nobody shares a voice with someone on the same street. */
export const CAST: Record<LookId, Voice> = {
  // The first street
  granny: voice("後鬼", 27, -0.03, 0.86),
  chef: voice("麒ヶ島宗麟", 53, 0, 1.05),
  student: voice("白上虎太郎", 12, 0, 1.05),
  florist: voice("小夜/SAYO", 46),
  postman: voice("玄野武宏", 39),
  painter: voice("東北ずん子", 107),
  "host-house": voice("四国めたん", 2),
  "host-persimmon": voice("†聖騎士 紅桜†", 51),
  "host-sushi": voice("雀松朱司", 52),
  "host-clock": voice("ちび式じい", 42),
  "host-butcher": voice("青山龍星", 83),
  "host-flower": voice("冥鳴ひまり", 14),
  "host-riceCake": voice("東北イタコ", 109, -0.05, 0.88),
  "host-bath": voice("剣崎雌雄", 21),
  "host-bird": voice("春日部つむぎ", 8),
  "host-book": voice("中部つるぎ", 94),
  // The katakana street
  tourist: voice("四国めたん", 2),
  clerk: voice("九州そら", 16, 0, 1.2),
  singer: voice("離途", 99),
  runner: voice("青山龍星", 81, 0.03, 1.05),
  driver: voice("麒ヶ島宗麟", 53, -0.03, 0.94),
  "host-wear": voice("波音リツ", 9),
  "host-cake": voice("冥鳴ひまり", 14),
  "host-iceCream": voice("満別花丸", 69),
  "host-steak": voice("黒沢冴白", 100),
  "host-tennis": voice("玄野武宏", 11, 0.02, 1.05),
  "host-coffee": voice("雀松朱司", 52, -0.04, 0.92),
  "host-phone": voice("東北ずん子", 107),
  "host-tyre": voice("†聖騎士 紅桜†", 51, -0.03),
  "host-hotel": voice("剣崎雌雄", 21),
  "host-tower": voice("WhiteCUL", 23),
  // Kanji town
  monk: voice("ちび式じい", 42, 0, 0.92),
  dancer: voice("東北イタコ", 109),
  carpenter: voice("黒沢冴白", 100, -0.02),
  samurai: voice("青山龍星", 13, -0.02, 0.95),
  "host-dumplings": voice("後鬼", 27, -0.03, 0.88),
  "host-mountain": voice("†聖騎士 紅桜†", 51, -0.02),
  "host-pottery": voice("離途", 101, 0, 0.95),
  "host-moon": voice("小夜/SAYO", 46),
  "host-photo": voice("雀松朱司", 52),
  "host-school": voice("ちび式じい", 42, 0.03),
  "host-trains": voice("玄野武宏", 11),
  "host-bank": voice("中部つるぎ", 94),
  "host-castle": voice("麒ヶ島宗麟", 53, -0.04, 0.88),
  // The town
  stationWorker: voice("雀松朱司", 52),
  tanaka: voice("剣崎雌雄", 21),
  yui: voice("春日部つむぎ", 8),
  ken: voice("満別花丸", 73, 0.04),
  sam: voice("†聖騎士 紅桜†", 51),
  teacher: voice("中部つるぎ", 94),
  satou: voice("白上虎太郎", 12),
  suzuki: voice("波音リツ", 9),
  mori: voice("冥鳴ひまり", 14),
  cook: voice("麒ヶ島宗麟", 53, -0.02),
  officer: voice("離途", 101),
  tetsu: voice("玄野武宏", 40),
  kuroda: voice("青山龍星", 82, -0.03, 0.97),
  // The rest of the town
  ogawa: voice("九州そら", 16, 0, 1.12),
  hayashi: voice("黒沢冴白", 100),
  itou: voice("東北イタコ", 109),
  nakamura: voice("東北ずん子", 107),
  matsuda: voice("ちび式じい", 42),
  mei: voice("小夜/SAYO", 46, 0.03),
  // The seaside
  nami: voice("春日部つむぎ", 8),
  umino: voice("白上虎太郎", 12),
  fujita: voice("後鬼", 27, -0.03, 0.9),
  miko: voice("冥鳴ひまり", 14),
  okami: voice("東北イタコ", 109, -0.02, 0.95),
  fisher: voice("麒ヶ島宗麟", 53, -0.03, 0.95),
  ryou: voice("玄野武宏", 11, 0, 1.05),
  linh: voice("WhiteCUL", 23),
};

/** Someone with a voice of their own. */
export type Speaker = LookId;

export const SPEAKERS = [...new Set([...Object.values(NARRATORS), ...Object.values(CAST)].map(({ speaker }) => speaker))];
