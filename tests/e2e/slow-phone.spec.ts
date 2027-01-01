import { expect, test } from "@playwright/test";
import { signUp } from "../support/account";
import { pressMap } from "../support/map";

test("on a slow phone Tama still comes to a stop where the map was pressed", async ({ page }) => {
  await signUp(page.request);
  await page.addInitScript(() => {
    localStorage.setItem("niholearn-street-tutorial", "done");
    // About eleven frames a second, as a struggling phone draws.
    window.requestAnimationFrame = (run) => window.setTimeout(() => run(performance.now()), 90);
    window.cancelAnimationFrame = (id) => window.clearTimeout(id);
  });
  await page.goto("/street");
  await expect(page.locator("[data-note]")).toBeInViewport();
  const tama = page.getByTestId("tama");
  for (const x of [120, 160, 140, 175]) {
    await pressMap(page, x);
    await expect(tama).toHaveAttribute("data-now", "stand", { timeout: 15_000 });
  }
});
