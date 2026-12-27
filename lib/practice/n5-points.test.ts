import { describe, expect, it } from "vitest";
import { n5Grammar } from "@/lib/data/n5-grammar";
import { GAP, GAPS, pointRound } from "./n5-points";

describe("the N5 grammar quiz", () => {
  it("has a question for every example of every point", () => {
    for (const point of n5Grammar) {
      expect(GAPS[point.id], point.title).toHaveLength(point.examples.length);
      GAPS[point.id].forEach(([answer], i) => expect(point.examples[i].japanese).toContain(answer));
    }
  });

  it("asks ten, and filling the gap gives the example back", () => {
    const steps = pointRound();
    expect(steps).toHaveLength(10);
    for (const step of steps) {
      expect(new Set(step.options).size).toBe(4);
      expect(step.reveal.startsWith(step.text!.replace(GAP, step.answer))).toBe(true);
    }
  });
});
