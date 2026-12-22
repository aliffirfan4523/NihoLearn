// The quick reply game, without the drawing.
import { messages, type Message, type Said } from "./messages";
import { shuffle } from "./steps";

export const REPLIES = 8;

export type Kind = "natural" | "stiff" | "wrong";
export interface Turn {
  message: Message;
  choices: { kind: Kind; said: Said }[];
}

/** One stage's messages, or a mix of all of them. */
export function dealMessages(stage?: number, random = Math.random): Turn[] {
  const own = messages.filter((message) => message.stage === stage);
  return shuffle(own.length > 0 ? own : messages, random).slice(0, REPLIES).map((message) => ({
    message,
    choices: shuffle((["natural", "stiff", "wrong"] as const).map((kind) => ({ kind, said: message[kind] })), random),
  }));
}

export const VERDICT: Record<Kind, string> = {
  natural: "Sounds natural.",
  stiff: "Correct, but stiff.",
  wrong: "That does not fit.",
};
