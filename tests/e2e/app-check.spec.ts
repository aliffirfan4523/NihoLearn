import { expect, test } from "@playwright/test";
import { signUp } from "../support/account";

test("a brand-new account can open many pages at the same moment", async ({ playwright, baseURL }) => {
  for (let account = 0; account < 8; account++) {
    const request = await playwright.request.newContext({ baseURL });
    await signUp(request);
    const answers = await Promise.all(
      ["/", "/path", "/kana", "/practice", "/street", "/progress", "/stories", "/settings"].map((path) => request.get(path)),
    );
    expect(answers.map((answer) => answer.status())).toEqual(answers.map(() => 200));
    await request.dispose();
  }
});

test("a long kanji level comes in pages", async ({ page }) => {
  await signUp(page.request);
  await page.goto("/n1/kanji");
  const tiles = page.locator('main li a[href*="/n1/kanji/"]');
  await expect(tiles).toHaveCount(100);
  const first = await tiles.first().getAttribute("href");
  await page.getByRole("link", { name: "Next", exact: true }).click();
  await expect(page.getByText(/^Page 2 of \d+$/)).toBeVisible();
  await expect(tiles.first()).not.toHaveAttribute("href", first!);
  await page.goto("/n1/kanji?page=999");
  await expect(page.getByText(/^Page (\d+) of \1$/)).toBeVisible();
  await expect(page.getByRole("link", { name: "Next", exact: true })).toHaveCount(0);
});

test("the keyboard stays in the game after Start", async ({ page }) => {
  await signUp(page.request);
  for (const game of ["pairs", "shop-till", "shiritori", "missing-stroke", "falling-words", "quick-reply"]) {
    await page.goto(`/practice/${game}`);
    await page.getByRole("button", { name: /^Start/ }).focus();
    await page.keyboard.press("Enter");
    await expect.poll(() => page.evaluate(() => Boolean(document.activeElement?.closest("[data-play]"))), game).toBe(true);
  }
});

test("a sentence can be put in order with Tab and Enter", async ({ page }) => {
  await signUp(page.request);
  await page.goto("/practice/sentence-scramble");
  const words = page.getByRole("group", { name: "Words to use" }).getByRole("button");
  const count = await words.count();
  await words.first().focus();
  for (let left = count; left > 0; left--) {
    await page.keyboard.press("Enter");
    await expect(words).toHaveCount(left - 1);
    await expect.poll(() => page.evaluate(() => document.activeElement?.tagName)).toBe("BUTTON");
  }
  await expect(page.getByRole("button", { name: "Check" })).toBeFocused();
});

test("two quick choices are saved in order, and a failed one goes back", async ({ page }) => {
  await signUp(page.request);
  await page.goto("/n5/kanji/日");
  const sent: string[] = [];
  let answered = 0;
  page.on("response", (response) => { if (response.url().endsWith("/api/kanji")) answered++; });
  await page.route("**/api/kanji", async (route) => {
    sent.push((route.request().postDataJSON() as { status: string }).status);
    if (sent.length === 1) await new Promise((done) => setTimeout(done, 600));
    await (sent.length === 3 ? route.fulfill({ status: 500 }) : route.fallback());
  });
  const choice = (name: string) => page.getByRole("button", { name, exact: true });
  await choice("Learning").click();
  await choice("Known").click();
  await expect.poll(() => answered).toBe(2);
  expect(sent).toEqual(["reviewing", "mastered"]);
  await page.reload();
  await expect(choice("Known")).toHaveAttribute("aria-pressed", "true");
  await choice("Not started").click();
  await expect(page.getByText("That did not save.")).toBeVisible();
  await expect(choice("Known")).toHaveAttribute("aria-pressed", "true");
  await page.reload();
  await expect(choice("Known")).toHaveAttribute("aria-pressed", "true");
});

test("practice works in a browser that blocks storage", async ({ page }) => {
  await signUp(page.request);
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", { get() { throw new DOMException("Blocked", "SecurityError"); } });
  });
  for (const path of ["/practice/vocabulary", "/kana/ぬ", "/lesson", "/settings"]) {
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    await expect(page.getByText("did not load"), path).toHaveCount(0);
  }
});

test("Jump to lands with the heading in view on the long Everyday page", async ({ page }) => {
  await signUp(page.request);
  await page.goto("/everyday");
  const links = page.getByRole("navigation", { name: "Jump to" }).getByRole("link");
  for (const link of await links.all()) {
    const name = (await link.textContent())!;
    await page.evaluate(() => window.scrollTo(0, 0));
    await link.click();
    await page.waitForTimeout(500);
    await expect(page.getByRole("heading", { level: 2, name, exact: true }), name).toBeInViewport({ ratio: 1 });
  }
});

test("a link to one grammar point opens at that point", async ({ page }) => {
  await signUp(page.request);
  for (const [path, id] of [["/n5/grammar", "n5_g010"], ["/everyday", "talk_teru"]]) {
    await page.goto(`${path}#${id}`);
    await expect(page.locator(`#${id}`).getByRole("heading"), id).toBeInViewport({ ratio: 1 });
  }
});

test("the name of a street stays clear of the buttons on a small laptop", async ({ page }, { project }) => {
  test.skip(project.name === "phone", "Phones have no sign here.");
  await page.setViewportSize({ width: 1024, height: 768 });
  await signUp(page.request);
  for (const path of ["/street", "/street?at=katakana", "/street?at=kanji", "/street?at=town", "/street?home=tama"]) {
    await page.goto(path);
    await expect(page.locator(".walk-title h1")).toBeVisible();
    const sign = (await page.locator(".walk-title h1").boundingBox())!;
    const buttons = (await page.locator("[data-corner]").boundingBox())!;
    expect(sign.x + sign.width, path).toBeLessThan(buttons.x);
  }
});

test("the tab shows the NihoLearn logo to a visitor", async ({ page }) => {
  await page.goto("/");
  const icons = await page.locator('link[rel="icon"], link[rel="apple-touch-icon"]').evaluateAll((links) =>
    links.map((link) => (link as HTMLLinkElement).href),
  );
  expect(icons.map((href) => new URL(href).pathname).sort()).toEqual(["/apple-icon.png", "/favicon.ico", "/icon.svg"]);
  for (const href of icons) {
    const answer = await page.request.get(href);
    expect(answer.status(), href).toBe(200);
    expect(answer.headers()["content-type"], href).toContain("image/");
  }
});
