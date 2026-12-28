import type { Locator, Page } from "@playwright/test";
import type { Point } from "@/lib/strokes";

async function toScreen(square: Locator, stroke: Point[]) {
  await square.scrollIntoViewIfNeeded();
  const box = (await square.boundingBox())!;
  return stroke.map(([x, y]) => ({ x: box.x + (x / 109) * box.width, y: box.y + (y / 109) * box.height }));
}

export async function drawWithMouse(page: Page, square: Locator, stroke: Point[]) {
  const [first, ...rest] = await toScreen(square, stroke);
  await page.mouse.move(first.x, first.y);
  await page.mouse.down();
  for (const point of rest) await page.mouse.move(point.x, point.y);
  await page.mouse.up();
}

/** Real touch events, so scrolling and gesture handling behave as on a phone. Only Chromium can send them. */
export async function drawWithFinger(page: Page, square: Locator, stroke: Point[]) {
  if (page.context().browser()?.browserType().name() !== "chromium") return drawWithMouse(page, square, stroke);
  const [first, ...rest] = await toScreen(square, stroke);
  const client = await page.context().newCDPSession(page);
  await client.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [first] });
  for (const point of rest) await client.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [point] });
  await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await client.detach();
}
