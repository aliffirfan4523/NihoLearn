"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createOutbox, type FlushResult } from "@/lib/reviews/outbox";
import type { IncomingAnswer } from "@/lib/reviews/types";

const noStorage = { getItem: () => null, setItem: () => { throw new Error("No storage here"); }, removeItem: () => {} };

/** Why answers are still waiting, or null when all are saved. */
export type Unsaved = Exclude<FlushResult, "saved"> | null;

/** Not every phone says when it is back online, so also try now and then. */
const RETRY_MS = 8_000;

/** Saves answers as they are given, and sends any left over from an earlier visit. */
export function useOutbox(userId: string, onSaved?: () => void) {
  const outbox = useMemo(() => {
    let storage: Pick<Storage, "getItem" | "setItem" | "removeItem"> = noStorage;
    try {
      storage = window.localStorage;
    } catch {
      // Not in a browser, or storage is blocked: answers are kept in memory only.
    }
    return createOutbox(userId, storage);
  }, [userId]);
  const [unsaved, setUnsaved] = useState<Unsaved>(null);

  const flush = useCallback(async () => {
    const had = outbox.waiting() > 0;
    const result = await outbox.flush();
    setUnsaved(result === "saved" ? null : result);
    if (had && result === "saved") onSaved?.();
    return result;
  }, [outbox, onSaved]);

  useEffect(() => {
    void Promise.resolve().then(flush);
    window.addEventListener("online", flush);
    return () => window.removeEventListener("online", flush);
  }, [flush]);

  useEffect(() => {
    if (!unsaved) return;
    const timer = setInterval(flush, RETRY_MS);
    return () => clearInterval(timer);
  }, [unsaved, flush]);

  const save = useCallback((answer: Omit<IncomingAnswer, "clientId" | "answeredAt">) => {
    outbox.add({ ...answer, clientId: crypto.randomUUID(), answeredAt: new Date().toISOString() });
    void flush();
  }, [outbox, flush]);

  return { save, flush, unsaved };
}
