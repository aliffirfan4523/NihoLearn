// Answers wait here until the server has them, so a lost connection or a closed
// tab does not lose work. The server counts each clientId once.
import type { IncomingAnswer } from "./types";

type Storage = Pick<globalThis.Storage, "getItem" | "setItem" | "removeItem">;
/** Why answers are still waiting: no connection, or the server could not take them. */
export type FlushResult = "saved" | "offline" | "server";
type Send = (answers: IncomingAnswer[]) => Promise<Response>;

const BATCH = 50;

export const sendAnswers: Send = (answers) =>
  fetch("/api/reviews/answers", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ answers }),
    keepalive: answers.length < 5,
  });

export function createOutbox(userId: string, storage: Storage, send: Send = sendAnswers) {
  const key = `niholearn-answers-${userId}`;
  // Used when the browser refuses storage, as some private windows do.
  let fallback: IncomingAnswer[] = [];
  let sending: Promise<FlushResult> | null = null;

  function read(): IncomingAnswer[] {
    try {
      const saved: unknown = JSON.parse(storage.getItem(key) ?? "[]");
      return Array.isArray(saved) ? [...saved, ...fallback] : fallback;
    } catch {
      return fallback;
    }
  }

  function write(answers: IncomingAnswer[]) {
    try {
      if (answers.length === 0) storage.removeItem(key);
      else storage.setItem(key, JSON.stringify(answers));
      fallback = [];
    } catch {
      fallback = answers;
    }
  }

  async function sendAll(): Promise<FlushResult> {
    for (;;) {
      const batch = read().slice(0, BATCH);
      if (batch.length === 0) return "saved";
      let status: number;
      try {
        status = (await send(batch)).status;
      } catch {
        return "offline";
      }
      const refused = status >= 400 && status < 500 && status !== 401 && status !== 408 && status !== 429;
      if (status >= 300 && !refused) return "server";
      const done = new Set(batch.map((a) => a.clientId));
      write(read().filter((a) => !done.has(a.clientId)));
    }
  }

  return {
    add(answer: IncomingAnswer) {
      write([...read(), answer]);
    },
    waiting: () => read().length,
    /** Sends everything waiting. Safe to call at any time, any number of times. */
    flush() {
      sending ??= sendAll().finally(() => { sending = null; });
      return sending;
    },
  };
}

/** The outbox of a learner in this browser. Works without storage too: then answers are kept until the tab closes. */
export function openOutbox(userId: string) {
  let storage: Storage = { getItem: () => null, setItem: () => { throw new Error("No storage here"); }, removeItem: () => {} };
  try {
    storage = window.localStorage;
  } catch {
    // On the server, or the browser blocks storage.
  }
  return createOutbox(userId, storage);
}

export type Outbox = ReturnType<typeof createOutbox>;
