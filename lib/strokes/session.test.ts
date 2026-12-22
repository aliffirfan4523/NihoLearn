import { describe, expect, test } from "vitest";
import { inkToPath } from "./ink";
import { referenceStrokes } from "./judge";
import { addStroke, canTrace, showStroke, startSession, toResult, type Session } from "./session";

const い = referenceStrokes("い");
const backwards = [...い[0]].reverse();
const draw = (session: Session, ...strokes: Parameters<typeof addStroke>[1][]) => strokes.reduce(addStroke, session);

test("only single kana with stroke data can be traced", () => {
  expect(["あ", "ン", "ぽ"].every(canTrace)).toBe(true);
  expect(["きゃ", "日", "", "a", "constructor"].some(canTrace)).toBe(false);
});

describe("tracing", () => {
  test("two right strokes finish い with no mistakes", () => {
    const done = draw(startSession("い", "trace"), い[0], い[1]);
    expect(done.status).toBe("done");
    expect(toResult(done)).toMatchObject({ character: "い", mode: "trace", passed: true, helpUsed: false, mistakes: [] });
    expect(toResult(done).ink).toHaveLength(2);
  });

  test("a mistake is explained, recorded, and leaves you on the same stroke", () => {
    const wrong = draw(startSession("い", "trace"), backwards);
    expect(wrong).toMatchObject({ status: "mistake", index: 0, mistakes: [{ stroke: 0, kind: "direction" }] });
    expect(wrong.message.title).toBe("Right line, wrong way");
    expect(draw(wrong, い[0])).toMatchObject({ status: "drawing", index: 1 });
  });

  test("order, direction and shape each get their own message", () => {
    const messages = [い[1], backwards, い[0].slice(0, 7)].map((ink) => draw(startSession("い", "trace"), ink).message);
    expect(new Set(messages.map((m) => m.title)).size).toBe(3);
    expect(new Set(messages.map((m) => m.text)).size).toBe(3);
  });

  test("an accidental tap changes nothing", () => {
    const start = startSession("い", "trace");
    expect(addStroke(start, [[50, 50], [51, 50]])).toBe(start);
    expect(addStroke(start, [])).toBe(start);
  });

  test("strokes after the end change nothing", () => {
    const done = draw(startSession("く", "trace"), referenceStrokes("く")[0]);
    expect(addStroke(done, referenceStrokes("く")[0])).toBe(done);
  });
});

describe("writing from memory", () => {
  test("does not show the letter it is asking for", () => {
    expect(startSession("あ", "memory", "a").message.text).toBe("Write a from memory. Stroke 1 of 3.");
    expect(startSession("あ", "memory").message.text).toBe("Write it from memory. Stroke 1 of 3.");
  });

  test("one slip still passes", () => {
    expect(toResult(draw(startSession("い", "memory"), backwards, い[0], い[1])).passed).toBe(true);
  });

  test("missing the same stroke twice does not pass", () => {
    expect(toResult(draw(startSession("い", "memory"), backwards, backwards, い[0], い[1])).passed).toBe(false);
  });

  test("the third miss shows the stroke, which counts as help", () => {
    const stuck = draw(startSession("い", "memory"), backwards, backwards, backwards);
    expect(stuck).toMatchObject({ revealed: true, helpUsed: true });
    const next = draw(stuck, い[0]);
    expect(next.revealed).toBe(false);
    expect(toResult(draw(next, い[1])).passed).toBe(false);
  });

  test("asking to be shown counts as help", () => {
    const shown = showStroke(startSession("い", "memory"));
    expect(shown).toMatchObject({ revealed: true, helpUsed: true });
    expect(toResult(draw(shown, い[0], い[1])).passed).toBe(false);
  });

  test("messages never mention a dot that isn't on screen", () => {
    const start = startSession("い", "memory");
    for (const session of [start, draw(start, い[1]), draw(start, backwards), draw(start, い[0].slice(0, 7))]) {
      expect(`${session.message.title} ${session.message.text}`).not.toMatch(/dot|pale/);
    }
  });
});

test("being shown a stroke while tracing doesn't stop you passing", () => {
  const shown = showStroke(startSession("い", "trace"));
  expect(toResult(draw(shown, い[0], い[1]))).toMatchObject({ passed: true, helpUsed: true });
});

test("stricter checking is fussier about shape, never about order or direction", () => {
  const bulging = (by: number) =>
    い[0].map(([x, y], i): [number, number] => [x + by * Math.sin((Math.PI * i) / 23), y]);
  const kinds = (ink: typeof backwards) =>
    (["relaxed", "standard", "strict"] as const).map(
      (strictness) => draw(startSession("い", "trace", "i", undefined, strictness), ink).mistakes[0]?.kind ?? "ok"
    );
  expect(kinds(bulging(20))).toEqual(["ok", "ok", "shape"]);
  expect(kinds(bulging(28))).toEqual(["ok", "shape", "shape"]);
  expect(kinds(backwards)).toEqual(["direction", "direction", "direction"]);
  expect(kinds(い[1])).toEqual(["order", "order", "order"]);
  expect(kinds(い[0])).toEqual(["ok", "ok", "ok"]);
});

test("other characters can bring their own stroke paths", () => {
  const paths = ["M20,30c20,0,40,0,60,0", "M20,70c20,0,40,0,60,0"];
  const session = startSession("二", "trace", "ni", paths);
  const done = draw(session, [[20, 30], [80, 30]], [[20, 70], [80, 70]]);
  expect(toResult(done)).toMatchObject({ character: "二", passed: true, mistakes: [] });
  expect(draw(session, [[20, 70], [80, 70]]).mistakes).toEqual([{ stroke: 0, kind: "order" }]);
});

test("the last message can say how the letter sounds", () => {
  const done = draw(startSession("い", "trace", "i"), い[0], い[1]);
  expect(done.message.text).toBe("You wrote い (i). Every stroke in order.");
});

test("ink becomes an SVG path", () => {
  expect(inkToPath([[1, 2], [3.14159, 4]])).toBe("M1 2L3.1 4");
  // Curves through the middle of each step, so a loop doesn't look like a polygon.
  expect(inkToPath([[0, 0], [10, 0], [10, 10], [0, 10]])).toBe("M0 0Q10 0 10 5Q10 10 5 10L0 10");
  expect(inkToPath([])).toBe("");
});
