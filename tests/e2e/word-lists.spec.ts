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
  expect(await page.evaluate((width) => document.documentElement.scrollWidth - width, page.viewportSize()!.width)).toBeLessThanOrEqual(0);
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

test("words can be put on a list straight from a level's word page", async ({ page }) => {
  await signUp(page.request);
  await page.goto("/n5/vocabulary");
  await expect(page.getByLabel("Add words to")).toHaveCount(0);
  const { data } = (await (await page.request.post("/api/lists", { data: { name: "Trip" } })).json()) as { data: { id: string } };
  await page.goto("/n5/vocabulary");
  const rows = page.locator("main ul.board li");
  await expect(rows.first()).toBeVisible();
  await expect(page.getByRole("button", { name: /^Add / })).toHaveCount(0);

  await page.getByLabel("Add words to").selectOption({ label: "Trip" });
  await rows.first().getByRole("button", { name: /^Add / }).click();
  await expect(rows.first().getByRole("button", { name: /^Remove / })).toBeVisible();
  expect(await axeFailures(page)).toEqual([]);
  expect(await page.evaluate((width) => document.documentElement.scrollWidth - width, page.viewportSize()!.width)).toBeLessThanOrEqual(0);
  await page.screenshot({ path: `test-results/pictures/level-list-${test.info().project.name}.png` });

  // The chosen list stays chosen while searching and filtering.
  await page.getByRole("searchbox").fill("a");
  await page.getByRole("button", { name: "Search", exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`q=a.*list=${data.id}|list=${data.id}.*q=a`));
  await page.getByRole("link", { name: "Not started" }).click();
  await expect(page).toHaveURL(new RegExp(`list=${data.id}`));
  await expect(page.getByLabel("Add words to")).toHaveValue(data.id);

  await page.goto(`/words/${data.id}`);
  await expect(page.getByRole("region", { name: "On this list" }).getByRole("listitem")).toHaveCount(1);
});

test("a list can be practised from English to Japanese", async ({ page }) => {
  await signUp(page.request);
  const { data } = (await (await page.request.post("/api/lists", { data: { name: "Water" } })).json()) as { data: { id: string } };
  await page.goto(`/words/${data.id}?q=water`);
  await page.getByRole("region", { name: "Found" }).getByRole("button", { name: /^Add / }).first().click();
  await expect(page.getByRole("region", { name: "On this list" }).getByRole("listitem")).toHaveCount(1);
  await page.getByRole("link", { name: "Practise these" }).click();
  await expect(page.getByRole("heading", { name: "What does it mean?" })).toBeVisible();
  await page.getByRole("link", { name: "To Japanese" }).click();
  await expect(page.getByRole("heading", { name: "How do you say it in Japanese?" })).toBeVisible();
  await expect(page.locator("button[data-key]")).toHaveCount(4);
  expect(await axeFailures(page)).toEqual([]);
  expect(await page.evaluate((width) => document.documentElement.scrollWidth - width, page.viewportSize()!.width)).toBeLessThanOrEqual(0);
});

test("a list can be given another name", async ({ page, browser }) => {
  await signUp(page.request);
  const { data } = (await (await page.request.post("/api/lists", { data: { name: "Fod" } })).json()) as { data: { id: string } };
  await page.goto(`/words/${data.id}`);
  await page.getByRole("button", { name: "Rename" }).click();
  await page.getByLabel("New name").fill("Food");
  await page.getByRole("button", { name: "Save the name" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Food" })).toBeVisible();
  await expect(page.getByLabel("New name")).toHaveCount(0);
  expect(await axeFailures(page)).toEqual([]);

  expect((await page.request.patch(`/api/lists/${data.id}`, { data: { name: "  " } })).status()).toBe(400);
  const other = await browser.newContext();
  const stranger = await other.newPage();
  await signUp(stranger.request);
  expect((await stranger.request.patch(`/api/lists/${data.id}`, { data: { name: "Mine" } })).status()).toBe(404);
  await other.close();
  await page.reload();
  await expect(page.getByRole("heading", { level: 1, name: "Food" })).toBeVisible();
});

test("a search shows the word that means it first", async ({ page }) => {
  await signUp(page.request);
  const { data } = (await (await page.request.post("/api/lists", { data: { name: "Meals" } })).json()) as { data: { id: string } };
  await page.goto(`/words/${data.id}?q=eat`);
  await expect(page.getByRole("region", { name: "Found" }).getByRole("listitem").first()).toContainText("to eat");
  await page.goto("/n5/vocabulary?q=eat");
  await expect(page.locator("main ul.board li").first()).toContainText("to eat");
});

test("a word is found by how it sounds in Latin letters", async ({ page }) => {
  await signUp(page.request);
  await page.goto("/n5/vocabulary?q=taberu");
  await expect(page.getByText("食べる").first()).toBeVisible();
});
