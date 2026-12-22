import type { IncomingAnswer } from "@/lib/reviews/types";
import type { TraceResult } from "@/lib/strokes";

/** A finished writing square, in the shape /api/reviews/answers takes. */
export function toAnswer(kind: IncomingAnswer["kind"], itemId: string, result: TraceResult): IncomingAnswer {
  return {
    clientId: crypto.randomUUID(),
    kind,
    itemId,
    mode: result.mode === "memory" ? "write" : "trace",
    correct: result.passed,
    answeredAt: new Date().toISOString(),
    mistake: result.mistakes[0]?.kind,
    ink: result.ink,
  };
}
