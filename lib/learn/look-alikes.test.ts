import { describe, expect, it } from "vitest";
import { lookAlikeStep } from "@/lib/practice/words";
import { lookAlikesOf } from "./look-alikes";

describe("look-alike kanji", () => {
  it("lists each double once and never the kanji itself", () => {
    expect(lookAlikesOf("右")).toEqual(["石", "若", "苦"]);
    const of = lookAlikesOf("間");
    expect(new Set(of).size).toBe(of.length);
    expect(of).not.toContain("間");
  });

  it("asks the kanji against its doubles", () => {
    const sign = (character: string, meaning: string) => ({ character, meaning });
    const step = lookAlikeStep(sign("右", "right"), [sign("石", "stone")], [sign("一", "one"), sign("二", "two"), sign("三", "three")]);
    expect(step.options).toHaveLength(4);
    expect(step.options).toContain("石");
    expect(step.answer).toBe("右");
    expect(step.reveal).toBe("右 means right. 石 means stone.");
  });
});
