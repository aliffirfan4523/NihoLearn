import type { Verb } from "@/lib/everyday/verbs";
import { shuffle, type ChoiceStep, type RecallStep } from "@/lib/practice/steps";

export type FormKey =
  | "polite" | "negative" | "past" | "negativePast" | "te"
  | "want" | "can" | "lets" | "if" | "passive" | "causative"
  | "doing" | "done" | "must" | "ahead";

export type FormSet = "basic" | "next" | "spoken";

export const FORM_SETS: Record<FormSet, { label: string; forms: FormKey[] }> = {
  spoken: { label: "Spoken", forms: ["doing", "done", "must", "ahead"] },
  basic: { label: "Basic", forms: ["polite", "negative", "past", "negativePast", "te"] },
  next: { label: "More", forms: ["want", "can", "lets", "if", "passive", "causative"] },
};

/** What each form is for, and how it is made. */
const FORMS: Record<FormKey, { name: string; rule: string }> = {
  polite: { name: "the polite form, ～ます", rule: "Use the ます stem, then ます." },
  negative: { name: "“not”, ～ない", rule: "る verbs drop る. う verbs move to the あ sound: 飲む, 飲まない." },
  past: { name: "the past, ～た", rule: "It is made like the て form, with た or だ." },
  negativePast: { name: "“did not”, ～なかった", rule: "Take the ない form and change ない to なかった." },
  te: { name: "the て form", rule: "る verbs: て. う, つ, る: って. む, ぶ, ぬ: んで. く: いて. ぐ: いで. す: して." },
  want: { name: "“want to”, ～たい", rule: "Use the ます stem, then たい." },
  can: { name: "“can”", rule: "る verbs: られる. う verbs move to the え sound, then る: 飲める. する becomes できる." },
  lets: { name: "“let's”", rule: "る verbs: よう. う verbs move to the お sound, then う: 飲もう." },
  if: { name: "“if” or “when”, ～たら", rule: "Take the past form and add ら." },
  passive: { name: "“it is done to”, the passive", rule: "る verbs: られる. う verbs move to the あ sound, then れる: 飲まれる." },
  causative: { name: "“make” or “let” someone do it", rule: "る verbs: させる. う verbs move to the あ sound, then せる: 飲ませる." },
  doing: { name: "“doing it now”, casual ～てる", rule: "Take the て form and add る. It is ～ている with the い left out." },
  done: { name: "“oh no, it's done”, casual ～ちゃった", rule: "Take the て form and change て to ちゃった, or で to じゃった." },
  must: { name: "“have to”, casual ～なきゃ", rule: "Take the ない form and change ない to なきゃ." },
  ahead: { name: "“do it ahead of time”, casual ～とく", rule: "Take the て form and change て to とく, or で to どく." },
};

const ROWS: Record<string, string> = { う: "わいうえお", く: "かきくけこ", ぐ: "がぎぐげご", す: "さしすせそ", つ: "たちつてと", ぶ: "ばびぶべぼ", む: "まみむめも", る: "らりるれろ" };
const TE: Record<string, string> = { う: "って", つ: "って", る: "って", む: "んで", ぶ: "んで", く: "いて", ぐ: "いで", す: "して" };

interface Parts { a: string; i: string; te: string; can: string; lets: string; passive: string; causative: string }

/** The pieces every form is built from. `word` may be written in kanji or kana. */
function parts(word: string, type: Verb["type"]): Parts {
  if (type === "suru") {
    const noun = word.slice(0, -2);
    return { a: `${noun}し`, i: `${noun}し`, te: `${noun}して`, can: `${noun}できる`, lets: `${noun}しよう`, passive: `${noun}される`, causative: `${noun}させる` };
  }
  if (type === "kuru") {
    const [ki, ko] = word.startsWith("来") ? ["来", "来"] : ["き", "こ"];
    return { a: ko, i: ki, te: `${ki}て`, can: `${ko}られる`, lets: `${ko}よう`, passive: `${ko}られる`, causative: `${ko}させる` };
  }
  const stem = word.slice(0, -1);
  if (type === "1") {
    return { a: stem, i: stem, te: `${stem}て`, can: `${stem}られる`, lets: `${stem}よう`, passive: `${stem}られる`, causative: `${stem}させる` };
  }
  const end = word.slice(-1);
  const [a, i, , e, o] = ROWS[end];
  const te = word === "行く" || word === "いく" ? "って" : TE[end];
  return { a: stem + a, i: stem + i, te: stem + te, can: `${stem}${e}る`, lets: `${stem}${o}う`, passive: `${stem}${a}れる`, causative: `${stem}${a}せる` };
}

export function conjugate(word: string, type: Verb["type"], form: FormKey): string {
  const p = parts(word, type);
  const base = p.te.slice(0, -1);
  const voiced = p.te.endsWith("で");
  switch (form) {
    case "polite": return `${p.i}ます`;
    case "negative": return `${p.a}ない`;
    case "past": return base + (voiced ? "だ" : "た");
    case "negativePast": return `${p.a}なかった`;
    case "te": return p.te;
    case "want": return `${p.i}たい`;
    case "can": return p.can;
    case "lets": return p.lets;
    case "if": return base + (voiced ? "だら" : "たら");
    case "passive": return p.passive;
    case "causative": return p.causative;
    case "doing": return `${p.te}る`;
    case "done": return base + (voiced ? "じゃった" : "ちゃった");
    case "must": return `${p.a}なきゃ`;
    case "ahead": return base + (voiced ? "どく" : "とく");
  }
}

/** Mixes up the two kinds of verb, the slip learners make most. */
function slip(verb: Verb, form: FormKey): string | null {
  if (verb.type === "5") return conjugate(verb.word, "1", form);
  // 食べれる for 食べられる is everywhere in speech, so it is not offered as a mistake.
  if (verb.type === "1" && form !== "can") return conjugate(verb.word, "5", form);
  return null;
}

export function verbStep(verb: Verb, form: FormKey, random = Math.random): ChoiceStep {
  const answer = conjugate(verb.word, verb.type, form);
  const slipped = slip(verb, form);
  const others = shuffle((Object.keys(FORMS) as FormKey[]).map((key) => conjugate(verb.word, verb.type, key)), random);
  // The passive and "can" look the same for る verbs, so repeats of the answer are left out.
  const wrong = [...new Set([...(slipped ? [slipped] : []), ...others])].filter((option) => option !== answer).slice(0, 3);
  const { name, rule } = FORMS[form];
  return {
    type: "choice",
    question: `Pick ${name}`,
    text: verb.word,
    clue: `${verb.reading}, ${verb.english}`,
    options: shuffle([answer, ...wrong], random),
    optionsAreJapanese: true,
    answer,
    reveal: `${verb.word} becomes ${answer} (${conjugate(verb.reading, verb.type, form)}). ${rule}`,
  };
}

const dropRa = (form: string) => form.replace(/られる$/, "れる");

/** The same question with the form to be typed. */
export function typedVerbStep(verb: Verb, form: FormKey): RecallStep {
  const japanese = conjugate(verb.word, verb.type, form);
  const reading = conjugate(verb.reading, verb.type, form);
  const { name, rule } = FORMS[form];
  return {
    type: "recall",
    question: `Type ${name}`,
    text: verb.word,
    clue: `${verb.reading}, ${verb.english}`,
    // Speech drops the ら from られる (食べれる), so that is right too.
    accept: [{ japanese, reading }, ...(form === "can" && (verb.type === "1" || verb.type === "kuru") ? [{ japanese: dropRa(japanese), reading: dropRa(reading) }] : [])],
    reveal: `${verb.word} becomes ${japanese} (${reading}). ${rule}`,
  };
}

export function verbRound<S = ChoiceStep>(verbs: Verb[], set: FormSet, count: number, random = Math.random, step: (verb: Verb, form: FormKey, random: () => number) => S = verbStep as never): S[] {
  const { forms } = FORM_SETS[set];
  const start = Math.floor(random() * forms.length);
  return shuffle(verbs, random).slice(0, count).map((verb, i) => step(verb, forms[(start + i) % forms.length], random));
}
