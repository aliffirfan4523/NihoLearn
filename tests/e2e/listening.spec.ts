import { expect, test, type Page } from "@playwright/test";
import { weatherOf } from "@/lib/street/sky";
import { talksOf } from "@/lib/street/talks/read";
import { signUp } from "../support/account";
import { pressMap } from "../support/map";
import { axeFailures } from "../support/axe";
import { openSettings } from "../support/settings";

const note = (page: Page) => page.locator("[data-note]");
const panel = (page: Page) => page.locator("[data-street-game]");
const balloon = (page: Page) => panel(page).locator("[data-balloon]");

async function walkOnMap(page: Page, x: number) {
  await expect(note(page)).toBeInViewport();
  await pressMap(page, x);
  await expect(page.getByTestId("tama")).toHaveAttribute("data-now", "stand", { timeout: 15_000 });
}
const allInView = async (page: Page) => {
  for (const button of await panel(page).getByRole("button").all()) await expect(button).toBeInViewport({ ratio: 1 });
  await expect(balloon(page)).toBeInViewport({ ratio: 1 });
};

// A sunny noon: granny only says "nice weather today" when it is one.
const SUNNY_NOON = Array.from({ length: 31 }, (_, i) => new Date(2027, 0, i + 1, 12)).find((date) => weatherOf(date) === "sunny")!;

test.beforeEach(async ({ page }) => {
  await signUp(page.request);
  await page.clock.setFixedTime(SUNNY_NOON);
  await page.addInitScript(() => localStorage.setItem("niholearn-street-tutorial", "done"));
});

const SIZES = {
  "as usual": null,
  "on a small phone": { width: 360, height: 640 },
  "sideways under the browser's bars": { width: 793, height: 226 },
};
for (const [how, size] of Object.entries(SIZES)) {
  test(`in listening mode words are heard before they are read, ${how}`, async ({ page, isMobile }) => {
    test.skip(!isMobile && size !== null, "Phones only");
    test.slow();
    if (size) await page.setViewportSize(size);
    await openSettings(page, "Sound");
    await page.getByRole("switch", { name: "Listening mode" }).click();
    await page.goto("/street");
    await walkOnMap(page, 77);

    // What is asked for is not written down.
    await expect(note(page).getByRole("button", { name: "Show the words" })).toBeInViewport({ ratio: 1 });
    await expect(note(page)).not.toContainText("ください");
    await page.keyboard.press("Enter");
    const job = page.locator("[data-job]");
    await expect(job.getByRole("button", { name: "Show the words" })).toBeInViewport({ ratio: 1 });
    await expect(job).not.toContainText("え");
    // Nothing in the top corner lies over the job: each of its buttons gets the tap meant for it.
    for (const button of await job.getByRole("button").all()) await button.click({ trial: true, timeout: 5000 });
    await job.getByRole("button", { name: "Show the words" }).click();
    await expect(job).toContainText("え");

    await job.getByRole("button", { name: /^Drop/ }).click();
    await page.keyboard.press("t");
    const line = talksOf("granny").find((talk) => talk.id === "the-weather")!.lines[0];
    await expect(balloon(page).getByRole("button", { name: "Show the words" })).toBeVisible();
    await expect(balloon(page)).not.toContainText(line.text.japanese);
    await allInView(page);
    expect(await axeFailures(page)).toEqual([]);
    // The microphone, the ear and the way out share one line.
    const tops = await Promise.all(["Speak your reply", "Listening mode", "Close"].map(async (name) => (await panel(page).getByRole("button", { name }).boundingBox())!.y));
    expect(new Set(tops.map(Math.round)).size).toBe(1);
    // Answering brings the words out.
    const reply = "answers" in line ? line.answers[0].reply : line.right;
    await panel(page).getByRole("list", { name: "Your reply" }).getByRole("button", { name: reply.japanese }).click();
    if (!("answers" in line)) await expect(balloon(page)).toContainText(line.text.english);
    await allInView(page);
    await panel(page).getByRole("button", { name: "Next" }).click();
    await expect(balloon(page).getByRole("button", { name: "Show the words" })).toBeVisible();
    // And it can be turned off in the middle of a talk.
    await panel(page).getByRole("button", { name: "Listening mode" }).click();
    await expect(balloon(page).getByRole("button", { name: "Show the words" })).toHaveCount(0);
    await allInView(page);
  });
}
