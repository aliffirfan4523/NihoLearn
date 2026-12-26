import { expect, test } from "@playwright/test";
import { signUp } from "../support/account";
import { axeFailures } from "../support/axe";

test("a learner makes a list, adds words, practises them and takes them away", async ({ page, browser }) => {
  await signUp(page.request);
  await page.goto("/practice?show=drills");
  await page.getByRole("link", { name: /Your word lists/ }).click();
  await page.getByLabel("Name of a new list").fill("Water things");
  await page.getByRole("button", { name: "Make the list" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Water things" })).toBeVisible();
  const list = page.url();

  await page.getByLabel("Find a word to add").fill("water");
  await page.getByRole("button", { name: "Search", exact: true }).click();
  const found = page.getByRole("region", { name: "Found" });
  await found.getByRole("button", { name: /^Add / }).first().click();
  const mine = page.getByRole("region", { name: "On this list" });
  await expect(mine.getByRole("listitem")).toHaveCount(1);
  await expect(found.getByRole("button", { name: /^Remove / })).toHaveCount(1);
  expect(await axeFailures(page)).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  await expect(page.locator(".bleed")).toHaveJSProperty("offsetWidth", await page.locator("main").evaluate((main) => (main as HTMLElement).clientWidth));
  await page.screenshot({ path: `test-results/pictures/list-${test.info().project.name}.png`, fullPage: true });

  const id = list.split("/words/")[1].split("?")[0];
  const file = await (await page.request.get(`/api/user/words?list=${id}`)).text();
  expect(file.trimEnd().split("\n")).toHaveLength(4);
  const data = (await (await page.request.get("/api/user/data")).json()) as { wordLists: { name: string; words: unknown[] }[] };
  expect(data.wordLists.map((l) => [l.name, l.words.length])).toEqual([["Water things", 1]]);

  // Nobody else can see it or change it.
  const other = await browser.newContext();
  const stranger = await other.newPage();
  await signUp(stranger.request);
  expect((await stranger.request.get(`/api/user/words?list=${id}`)).status()).toBe(404);
  expect((await stranger.request.delete(`/api/lists/${id}`)).status()).toBe(404);
  expect((await stranger.request.post(`/api/lists/${id}/words`, { data: { wordId: "nothing" } })).status()).toBe(404);
  await stranger.goto(`/words/${id}`);
  await expect(stranger.getByText("Water things")).toHaveCount(0);
  await other.close();

  await page.getByRole("link", { name: "Practise these" }).click();
  await expect(page.getByRole("heading", { name: "What does it mean?" })).toBeVisible();
  await expect(page.locator("button[data-key]")).toHaveCount(4);

  await page.goto(`/words/${id}`);
  await mine.getByRole("button", { name: /^Remove / }).click();
  await expect(mine.getByText("Nothing yet.")).toBeVisible();
  await page.getByRole("button", { name: "Delete this list" }).click();
  await page.getByRole("button", { name: "Yes, delete it" }).click();
  await expect(page.getByText("You have no lists yet.")).toBeVisible();
});
