import { expect, type Page } from "@playwright/test";

/** Tries each left tile against the right ones until every pair is found. */
export async function matchPairs(page: Page) {
  const left = page.locator('main button[data-side="japanese"]:not([aria-disabled])');
  const right = page.locator('main button[data-side="latin"]:not([aria-disabled])');
  while (await left.count()) {
    const before = await left.count();
    for (let i = 0; (await left.count()) === before; i++) {
      await left.first().click();
      await right.nth(i).click();
    }
  }
}

/** Gets through the mixed practice between tracing new letters and writing them from memory. */
export async function passDrills(page: Page) {
  const label = page.getByText(/^Practice \d+ of \d+$/);
  await label.waitFor();
  const next = page.getByRole("button", { name: "Next", exact: true });
  while (await label.isVisible()) {
    const now = (await label.textContent())!;
    const hear = page.getByRole("button", { name: "Hear it", exact: true });
    if (await page.getByRole("heading", { name: "Type how it sounds", exact: true }).isVisible()) {
      await page.getByRole("button", { name: "I don't know" }).click();
    } else if (await hear.isVisible()) {
      await hear.click();
      await page.getByRole("button", { name: "I had it" }).click();
    } else if (await page.getByRole("heading", { name: "Build the word you hear" }).isVisible()) {
      while (!(await next.isVisible())) await page.locator('main button[lang="ja"]:not([aria-label]):enabled').first().click();
    } else if (await page.getByRole("heading", { name: "Tap the pairs" }).isVisible()) {
      await matchPairs(page);
    } else if (await page.getByRole("heading", { name: "Read the word, type how it sounds" }).isVisible()) {
      await page.getByRole("button", { name: "I don't know" }).click();
    } else {
      await page.locator("main button[data-key]").first().click();
    }
    await next.click();
    await expect(page.getByText(now, { exact: true })).toHaveCount(0);
  }
}
