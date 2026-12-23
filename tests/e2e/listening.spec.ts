import { expect, test, type Page } from "@playwright/test";
import { talksOf } from "@/lib/street/talks/read";
import { STREET } from "@/lib/street/street-map";
import { signUp } from "../support/account";
import { axeFailures } from "../support/axe";

const note = (page: Page) => page.locator("[data-note]");
const panel = (page: Page) => page.locator("[data-street-game]");
const balloon = (page: Page) => panel(page).locator("[data-balloon]");

async function walkOnMap(page: Page, x: number) {
  await expect(note(page)).toBeInViewport();
  const map = page.locator("[data-map]");
  const box = (await map.boundingBox())!;
  await map.click({ position: { x: (box.width * x) / STREET.width, y: box.height / 2 } });
  await expect(page.getByTestId("tama")).toHaveAttribute("data-now", "stand", { timeout: 15_000 });
}
const allInView = async (page: Page) => {
  for (const button of await panel(page).getByRole("button").all()) await expect(button).toBeInViewport({ ratio: 1 });
  await expect(balloon(page)).toBeInViewport({ ratio: 1 });
};

test.beforeEach(async ({ page }) => {
  await signUp(page.request);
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
    await page.goto("/settings");
    await page.getByRole("switch", { name: "Listening mode" }).click();
    await page.goto("/street");
    await walkOnMap(page, 77);

    // What is asked for is not written down.
    await expect(note(page).getByRole("button", { name: "Show the words" })).toBeInViewport({ ratio: 1 });
    await expect(note(page)).not.toContainText("ください");
    await page.screenshot({ path: `test-results/note-${test.info().project.name}-${page.viewportSize()!.height}.png` });
    await page.keyboard.press("Enter");
    const job = page.locator("[data-job]");
    await expect(job.getByRole("button", { name: "Show the words" })).toBeInViewport({ ratio: 1 });
    await expect(job).not.toContainText("え");
    await job.getByRole("button", { name: "Show the words" }).click();
    await expect(job).toContainText("え");

    await page.screenshot({ path: `test-results/job-${test.info().project.name}-${page.viewportSize()!.height}.png` });
    await job.getByRole("button", { name: /^Drop/ }).click();
    await page.keyboard.press("t");
    const line = talksOf("granny").find((talk) => talk.id === "the-weather")!.lines[0];
    await expect(balloon(page).getByRole("button", { name: "Show the words" })).toBeVisible();
    await expect(balloon(page)).not.toContainText(line.text.japanese);
    await page.screenshot({ path: `test-results/talk-${test.info().project.name}-${page.viewportSize()!.height}.png` });
    await allInView(page);
    expect(await axeFailures(page)).toEqual([]);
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
