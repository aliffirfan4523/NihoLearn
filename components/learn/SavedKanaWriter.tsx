"use client";

import { useEffect, useMemo } from "react";
import { KanaWriter } from "@/components/trace/KanaWriter";
import { createOutbox } from "@/lib/reviews/outbox";
import { toAnswer } from "@/lib/practice/answers";

/** KanaWriter that saves each finished letter, now or when the connection is back. */
export function SavedKanaWriter({ userId, kanaId, character, romaji }: { userId: string; kanaId: string; character: string; romaji: string }) {
  const outbox = useMemo(() => (typeof window === "undefined" ? null : createOutbox(userId, window.localStorage)), [userId]);
  useEffect(() => void outbox?.flush(), [outbox]);

  return (
    <KanaWriter
      character={character}
      romaji={romaji}
      onComplete={(result) => {
        outbox?.add(toAnswer("kana", kanaId, result));
        void outbox?.flush();
      }}
    />
  );
}
