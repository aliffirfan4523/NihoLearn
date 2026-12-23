import { expect, test, type Page } from "@playwright/test";
import { orderSentences } from "../../lib/everyday/sentences";
import { signUp } from "../support/account";
import { axeFailures } from "../support/axe";

test.beforeEach(({ page }) => signUp(page.request));

/** Picks the first answer to every question, then reads the result. */
async function finishRound(page: Page, total: number) {
  for (let question = 1; question <= total; question++) {
    await expect(page.getByText(`${question} of ${total}`, { exact: true })).toBeVisible();
    await page.locator("main section button:enabled").first().click();
    await page.getByRole("button", { name: question === total ? "See how it went" : "Next", exact: true }).click();
  }
  await expect(page.getByRole("heading", { name: new RegExp(`^\\d+ of ${total} right$`) })).toBeVisible();
}

for (const path of [
  "/practice/everyday", "/practice/everyday?group=daily", "/practice/particles", "/practice/particles?level=n5",
  "/practice/conjugation", "/practice/conjugation?forms=basic", "/practice/kanji-quiz?level=n1", "/practice/kanji-quiz?level=n4&ask=reading", "/practice/vocabulary?level=n3&way=japanese",
]) {
  test(`${path} can be done from start to finish`, async ({ page }) => {
    await page.goto(path);
    await finishRound(page, 10);
    await page.getByRole("button", { name: "Go again" }).click();
    await expect(page.getByText("1 of 10", { exact: true })).toBeVisible();
  });
}

test("missed words can be added to the lessons", async ({ page }) => {
  await page.goto("/practice/vocabulary?level=n2");
  await finishRound(page, 10);
  const add = page.getByRole("button", { name: /^Add the .*you missed to your lessons$/ });
  await add.click();
  await expect(page.getByText("Added. They will come up in your daily lesson.")).toBeVisible();
  expect(await axeFailures(page)).toEqual([]);
});

test("a sentence can be built, and another right order is accepted", async ({ page }) => {
  await page.goto("/practice/sentence-scramble?level=n5");
  const clue = await page.locator("main section h2 + p").innerText();
  const { groups } = orderSentences.find((s) => s.english === clue)!;
  // The verb stays last. The groups before it may trade places.
  const order = [...groups.slice(0, -1).reverse(), groups.at(-1)!].flat();
  for (const tile of order) await page.getByRole("group", { name: "Words to use" }).getByRole("button", { name: tile, exact: true }).click();
  await page.getByRole("button", { name: "Check" }).click();
  await expect(page.getByText(/^Right\./)).toBeVisible();
  expect(await axeFailures(page)).toEqual([]);
});

test("the kana quiz uses only the rows that were picked", async ({ page }) => {
  await page.goto("/practice/kana-quiz");
  await page.getByRole("button", { name: "Katakana" }).click();
  await page.getByRole("button", { name: /^カ/ }).click();
  await expect(page.getByText("5 questions from 5 letters.")).toBeVisible();
  // Each row is named by its own first letter.
  await expect(page.getByRole("button", { name: /^タ ta$/ })).toBeVisible();
  await page.getByRole("button", { name: "Start" }).click();
  const letter = page.locator("main section p[lang=ja]");
  await expect(letter).toHaveText(/^[アイウエオ]$/);
  await finishRound(page, 5);
  await page.getByRole("button", { name: "Go again" }).click();
  await expect(page.getByRole("button", { name: "Start" })).toBeVisible();
});

test("falling words can be played, paused and lost", async ({ page }) => {
  await page.goto("/practice/falling-words");
  await page.getByRole("button", { name: "Start" }).click();
  const word = page.locator("main span[lang=ja]").first();
  await expect(word).toBeInViewport({ ratio: 1 });
  // Tama sits on the ground and leaves the sky free.
  expect((await page.locator("main svg[viewBox='-6 0 42 38']").boundingBox())!.width).toBeLessThan(80);
  await page.getByRole("button", { name: "Pause" }).click();
  await expect(page.getByText("Paused")).toBeVisible();
  await expect(page.getByRole("group", { name: /^Answer for/ }).getByRole("button").first()).toBeDisabled();
  expect(await axeFailures(page)).toEqual([]);
  await page.getByRole("button", { name: "Carry on" }).click();
  const done = page.getByRole("heading", { name: /^\d+ of \d+ right$/ });
  for (let i = 0; i < 60 && !(await done.isVisible()); i++) {
    await page.getByRole("group", { name: /^Answer for/ }).getByRole("button").first().click({ timeout: 2000 }).catch(() => {});
  }
  await expect(done).toBeVisible();
  await page.getByRole("button", { name: "Go again" }).click();
  await expect(page.getByRole("button", { name: "Start" })).toBeVisible();
});

test("a falling word can be typed", async ({ page }) => {
  await page.goto("/practice/falling-words");
  await page.getByRole("button", { name: "N5 words" }).click();
  await page.getByRole("button", { name: "Type the sound" }).click();
  await page.getByRole("button", { name: "Start" }).click();
  await expect(page.getByRole("textbox")).toBeFocused();
});

test("kanji can be searched by meaning, reading and character", async ({ page }) => {
  await page.goto("/n5/kanji");
  for (const text of ["water", "みず", "水"]) {
    await page.getByRole("searchbox").fill(text);
    await page.getByRole("button", { name: "Search" }).click();
    await expect(page).toHaveURL(new RegExp(encodeURIComponent(text)));
    await expect(page.locator('main a[href$="/kanji/水"], main a[href$="/kanji/%E6%B0%B4"]')).toBeVisible();
  }
});

test("an everyday point can be marked", async ({ page }) => {
  await page.goto("/everyday");
  const point = page.locator("article").first();
  await point.getByRole("button", { name: "Known", exact: true }).click();
  await expect(point.locator('[aria-pressed="true"], [aria-checked="true"]')).toBeVisible();
  await page.waitForLoadState("networkidle");
  await page.reload();
  await expect(point.getByRole("img", { name: "Known" })).toBeVisible();
  await point.getByRole("button").first().click();
  await expect(point.getByRole("button", { name: "Known", exact: true })).toHaveAttribute("aria-pressed", "true");
});
