import { expect, test } from "@playwright/test";
import { signUp } from "../support/account";

test.beforeEach(async ({ page }) => {
  await signUp(page.request);
  await page.addInitScript(() => localStorage.setItem("niholearn-street-tutorial", "done"));
});

// Someone at the right end of a room stands under the map, the purse and the music switch.
test("the note stays over someone who stands under the corner buttons", async ({ page }, info) => {
  if (info.project.name === "desktop") await page.setViewportSize({ width: 940, height: 710 });
  await page.goto("/street?place=konbini");
  const note = page.locator("[data-note]");
  // Off screen until the street is listening for keys.
  await expect(note).toBeInViewport();
  await expect(note).toContainText("The door");
  await page.keyboard.down("ArrowRight");
  await page.waitForFunction(() => document.querySelector("[data-note]")?.textContent?.includes("Satou"), undefined, { polling: "raf", timeout: 15_000 });
  await page.keyboard.up("ArrowRight");
  await expect(page.getByTestId("tama")).toHaveAttribute("data-now", "stand");
  await expect(async () => {
    const { off, covered } = await page.evaluate(() => {
      const note = document.querySelector<HTMLElement>("[data-note]")!;
      const box = note.getBoundingClientRect();
      const people = document.querySelectorAll(".walk-person");
      const host = people[people.length - 1].getBoundingClientRect();
      const tail = box.left + parseFloat(note.style.getPropertyValue("--tail"));
      const covered = [...document.querySelectorAll("[data-corner] > :not([data-column]), [data-column] > *")]
        .map((piece) => piece.getBoundingClientRect())
        .filter((r) => r.width && r.left < box.right && box.left < r.right && r.top < box.bottom && box.top < r.bottom).length;
      return { off: Math.abs(tail - (host.left + host.right) / 2), covered };
    });
    expect(off).toBeLessThan(12);
    expect(covered).toBe(0);
  }).toPass({ timeout: 5000 });
});
