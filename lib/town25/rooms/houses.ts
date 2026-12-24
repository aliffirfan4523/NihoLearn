/** The insides of all the houses on the three streets. The pieces are in houses-kit.ts. */
import type { RoomMaker } from "./api";
import { hiragana } from "./houses-hira";
import { kanji } from "./houses-kanji";
import { katakana } from "./houses-kata";

export const rooms: Record<string, RoomMaker> = { ...hiragana, ...katakana, ...kanji };
