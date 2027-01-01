import { expect, test } from "@playwright/test";
import { signUp } from "../support/account";

test("pages say how a browser may treat them", async ({ request }) => {
  const headers = (await request.get("/privacy")).headers();
  expect(headers["x-frame-options"]).toBe("SAMEORIGIN");
  expect(headers["content-security-policy"]).toContain("frame-ancestors 'self'");
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
  expect(headers["permissions-policy"]).toContain("microphone=(self)");
  expect(headers["x-powered-by"]).toBeUndefined();
});

test("a link to log in can't send a learner to another site", async ({ page, context }) => {
  const { email } = await signUp(page.request);
  await context.clearCookies({ name: /^sb-/ });
  await page.goto("/login?next=/.//example.org/lesson");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill("correct-horse");
  await page.getByRole("button", { name: "Log in", exact: true }).click();
  await expect(page).toHaveURL("/");
});

test("another site can't change anything with a learner's sign-in", async ({ request }) => {
  await signUp(request);
  const save = (origin?: string) => request.patch("/api/user/settings", { data: { dailyVocabGoal: 10 }, headers: origin ? { origin } : {} });
  expect((await save("https://evil.example")).status()).toBe(403);
  expect((await save("null")).status()).toBe(403);
  expect((await save()).status()).toBe(200);
  expect((await save(`http://localhost:${process.env.TEST_PORT ?? 3100}`)).status()).toBe(200);
});

test("one request can't ask for thousands of saves", async ({ request }) => {
  await signUp(request);
  const many = (one: object) => ({ data: { batch: Array.from({ length: 1001 }, () => one) } });
  for (const [route, one] of [
    ["kana", { kanaId: "x", status: "mastered" }],
    ["vocab", { wordId: "x", level: "N5", status: "mastered" }],
    ["kanji", { kanjiId: "x", level: "N5", status: "mastered" }],
    ["grammar", { grammarId: "x", level: "N5", status: "mastered" }],
  ] as const) {
    expect((await request.post(`/api/${route}`, many(one))).status(), route).toBe(400);
  }
});

test("a save that fails doesn't describe the database", async ({ request }) => {
  await signUp(request);
  const response = await request.post("/api/kanji", { data: { kanjiId: "no such kanji", level: "N5", status: "mastered" } });
  expect(response.status()).toBe(500);
  expect((await response.json()).error).toBe("Failed to update kanji.");
});
