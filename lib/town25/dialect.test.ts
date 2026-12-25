import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { DIALECT, dialectNote } from "./dialect";

const source = (readdirSync(__dirname, { recursive: true }) as string[])
  .filter((f) => f.endsWith(".ts") && !f.startsWith("dialect"))
  .map((f) => readFileSync(join(__dirname, f), "utf8"))
  .join("\n");

describe("regional speech", () => {
  it("every note belongs to a line in the town", () => {
    expect(Object.keys(DIALECT).filter((ja) => !source.includes(`"${ja}"`))).toEqual([]);
  });
  it("shows the standard form, in Japanese alone when meanings are off", () => {
    expect(dialectNote("おおきに！", true)).toBe("Osaka dialect · standard: ありがとう！");
    expect(dialectNote("おおきに！", false)).toBe("おおさかべん → ありがとう！");
    expect(dialectNote("こんにちは。", true)).toBe("");
  });
});
