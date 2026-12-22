import { expect, test, type Page } from "@playwright/test";
import { HOSTS } from "@/lib/street/neighbours";
import { sayPrice } from "@/lib/practice/till";
import { STREET } from "@/lib/street/street-map";
import { signUp } from "../support/account";
import { axeFailures } from "../support/axe";

const note = (page: Page) => page.locator("[data-note]");
const job = (page: Page) => page.getByRole("region", { name: "Your job" });

/** Holds a key until the note next to Tama says something. */
async function walkUntil(page: Page, key: "ArrowLeft" | "ArrowRight", text: string) {
  await expect(note(page)).toBeInViewport();
  await page.keyboard.down(key);
  await expect(note(page)).toContainText(text);
  await page.keyboard.up(key);
  await expect(page.getByTestId("tama")).toHaveAttribute("data-now", "stand");
}

async function walkOnMap(page: Page, x: number, text: string) {
  await expect(note(page)).toBeInViewport();
  const map = page.locator("[data-map]");
  const box = (await map.boundingBox())!;
  await map.click({ position: { x: (box.width * x) / STREET.width, y: box.height / 2 } });
  // From one end of the street to the other takes Tama about ten seconds.
  await expect(note(page)).toContainText(text, { timeout: 15_000 });
}

test.beforeEach(async ({ page }) => {
  await signUp(page.request);
  // The tutorial has its own tests.
  await page.addInitScript(() => localStorage.setItem("niholearn-street-tutorial", "done"));
});

test("a beginner takes a job, brings the wrong thing, then the right one", async ({ page }) => {
  await page.goto("/street");
  await walkOnMap(page, 77, "えを ください。");
  await expect(note(page)).toContainText("says the old lady");
  await note(page).getByRole("button", { name: "Yes" }).click();
  await expect(job(page)).toContainText("It is in your house.");
  await expect(job(page)).not.toContainText("picture");
  await job(page).getByRole("button", { name: "Hint" }).click();
  await expect(job(page)).toContainText("It means picture.");
  await expect(job(page)).toBeInViewport({ ratio: 1 });
  expect(await axeFailures(page)).toEqual([]);

  // Someone else has to wait.
  await walkOnMap(page, 186, "You have a job to finish first.");

  // The job is still there after the page is opened again.
  await page.goto("/street?house=house");
  await expect(job(page)).toContainText("え");
  await walkUntil(page, "ArrowRight", "ao, blue");
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("carried")).toBeVisible();
  await expect(job(page)).toContainText("Take it to the old lady.");
  await expect(note(page)).toContainText("You have this one");

  await page.goto("/street");
  await walkOnMap(page, 77, "The old lady");
  await page.keyboard.press("Enter");
  await expect(note(page)).toContainText("Not this one.");
  await expect(note(page)).toContainText("You brought あお, blue.");
  await expect(page.getByTestId("carried")).toHaveCount(0);
  await page.keyboard.press("Enter");

  await page.goto("/street?house=house");
  await walkUntil(page, "ArrowRight", "e, picture");
  await page.keyboard.press("Enter");
  await page.goto("/street");
  await walkOnMap(page, 77, "The old lady");
  await page.keyboard.press("Enter");
  await expect(note(page)).toContainText("ありがとう！");
  await expect(note(page)).toContainText("え is picture.");
  await expect(job(page)).toHaveCount(0);
  await page.keyboard.press("Enter");
  await expect(note(page)).toContainText("says the old lady");
});

test("a job can be dropped, and people further on wait for more letters", async ({ page }) => {
  await page.goto("/street");
  await walkOnMap(page, 462, "Write かきくけこ from memory");
  await walkOnMap(page, 271, "あおを ください。");
  await page.keyboard.press("Enter");
  await job(page).getByRole("button", { name: "Drop this job" }).click();
  await expect(job(page)).toHaveCount(0);
  await expect(note(page)).toContainText("あおを ください。");
});

const SIZES = {
  "as usual": null,
  "on a small phone": { width: 360, height: 640 },
  "sideways under the browser's bars": { width: 793, height: 226 },
};
for (const [how, size] of Object.entries(SIZES)) {
  test(`the games in the houses fit and can be finished, ${how}`, async ({ page, isMobile }) => {
    test.skip(!isMobile && size !== null, "Phones only");
    if (size) await page.setViewportSize(size);
    const allInView = async () => {
      for (const button of await page.locator("[data-street-game]").getByRole("button").all()) await expect(button).toBeInViewport({ ratio: 1 });
    };

    await page.goto("/street?house=sushi");
    await walkUntil(page, "ArrowRight", "いらっしゃいませ！");
    await page.keyboard.press("Enter");
    const till = page.getByRole("group", { name: "the sushi seller" });
    for (let turn = 1; turn <= 3; turn++) {
      await expect(till).toContainText(`${turn} of 3`);
      const kana = till.getByRole("button", { name: "Show Kana" });
      // Without sound the price is written out by itself.
      await expect(kana.or(till.getByText(/えん$/))).toBeVisible();
      if (await kana.isVisible()) await kana.click({ timeout: 2000 }).catch(() => {});
      const said = await till.getByText(/えん$/).innerText();
      const price = [100, 200, 300, 400, 500, 600, 700, 800, 900].find((p) => sayPrice(p) === said)!;
      for (let left = turn === 3 ? 100 : price; left > 0; left -= 100) await till.getByRole("button", { name: "Put down 100 yen" }).click();
      await allInView();
      await till.getByRole("button", { name: "Pay" }).click();
      await expect(till).toContainText(`It was ${price} yen.`);
      await allInView();
      if (turn === 1) expect(await axeFailures(page)).toEqual([]);
      await till.getByRole("button", { name: turn === 3 ? "Finish" : "Next" }).click();
    }
    await expect(till).toContainText(/[23] of 3 right/);
    await allInView();
    await till.getByRole("button", { name: "Done" }).click();
    await expect(till).toHaveCount(0);

    await page.goto("/street?house=bath");
    await walkUntil(page, "ArrowRight", "Wants to talk with you.");
    await page.keyboard.press("Enter");
    const chat = page.getByRole("group", { name: "a neighbour" });
    const { polite: talk } = HOSTS.bath as Extract<(typeof HOSTS)["bath"], { game: "chat" }>;
    for (const [i, { text, right, wrong }] of talk.entries()) {
      await expect(chat.locator("[data-balloon]")).toContainText(text.japanese);
      await allInView();
      if (i === 0) expect(await axeFailures(page)).toEqual([]);
      const reply = i === 1 ? wrong[0] : right;
      await chat.getByRole("list", { name: "Your reply" }).getByRole("button", { name: reply.japanese }).click();
      await expect(chat).toContainText(i === 1 ? "That does not fit." : "That fits.");
      await allInView();
      await chat.getByRole("button", { name: i === 2 ? "Finish" : "Next" }).click();
    }
    await expect(chat).toContainText("2 of 3 right");
    await allInView();
    // Escape closes the game and leaves the street as it was.
    await page.keyboard.press("Escape");
    await expect(chat).toHaveCount(0);
    await expect(note(page)).toContainText("Wants to talk with you.");
  });
}

test("a job brings money and friendship", async ({ page }) => {
  await page.goto("/street");
  await expect(page.getByRole("button", { name: /^Your bag/ })).toContainText("300 yen");
  await walkOnMap(page, 77, "えを ください。");
  await page.keyboard.press("Enter");
  await page.goto("/street?house=house");
  await walkUntil(page, "ArrowRight", "e, picture");
  await page.keyboard.press("Enter");
  await page.goto("/street");
  await walkOnMap(page, 77, "The old lady");
  await page.keyboard.press("Enter");
  await expect(note(page)).toContainText("You earned 100 yen.");
  await expect(page.getByRole("button", { name: /^Your bag/ })).toContainText("400 yen");
});
