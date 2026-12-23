import { expect, test } from "vitest";
import { nextPoint } from "@/lib/learn/next-point";
import type { Marked } from "@/lib/learn/status";

const list = (...marks: Marked[]) => marks.map((mark, i) => ({ id: String(i), mark }));

test("the next point is the first one not started, past the known and the half learned", () => {
  expect(nextPoint(list("mastered", "reviewing", "unlearned", "unlearned"))?.id).toBe("2");
});
test("after a point it goes on down the list, then back to the top", () => {
  const points = list("unlearned", "mastered", "unlearned");
  expect(nextPoint(points, "1")?.id).toBe("2");
  expect(nextPoint(points, "2")?.id).toBe("0");
});
test("with nothing left to start it returns to what is being learned, then to nothing", () => {
  expect(nextPoint(list("mastered", "reviewing"))?.id).toBe("1");
  expect(nextPoint(list("mastered", "mastered"))).toBeUndefined();
});
