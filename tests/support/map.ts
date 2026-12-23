import { expect, type Page } from "@playwright/test";

/** Presses the little map above `x`. A long place shows only the part around Tama, so this can take a few presses. */
export async function pressMap(page: Page, x: number) {
  const map = page.locator("[data-map]");
  const tama = page.getByTestId("tama");
  for (let i = 0; i < 5; i++) {
    const [left, , seen] = (await map.getAttribute("viewBox"))!.split(" ").map(Number);
    const box = (await map.boundingBox())!;
    const inView = x > left + 8 && x < left + seen - 8;
    const at = inView ? x : x < left ? left + 12 : left + seen - 12;
    await map.click({ position: { x: (box.width * (at - left)) / seen, y: box.height / 2 } });
    if (inView) return;
    await expect(tama).not.toHaveAttribute("data-now", "stand");
    await expect(tama).toHaveAttribute("data-now", "stand", { timeout: 20_000 });
  }
  throw new Error(`Never got near ${x}`);
}
