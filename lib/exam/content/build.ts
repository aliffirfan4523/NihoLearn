import type { ExamQuestion, ExamSlug, Part, QuestionType, ScriptLine } from "@/lib/exam/types";

type Draft = Omit<ExamQuestion, "id">;

// In every helper the choices are one string, "right|wrong|wrong|wrong". arrange() moves the right one.
const split = (choices: string) => ({ options: choices.split("|"), answer: 0 });

const ASK: Record<QuestionType, string> = {
  "reading-word": "How is the marked word read?",
  writing: "How is the marked word written?",
  context: "Which word fits?",
  same: "Which means nearly the same?",
  usage: "Which sentence uses the word correctly?",
  form: "What goes in the gap?",
  order: "Which piece goes in the place marked ★?",
  talk: "What is the best thing to say?",
  passage: "",
  notice: "",
  task: "Listen, then answer.",
  point: "Listen, then answer.",
  say: "What do you say? Listen and choose.",
  reply: "Listen, then choose the best reply.",
};

const PART: Record<QuestionType, Part> = {
  "reading-word": "vocab", writing: "vocab", context: "vocab", same: "vocab", usage: "vocab",
  form: "grammar", order: "grammar", talk: "grammar",
  passage: "reading", notice: "reading",
  task: "listening", point: "listening", say: "listening", reply: "listening",
};

/** A vocabulary question. `word` is the word as the word lists write it. */
export const v = (type: QuestionType, text: string, choices: string, why: string, word?: string): Draft =>
  ({ part: PART[type], type, ask: ASK[type], text, ...split(choices), why, word });

/** A grammar question about one lesson. */
export const g = (point: string, text: string, choices: string, why: string, type: QuestionType = "form"): Draft =>
  ({ part: "grammar", type, ask: ASK[type], text, ...split(choices), why, point });

/** One text with its questions, each [question, choices, why]. */
export const r = (type: "passage" | "notice", passage: string, questions: [ask: string, choices: string, why: string][]): Draft[] =>
  questions.map(([ask, choices, why]) => ({ part: "reading", type, ask, passage, ...split(choices), why }));

const lines = (script: string): ScriptLine[] =>
  script.split("\n").map((line) => ({ who: line[0] as ScriptLine["who"], text: line.slice(2).trim() }));

/** A conversation with printed choices. The question is heard before and after it. */
export const l = (type: "task" | "point", scene: string, script: string, question: string, choices: string, why: string): Draft => ({
  part: "listening", type, ask: question, ...split(choices), why,
  script: [{ who: "n", text: `${scene}${question}` }, ...lines(script), { who: "n", text: question }],
});

/** A short line or scene with three choices that are only heard. */
export const h = (type: "say" | "reply", heard: string, choices: string, why: string): Draft => ({
  part: "listening", type, ask: ASK[type], ...split(choices), why, script: lines(heard), heardOptions: true,
});

/** Gives each question its id and a fixed place for the right answer, so the recording and the screen agree. */
export function arrange(slug: ExamSlug, drafts: Draft[]): ExamQuestion[] {
  const seen: Partial<Record<Part, number>> = {};
  return drafts.map((draft) => {
    const number = (seen[draft.part] = (seen[draft.part] ?? 0) + 1);
    const at = (number * 7 + Math.floor(number / 3)) % draft.options.length;
    const [right, ...wrong] = draft.options;
    return { ...draft, id: `${slug}-${draft.part}-${number}`, options: [...wrong.slice(0, at), right, ...wrong.slice(at)], answer: at };
  });
}

/** Everything one recording says, with the spoken choices at the end. */
export function fullScript(question: ExamQuestion): ScriptLine[] {
  if (!question.script) return [];
  if (!question.heardOptions) return question.script;
  const last = question.script.at(-1)!;
  // The person who answers is not the one who spoke. After a narrator, a woman speaks.
  const who = last.who === "f" ? "m" : "f";
  return [...question.script, ...question.options.flatMap((option, i): ScriptLine[] => [{ who: "n", text: `${["いち", "に", "さん"][i]}。` }, { who, text: option }])];
}
