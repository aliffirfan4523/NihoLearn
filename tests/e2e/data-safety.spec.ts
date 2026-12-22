import { expect, test } from "@playwright/test";
import { signUp } from "../support/account";

test("a learner cannot change shared kana", async ({ request, playwright, baseURL }) => {
  await signUp(request);
  const response = await request.patch("/api/kana/hira_a", {
    data: { character: "X", romaji: "hacked", status: "reviewing" },
  });
  expect(response.status()).toBe(400);

  const other = await playwright.request.newContext({ baseURL });
  await signUp(other);
  const { data } = await (await other.get("/api/kana?type=hiragana")).json();
  expect(data.find((kana: { id: string }) => kana.id === "hira_a")).toMatchObject({
    character: "あ",
    romaji: "a",
    status: "unlearned",
  });
});

test("a forged header cannot act as another account", async ({ request, playwright, baseURL }) => {
  await signUp(request, { name: "Real Owner" });
  const victim = await (await request.post("/api/kana", {
    data: { kanaId: "hira_a", status: "reviewing" },
  })).json();
  const forged = {
    "x-user-id": victim.data.userId,
    "x-user-email": "attacker@example.test",
    "x-user-name": "Attacker",
    "x-user-profile-completed": "true",
  };

  const stranger = await playwright.request.newContext({ baseURL, extraHTTPHeaders: forged });
  expect((await stranger.get("/api/kana")).status()).toBe(401);
  // Paths that look like images skip the proxy, so the route itself must refuse.
  const skipped = await stranger.patch("/api/kana/hira_a.png", { data: { status: "mastered" } });
  expect(skipped.status()).toBe(401);
  await stranger.get("/login");

  const settings = await request.get("/profile");
  const html = await settings.text();
  expect(html).toContain("Real Owner");
  expect(html).not.toContain("Attacker");
});

test("a made-up session cookie is refused", async ({ playwright, baseURL }) => {
  const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");
  const token = `${encode({ alg: "HS256", typ: "JWT" })}.${encode({
    sub: crypto.randomUUID(),
    exp: Math.floor(Date.now() / 1000) + 3600,
    email: "forged@example.test",
  })}.${Buffer.from("not a signature").toString("base64url")}`;
  const cookie = `base64-${encode({
    access_token: token,
    refresh_token: "none",
    expires_at: Math.floor(Date.now() / 1000) + 3600,
    token_type: "bearer",
    user: {},
  })}`;
  const forged = await playwright.request.newContext({
    baseURL,
    extraHTTPHeaders: { cookie: `sb-localhost-auth-token=${cookie}` },
  });
  expect((await forged.get("/api/kana")).status()).toBe(401);
});
