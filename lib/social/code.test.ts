import { describe, expect, it } from "vitest";
import { cleanCode, newCode, showCode } from "./code";

describe("friend codes", () => {
  it("are accepted as shown, typed small or with spaces", () => {
    const code = newCode();
    expect(cleanCode(showCode(code))).toBe(code);
    expect(cleanCode(` ${code.toLowerCase()} `)).toBe(code);
  });

  it("do not use letters that look alike", () => {
    expect(Array.from({ length: 200 }, newCode).join("")).not.toMatch(/[01OIL]/);
  });

  it("refuse anything else", () => {
    for (const value of ["", "ABC", "ABCDEFG0", "ABCDEFGHJ", "../../ab", 12345678, null]) expect(cleanCode(value)).toBeNull();
  });
});
