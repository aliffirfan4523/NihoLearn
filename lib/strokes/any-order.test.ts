import { describe, expect, it } from "vitest";
import type { Point } from "./geometry";
import type { TraceMode } from "./judge";
import { kanaPaths } from "./kana-paths";
import { addStroke, startSession, toResult, type Session } from "./session";
import { referenceStrokes } from "./judge";
import { checkStroke } from "@/lib/practice/missing";

const strokes = (c: string) => referenceStrokes(c);
const start = (c: string, mode: TraceMode, anyOrder = true) => startSession(c, mode, undefined, undefined, "relaxed", anyOrder);
const write = (session: Session, lines: Point[][]) => lines.reduce(addStroke, session);
const backwards = (line: Point[]) => [...line].reverse();

describe("any stroke order", () => {
  it.each(["trace", "memory"] as const)("accepts each kana written last stroke first and backwards (%s)", (mode) => {
    const failed = Object.keys(kanaPaths).filter((c) => {
      const end = write(start(c, mode), [...strokes(c)].reverse().map(backwards));
      return !toResult(end).passed || end.mistakes.length > 0;
    });
    expect(failed).toEqual([]);
  });

  it("is off unless asked for", () => {
    const session = write(start("き", "trace", false), [strokes("き")[2]]);
    expect(session.mistakes).toEqual([{ stroke: 0, kind: "order" }]);
  });

  it("refuses a line that is no part of the letter", () => {
    const session = write(start("い", "trace"), [[[5, 100], [100, 5]]]);
    expect(session.index).toBe(0);
    expect(session.status).toBe("mistake");
  });

  it("does not take the same stroke twice", () => {
    const [first] = strokes("い");
    const session = write(start("い", "trace"), [first, first]);
    expect(session.index).toBe(1);
    expect(session.status).toBe("mistake");
  });

  it("guides the first stroke that is still missing", () => {
    expect(write(start("き", "trace"), [strokes("き")[1]]).left).toEqual([0, 2, 3]);
    expect(write(start("き", "trace", false), [strokes("き")[0]]).left).toEqual([1, 2, 3]);
  });

  it("does not speak of order once the letter is done", () => {
    expect(write(start("い", "trace"), strokes("い")).message.text).toBe("You wrote い. Every stroke is right.");
  });
});

describe("the missing stroke game", () => {
  it("takes the stroke either way only when any order is chosen", () => {
    const puzzle = { character: "い", romaji: "i", gone: 0 };
    const line = backwards(strokes("い")[0]);
    expect(checkStroke(puzzle, line, "relaxed")).toMatchObject({ title: "Right line, wrong way" });
    expect(checkStroke(puzzle, line, "relaxed", true)).toBeNull();
  });
});
