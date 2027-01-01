import { expect, test } from "@playwright/test";
import { signUp } from "../support/account";
import { axeFailures } from "../support/axe";

test("a learner pastes Japanese, taps a word and adds it to their reviews", async ({ page }) => {
  await signUp(page.request);
  await page.goto("/practice?show=drills");
  await page.getByRole("link", { name: /Read your own text/ }).click();
  await page.getByLabel("Japanese to read").fill("水を飲みました。\nとても美味しいです。");
  await page.getByRole("button", { name: "Read it" }).click();
  const text = page.getByRole("region", { name: "Your text" });
  await expect(text).toContainText("some can be wrong");
  await expect(text.locator("rt").first()).toHaveText("みず");
  await text.getByRole("button", { name: "飲み", exact: true }).click();
  const card = page.getByRole("region", { name: "Word" });
  await expect(card).toContainText("飲む");
  await expect(card).toContainText(/drink/i);
  await card.getByRole("button", { name: "Add to my reviews" }).click();
  await expect(card.getByText("In your reviews")).toBeVisible();
  expect(await axeFailures(page)).toEqual([]);
  expect(await page.evaluate((width) => document.documentElement.scrollWidth - width, page.viewportSize()!.width)).toBeLessThanOrEqual(0);
  await page.screenshot({ path: `test-results/pictures/read-${test.info().project.name}.png` });

  expect((await page.request.post("/api/read", { data: { text: "only English" } })).status()).toBe(400);
});

test("a visitor cannot use it", async ({ request }) => {
  expect((await request.post("/api/read", { data: { text: "水" } })).status()).toBe(401);
});

test("a word can be put on a list from the word box", async ({ page }) => {
  await signUp(page.request);
  const { data } = (await (await page.request.post("/api/lists", { data: { name: "Drinks" } })).json()) as { data: { id: string } };
  await page.goto("/read");
  await page.getByLabel("Japanese to read").fill("水を飲みます。");
  await page.getByRole("button", { name: "Read it" }).click();
  await page.getByRole("button", { name: "水", exact: true }).click();
  const card = page.getByRole("region", { name: "Word" });
  await card.getByLabel("Put it on a list").selectOption({ label: "Drinks" });
  await expect(card.getByText("On Drinks.")).toBeVisible();
  await page.setViewportSize({ width: 360, height: 640 });
  await page.screenshot({ path: `test-results/pictures/read-list-${test.info().project.name}.png` });
  expect(await axeFailures(page)).toEqual([]);
  expect(await page.evaluate((width) => document.documentElement.scrollWidth - width, page.viewportSize()!.width)).toBeLessThanOrEqual(0);
  await page.goto(`/words/${data.id}`);
  await expect(page.getByRole("region", { name: "On this list" }).getByRole("listitem")).toContainText("みず");
});
