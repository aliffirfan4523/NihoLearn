import { describe, expect, it } from "vitest";
import { safePath } from "./safe-path";

const host = (next: unknown) => new URL(safePath(next), "https://niholearn.chiai.my/login").host;

describe("where a login link may send someone", () => {
  it("keeps a path on this site, with its question and place", () => {
    expect(safePath("/lesson")).toBe("/lesson");
    expect(safePath("/kanji?level=n4")).toBe("/kanji?level=n4");
    expect(safePath("/progress#week")).toBe("/progress#week");
  });

  it.each([
    "//evil.example",
    "/\\evil.example",
    "https://evil.example/lesson",
    "javascript:alert(1)",
    // Each of these tidies itself into an address that begins with two slashes.
    "/.//evil.example",
    "/..//evil.example",
    "/%2e//evil.example",
    "http://site.invalid//evil.example",
  ])("never leaves the site for %s", (next) => {
    expect(safePath(next)).toBe("/");
    expect(host(next)).toBe("niholearn.chiai.my");
  });

  it("goes home when there is no path", () => {
    expect(safePath(undefined)).toBe("/");
    expect(safePath(["/lesson", "/path"])).toBe("/");
  });
});
