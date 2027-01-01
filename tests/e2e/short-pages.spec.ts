import { expect, test } from "@playwright/test";
import { signUp } from "../support/account";

// Aliff: new pages kept needing a long scroll. How many small phone screens each of these may be.
const LONGEST: [path: string, screens: number][] = [
  ["/stories", 5.5],
  ["/path", 4.5],
  ["/n5/vocabulary", 4.5],
  ["/everyday", 4.5],
  ["/settings", 1.5],
  ["/whats-new", 4],
  ["/kana", 3],
  ["/kana/katakana", 3],
  ["/stories/songs", 3],
];

test.use({ viewport: { width: 360, height: 640 } });

for (const [path, screens] of LONGEST) {
  test(`${path} is at most ${screens} phone screens long`, async ({ page }, { project }) => {
    test.skip(project.name !== "phone", "phones only");
    await signUp(page.request);
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    // Parts that are drawn only when near would be counted by a guess.
    await page.addStyleTag({ content: ".when-near { content-visibility: visible !important }" });
    const long = await page.evaluate(() => document.documentElement.scrollHeight / innerHeight);
    expect(long).toBeLessThanOrEqual(screens);
  });
}
