import { expect, test } from "@playwright/test";
import n5 from "@/lib/data/kanji-strokes/n5.json";
import { kanaPaths } from "@/lib/strokes";
import { pathToPoints, resample } from "@/lib/strokes/geometry";
import { signUp } from "../support/account";
import { axeFailures } from "../support/axe";
import { drawWithFinger, drawWithMouse } from "../support/handwriting";

const strokesOf = (paths: string[]) => paths.map((d) => resample(pathToPoints(d), 12));

test.beforeEach(async ({ page }) => {
  await signUp(page.request);
});

test("a kanji and a kana are found by drawing them", async ({ page }, { project }) => {
  const draw = project.name === "phone" ? drawWithFinger : drawWithMouse;
  await page.goto("/practice?show=drills");
  await page.getByRole("link", { name: /^Draw to look up/ }).click();
  await expect(page.getByText("Draw one letter or kanji")).toBeVisible({ timeout: 20_000 });

  const square = page.getByRole("img", { name: "Drawing square" });
  const matches = page.getByRole("list", { name: "Matches" }).getByRole("link");
  for (const stroke of strokesOf(n5["語"])) await draw(page, square, stroke);
  await expect(matches.first()).toHaveAccessibleName(/^語, /);
  await expect(matches).toHaveCount(8);
  // On a phone they show above the menu, without scrolling.
  const menu = await page.getByRole("navigation", { name: "Main" }).last().boundingBox();
  const last = (await matches.last().boundingBox())!;
  if (project.name === "phone") expect(last.y + last.height).toBeLessThanOrEqual(menu!.y);
  expect(await axeFailures(page)).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);

  await matches.first().click();
  await expect(page).toHaveURL(/\/n5\/kanji\//);
  // The drawing is still there for another look.
  await page.goBack();
  await expect(matches.first()).toHaveAccessibleName(/^語, /);

  await page.getByRole("button", { name: "Clear" }).click();
  await expect(matches).toHaveCount(0);
  for (const stroke of strokesOf(kanaPaths["ぬ"])) await draw(page, square, stroke);
  await expect(matches.first()).toHaveAccessibleName("ぬ, nu");
});

test("nothing about the drawing is sent anywhere", async ({ page }) => {
  await page.goto("/draw");
  await expect(page.getByText("Draw one letter or kanji")).toBeVisible({ timeout: 20_000 });
  const sent: string[] = [];
  page.on("request", (request) => request.method() !== "GET" && sent.push(request.url()));
  const square = page.getByRole("img", { name: "Drawing square" });
  for (const stroke of strokesOf(n5["日"])) await drawWithMouse(page, square, stroke);
  await expect(page.getByRole("link", { name: /^日, / })).toBeVisible();
  expect(sent).toEqual([]);
});

test("a reader that does not load can be tried again", async ({ page }) => {
  await page.route("**/models/kanji.onnx*", (route) => route.abort());
  await page.goto("/draw");
  await expect(page.getByText("The handwriting reader did not load")).toBeVisible({ timeout: 20_000 });
  await page.unroute("**/models/kanji.onnx*");
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByText("Draw one letter or kanji")).toBeVisible({ timeout: 20_000 });
});
