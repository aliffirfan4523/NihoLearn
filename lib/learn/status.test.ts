import { describe, expect, it } from "vitest";
import { countStatuses, describeCount, learnStatus } from "./status";

describe("learnStatus", () => {
  it("needs three different days to call something known", () => {
    expect(learnStatus({ daysRecalled: 2, inReview: true })).toBe("learning");
    expect(learnStatus({ daysRecalled: 3, inReview: true })).toBe("known");
  });

  it("respects what the learner marked by hand", () => {
    expect(learnStatus({ marked: "mastered" })).toBe("known");
    expect(learnStatus({ marked: "reviewing" })).toBe("learning");
  });

  it("starts as new", () => {
    expect(learnStatus({})).toBe("new");
  });
});

it("describes a count in words", () => {
  expect(describeCount(countStatuses(["known", "learning", "new", "new"]))).toBe("1 known, 1 learning, 2 to go");
});
