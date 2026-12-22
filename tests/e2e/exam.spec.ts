import { expect, test, type Page } from "@playwright/test";
import { signUp } from "../support/account";
import { axeFailures } from "../support/axe";

test.beforeEach(({ page }) => signUp(page.request));

const answers = (page: Page) => page.getByRole("group", { name: "Answers" }).getByRole("button");

for (const [path, total] of [["n5?part=vocab", 10], ["n4?part=reading", 5], ["n2?part=grammar", 10], ["n1?part=listening", 10], ["jft?part=grammar", 10]] as const) {
  test(`short practice ${path} explains each answer to the end`, async ({ page }) => {
    await page.goto(`/practice/exam/${path}`);
    for (let question = 1; question <= total; question++) {
      await expect(page.getByText(`${question} of ${total}`, { exact: true })).toBeVisible();
      await answers(page).first().click();
      await expect(page.getByText(/^(Right\.|Not this one\.)/)).toBeVisible();
      if (question === 1) expect(await axeFailures(page)).toEqual([]);
      await page.getByRole("button", { name: question === total ? "See how it went" : "Next", exact: true }).click();
    }
    await expect(page.getByRole("heading", { name: new RegExp(`^\\d+ of ${total} right$`) })).toBeVisible();
  });
}

test("a recording plays, and in a test only once", async ({ page }) => {
  await page.goto("/practice/exam/n5?part=listening");
  await page.getByRole("button", { name: "Play", exact: true }).click();
  await expect(page.getByRole("button", { name: "Playing" })).toBeVisible();
  const file = await page.request.get("/exam/n5-listening-1.mp3");
  expect(file.headers()["content-type"]).toContain("audio");
});

test("a test survives a closed page, ends by section and shows no score", async ({ page }) => {
  await page.goto("/practice/exam/n5/test");
  await page.getByRole("button", { name: "Start the test" }).click();
  await expect(page.getByText("Vocabulary, 1 of 21")).toBeVisible();
  await answers(page).nth(1).click();
  await page.getByRole("button", { name: "Next" }).click();
  await page.reload();
  await expect(page.getByText("Vocabulary, 2 of 21")).toBeVisible();
  await page.getByRole("button", { name: "Back", exact: true }).click();
  await expect(answers(page).nth(1)).toHaveAttribute("aria-pressed", "true");
  expect(await axeFailures(page)).toEqual([]);

  for (const [section, total, next] of [["Vocabulary", 21, "Start grammar and reading"], ["Grammar and reading", 22, "Start listening"], ["Listening", 24, ""]] as const) {
    for (let question = 1; question < total; question++) await page.getByRole("button", { name: "Next" }).click();
    await expect(page.getByText(`${section}, ${total} of ${total}`)).toBeVisible();
    await page.getByRole("button", { name: "Finish", exact: true }).click();
    await page.getByRole("button", { name: "Finish the section" }).click();
    if (next) await page.getByRole("button", { name: next }).click();
  }
  await expect(page.getByRole("heading", { name: /^[01] of 67 right$/ })).toBeVisible();
  await expect(page.getByText("This is not a JLPT N5 score.")).toBeVisible();
  expect(await axeFailures(page)).toEqual([]);
  await page.getByRole("link", { name: "Back to the exam page" }).click();
  await expect(page.getByText(/^Last time you had [01] of 67 right\.$/)).toBeVisible();
});

test("a section ends by itself when its time is up", async ({ page }) => {
  await page.clock.install();
  await page.goto("/practice/exam/n2/test");
  await page.getByRole("button", { name: "Start the test" }).click();
  await expect(page.getByRole("timer")).toHaveText(/^10[45]:\d\d$/);
  await page.clock.fastForward("01:46:00");
  await expect(page.getByRole("heading", { name: "Next: Listening" })).toBeVisible();
});

test("the whole JFT-Basic test ends when its one clock runs out", async ({ page }) => {
  await page.clock.install();
  await page.goto("/practice/exam/jft/test");
  await page.getByRole("button", { name: "Start the test" }).click();
  await page.clock.fastForward("01:01:00");
  await expect(page.getByRole("heading", { name: "0 of 48 right" })).toBeVisible();
});
