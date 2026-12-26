import { describe, expect, it, vi } from "vitest";
import { tidyName } from "./lists";

vi.mock("@/lib/db", () => ({ prisma: {} }));

describe("the name of a word list", () => {
  it("is kept tidy, and refused when empty or too long", () => {
    expect(tidyName("  My   food \n words ")).toBe("My food words");
    expect([tidyName("   "), tidyName("a".repeat(41)), tidyName(7)]).toEqual([null, null, null]);
    expect(tidyName("あ".repeat(40))).toHaveLength(40);
  });
});
