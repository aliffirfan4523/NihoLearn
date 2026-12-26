import { expect, type Page } from "@playwright/test";

/** Gets through the mixed practice between tracing new letters and writing them from memory. */
export async function passDrills(page: Page) {
  const label = page.getByText(/^Practice \d+ of \d+$/);
  await label.waitFor();
  const next = page.getByRole("button", { name: "Next", exact: true });
  while (await label.isVisible()) {
    const now = (await label.textContent())!;
    const hear = page.getByRole("button", { name: "Hear it", exact: true });
    if (await page.getByRole("heading", { name: "Type how it sounds" }).isVisible()) {
      await page.getByRole("button", { name: "I don't know" }).click();
    } else if (await hear.isVisible()) {
      await hear.click();
      await page.getByRole("button", { name: "I had it" }).click();
    } else if (await page.getByRole("heading", { name: "Build the word you hear" }).isVisible()) {
      while (!(await next.isVisible())) await page.locator('main button[lang="ja"]:not([aria-label]):enabled').first().click();
    } else {
      await page.locator('main button[lang="ja"]').first().click();
    }
    await next.click();
    await expect(page.getByText(now, { exact: true })).toHaveCount(0);
  }
}
