import { describe, expect, it } from "vitest";
import { CHAPTERS } from "./chapters";
import { pathsOf } from "./write";

describe("the letters the story asks for", () => {
  it("each have stroke paths, so none is passed over", () => {
    const asked = CHAPTERS.flatMap((chapter) => chapter.steps.flatMap((step) => ("tasks" in step ? (step.tasks ?? []) : []))).flatMap((task) => (task.kind === "write" ? [...task.chars] : []));
    expect(asked.length).toBeGreaterThan(20);
    expect(asked.filter((c) => pathsOf(c).length === 0)).toEqual([]);
  });
});
