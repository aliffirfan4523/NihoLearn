import { expect, test } from "@playwright/test";
import { signUp } from "../support/account";

// A small phone with the browser's own bars showing, and the narrowest phone.
for (const [width, height] of [[375, 548], [320, 568]]) {
  test(`at ${width}x${height} the menu does not cover the lesson button`, async ({ page }, { project }) => {
    test.skip(project.name !== "phone", "Phone sizes only");
    await page.setViewportSize({ width, height });
    await signUp(page.request);
    await page.goto("/");
    const start = page.getByRole("link", { name: "Start today's lesson" });
    await expect(start).toBeInViewport({ ratio: 1 });
    await start.click({ trial: true });
    expect(await page.evaluate(() => scrollY)).toBe(0);
  });
}
