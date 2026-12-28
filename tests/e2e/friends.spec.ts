import { expect, test, type APIRequestContext } from "@playwright/test";
import { signUp } from "../support/account";
import { axeFailures } from "../support/axe";

const codeOf = async (page: import("@playwright/test").Page) => {
  await page.goto("/friends");
  return (await page.locator("[data-code]").innerText()).trim();
};
const ask = (request: APIRequestContext, code: string) => request.post("/api/friends", { data: { code } });

test("two learners become friends, visit, and stop", async ({ page, browser, baseURL }) => {
  const other = await browser.newContext({ baseURL });
  const friend = await other.newPage();
  await signUp(page.request, { name: "Aki" });
  const { email } = await signUp(friend.request, { name: "Mika" });
  const code = await codeOf(friend);

  await page.goto("/friends");
  await page.getByLabel("Your friend's code").fill(code.toLowerCase());
  await page.getByRole("button", { name: "Send request" }).click();
  await expect(page.getByText("Request sent to Mika.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Cancel your request to Mika" })).toBeVisible();

  await friend.goto("/profile");
  await expect(friend.getByText("1 friend request waiting for you.")).toBeVisible();
  await friend.goto("/friends");
  expect(await axeFailures(friend)).toEqual([]);
  await friend.getByRole("button", { name: "Accept Aki" }).click();
  await expect(friend.getByRole("link", { name: /Aki/ })).toBeVisible();

  await page.goto("/friends");
  await page.getByRole("link", { name: /Mika/ }).click();
  await expect(page.getByRole("heading", { name: "Visiting Mika" })).toBeVisible();
  await expect(page.getByRole("img", { name: /Mika's Tama house/ })).toBeVisible();
  await expect(page.locator("body")).not.toContainText(email);
  expect(await axeFailures(page)).toEqual([]);

  const visit = new URL(page.url()).pathname;
  await page.getByRole("button", { name: "Remove friend" }).click();
  await page.getByRole("button", { name: "Yes, remove" }).click();
  await page.waitForURL("**/friends");
  await expect(page.getByText("No friends yet.")).toBeVisible();
  expect((await page.request.get(visit)).status()).toBe(404);
  await other.close();
});

test("only the two people in a friendship can touch it, and only the one asked can accept", async ({ page, playwright, baseURL }) => {
  const [mika, stranger, visitor] = await Promise.all([1, 2, 3].map(() => playwright.request.newContext({ baseURL })));
  await signUp(page.request, { name: "Aki" });
  await signUp(mika, { name: "Mika" });
  await signUp(stranger, { name: "Stranger" });
  await page.goto("/friends");
  const own = await page.locator("[data-code]").innerText();
  expect((await ask(page.request, own)).status()).toBe(400);
  expect((await ask(page.request, "ZZZZ-ZZZZ")).status()).toBe(404);
  expect((await ask(mika, own)).status()).toBe(200);
  expect((await ask(mika, own)).status()).toBe(409);
  await page.goto("/friends");
  await page.getByRole("button", { name: "Accept Mika" }).waitFor();

  // Ids never reach the other person's page as something to type, so read it from the test database.
  const { PrismaClient } = await import("@prisma/client");
  const db = new PrismaClient({ datasourceUrl: process.env.TEST_DATABASE_URL ?? "postgresql://lab:lab@localhost:5432/niho" });
  const { id } = await db.friendship.findFirstOrThrow({ where: { from: { name: "Mika" }, to: { name: "Aki" } }, orderBy: { createdAt: "desc" } });
  await db.$disconnect();

  expect((await mika.patch(`/api/friends/${id}`)).status()).toBe(404);
  expect((await stranger.patch(`/api/friends/${id}`)).status()).toBe(404);
  expect((await stranger.delete(`/api/friends/${id}`)).status()).toBe(404);
  expect((await stranger.get(`/friends/${id}`)).status()).toBe(404);
  // Not accepted yet, so there is nothing to visit.
  expect((await mika.get(`/friends/${id}`)).status()).toBe(404);
  expect((await visitor.patch(`/api/friends/${id}`)).status()).toBe(401);
  expect((await visitor.post("/api/friends", { data: { code: own } })).status()).toBe(401);
  expect((await visitor.patch("/api/friends/sharing", { data: { isPublic: true } })).status()).toBe(401);
  expect((await page.request.patch(`/api/friends/${id}`)).status()).toBe(200);
  expect((await mika.get(`/friends/${id}`)).status()).toBe(200);

  const download = await (await page.request.get("/api/user/data")).json();
  expect(download.social.friends).toEqual(["Mika"]);
});

test("the public link is off until turned on, and ends with a new code", async ({ page, browser, baseURL }) => {
  const { email } = await signUp(page.request, { name: "Aki" });
  const signedOut = await browser.newContext({ baseURL });
  const visitor = await signedOut.newPage();
  const code = (await codeOf(page)).replace("-", "");
  expect((await visitor.request.get(`/u/${code}`)).status()).toBe(404);

  await page.getByRole("switch", { name: "Public link" }).click();
  await expect(page.getByText("Anyone with the link can see your profile.")).toBeVisible();
  await visitor.goto(`/u/${code}`);
  await expect(visitor.getByRole("heading", { level: 1, name: "Aki" })).toBeVisible();
  await expect(visitor.locator("body")).not.toContainText(email);
  await expect(visitor.getByText("yen")).toHaveCount(0);
  expect(await axeFailures(visitor)).toEqual([]);
  expect(await visitor.evaluate((width) => document.documentElement.scrollWidth <= width, visitor.viewportSize()!.width)).toBe(true);

  await page.getByRole("button", { name: "Get a new code" }).click();
  await page.getByRole("button", { name: "Yes, new code" }).click();
  await expect(page.locator("[data-code]")).not.toHaveText(`${code.slice(0, 4)}-${code.slice(4)}`);
  expect((await visitor.request.get(`/u/${code}`)).status()).toBe(404);
  await signedOut.close();
});
