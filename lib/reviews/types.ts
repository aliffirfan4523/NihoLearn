import type { MistakeKind, Point } from "@/lib/strokes";

/** A kanji's item id is the character itself. The daily lesson asks for kanji once the learner has picked a study way. */
export type ReviewKind = "kana" | "word" | "kanji";

export interface IncomingAnswer {
  /** Made on the device, so an answer sent twice counts once. */
  clientId: string;
  kind: ReviewKind;
  itemId: string;
  /** trace: over the guide. write: from memory. read: a word card. */
  mode: "trace" | "write" | "read";
  correct: boolean;
  answeredAt: string;
  /** Answered before it was taught here. */
  alreadyKnew?: boolean;
  mistake?: MistakeKind;
  ink?: Point[][];
}
