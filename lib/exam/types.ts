export type ExamSlug = "n5" | "n4" | "n3" | "n2" | "n1" | "jft";
export type Part = "vocab" | "grammar" | "reading" | "listening";

/** What a question asks for. Each belongs to one part. */
export type QuestionType =
  | "reading-word" | "writing" | "formation" | "context" | "same" | "usage"
  | "form" | "order" | "cloze" | "talk"
  | "passage" | "notice"
  | "task" | "point" | "gist" | "say" | "reply";

export interface ScriptLine {
  /** Narrator, a woman or a man. */
  who: "n" | "f" | "m";
  text: string;
}

export interface ExamQuestion {
  id: string;
  part: Part;
  type: QuestionType;
  /** The question itself. */
  ask: string;
  /** Japanese above the choices. 【】 marks the word being asked about, ＿＿ the gap. */
  text?: string;
  passage?: string;
  options: string[];
  /** Position of the right answer in options. */
  answer: number;
  why: string;
  /** Id of the grammar lesson this question uses. */
  point?: string;
  /** A word from the word lists that can be added to the lessons, as written there. */
  word?: string;
  /** What the recording says, in public/exam/<id>.mp3. */
  script?: ScriptLine[];
  /** The choices are only heard: the screen shows their numbers until it is answered. */
  heardOptions?: boolean;
  /** Kept for the timed test, so short practice does not give it away. */
  testOnly?: boolean;
}

export interface Section {
  name: string;
  /** How many questions of each kind the test takes, in the order it asks them. */
  counts: Partial<Record<QuestionType, number>>;
  /** Minutes for this section. Left out when the whole test shares one clock. */
  minutes?: number;
}

export interface Exam {
  slug: ExamSlug;
  name: string;
  /** Part names, in the order the test asks them. */
  parts: { part: Part; name: string }[];
  sections: Section[];
  /** One clock for all sections. */
  totalMinutes?: number;
  /** How often a recording may be played in the test. */
  plays: number;
  questions: ExamQuestion[];
}
