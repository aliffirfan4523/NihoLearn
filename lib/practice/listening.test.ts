import { describe, expect, it } from "vitest";
import { HEARD_LEVELS, sentenceRound } from "./listening";

describe("hearing whole sentences", () => {
  it.each(HEARD_LEVELS)("gives ten %s questions, each with four meanings holding the right one", (level) => {
    for (let i = 0; i < 20; i++) {
      const steps = sentenceRound(level);
      expect(steps).toHaveLength(10);
      for (const step of steps) {
        expect(new Set(step.options).size).toBe(4);
        expect(step.options).toContain(step.answer);
        expect(step.sound).toBeTruthy();
      }
    }
  });
});
