import { expect, test, type Browser, type Page } from "@playwright/test";
import { sayPrice } from "@/lib/practice/till";
import { START, type TownSave } from "@/lib/street/save";
import { TOWNS } from "@/lib/street/town";
import { ARGUMENTS, NERVE, TOWNSFOLK } from "@/lib/street/townsfolk";
import { signUp } from "../support/account";
import { axeFailures } from "../support/axe";
import { pressMap } from "../support/map";
import { standingIn } from "../support/street";

const note = (page: Page) => page.locator("[data-note]");
const purse = (page: Page) => page.getByRole("button", { name: /^Your bag/ });
const panel = (page: Page) => page.locator("[data-street-game]");
const personX = (id: string) => Object.values(TOWNS).flatMap(({ outside }) => outside).find((p) => p.id === id)!.x;

/** Presses the map where something stands in the town. */
async function walkOnMap(page: Page, x: number, text: string) {
  await expect(note(page)).toBeInViewport();
  await pressMap(page, x);
  await expect(note(page)).toContainText(text, { timeout: 15_000 });
  await expect(page.getByTestId("tama")).toHaveAttribute("data-now", "stand", { timeout: 15_000 });
}
async function walkRight(page: Page, text: string) {
  await expect(note(page)).toBeInViewport();
  await page.keyboard.down("ArrowRight");
  // Looked at on every frame: on a busy machine she is past a narrow thing before a slower look.
  await page.waitForFunction((wanted) => document.querySelector("[data-note]")?.textContent?.includes(wanted), text, { polling: "raf", timeout: 15_000 });
  await page.keyboard.up("ArrowRight");
  await expect(page.getByTestId("tama")).toHaveAttribute("data-now", "stand");
}
/** The words are in a balloon over the speaker's face, and the replies in a box under it. */
async function talkFits(page: Page) {
  const balloon = panel(page).locator("[data-balloon]");
  await expect(balloon).toBeInViewport({ ratio: 1 });
  await expect(async () => {
    const [words, box] = [(await balloon.boundingBox())!, (await panel(page).locator(".walk-box-inside").boundingBox())!];
    // The tail, then at least the face.
    expect(box.y - (words.y + words.height)).toBeGreaterThan(40);
  }).toPass({ timeout: 3000 });
}
async function allInView(page: Page) {
  for (const button of await panel(page).getByRole("button").all()) await expect(button).toBeInViewport({ ratio: 1 });
}
/** The account's save, as if it had been earned. */
async function haveSave(page: Page, save: Partial<TownSave>) {
  expect((await page.request.put("/api/town", { data: { ...START, rev: 10, ...save } })).ok()).toBe(true);
}
const noTutorial = (page: Page) => page.addInitScript(() => localStorage.setItem("niholearn-street-tutorial", "done"));

test.beforeEach(async ({ page }) => {
  await signUp(page.request);
  await noTutorial(page);
});

test("the train goes to the town and back, and shops open their doors", async ({ page }) => {
  await page.goto("/street?at=town");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("the town");
  await expect(note(page)).toContainText("The train stops at five places.");
  expect(await axeFailures(page)).toEqual([]);
  await page.keyboard.press("Enter");
  await expect(panel(page).getByRole("button", { name: /You are here/ })).toBeDisabled();
  await panel(page).getByRole("button", { name: "Your street" }).click();
  await expect(page).toHaveURL(/\/street$/);
  await expect(note(page)).toContainText("The train stops at five places.");
  await standingIn(page, "Your street");
  await page.keyboard.press("Enter");
  await panel(page).getByRole("button", { name: "The town" }).click();
  await expect(page).toHaveURL(/at=town/);
  await standingIn(page, "The town");
  await walkOnMap(page, 192, "convenience store");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/place=konbini/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("the convenience store");
  await expect(note(page)).toContainText("The door");
  await standingIn(page, "Inside the convenience store");
  await page.keyboard.press("Enter");
  await expect(note(page)).toContainText("convenience store");
});

test("buying a gift, giving it and finding both on another device", async ({ page, browser }) => {
  await haveSave(page, { money: 200, friends: { tanaka: 3 } });
  await page.goto("/street?place=konbini");
  await expect(purse(page)).toContainText("200 yen");
  await walkRight(page, "onigiri");
  await page.keyboard.press("Enter");
  await expect(panel(page)).toContainText("a rice ball");
  await panel(page).getByRole("button", { name: "Put down 10 yen", exact: true }).click();
  await panel(page).getByRole("button", { name: "Pay" }).click();
  await expect(panel(page)).toContainText("Not quite. It costs 130 yen.");
  await expect(panel(page)).toContainText(sayPrice(130));
  await allInView(page);
  await panel(page).getByRole("button", { name: "Put down 100 yen" }).click();
  for (let i = 0; i < 3; i++) await panel(page).getByRole("button", { name: "Put down 10 yen", exact: true }).click();
  await panel(page).getByRole("button", { name: "Pay" }).click();
  await expect(panel(page)).toContainText("You bought a rice ball.");
  expect(await axeFailures(page)).toEqual([]);
  await panel(page).getByRole("button", { name: "Done" }).click();
  await expect(purse(page)).toContainText("70 yen");
  await expect(note(page)).toContainText("You need 60 yen more.");

  await page.goto("/street?at=town");
  await walkOnMap(page, personX("tanaka"), "says Tanaka");
  await page.keyboard.press("KeyG");
  await panel(page).getByRole("button", { name: /おにぎり/ }).click();
  await expect(panel(page)).toContainText("+4 friendship");
  await expect(panel(page)).toContainText("ともだち");
  await panel(page).getByRole("button", { name: "Done" }).click();
  await expect(note(page)).toContainText("あ、たま！");

  // Friends speak casually.
  await page.keyboard.press("Enter");
  await panel(page).getByRole("button", { name: /^Catch up/ }).click();
  await expect(panel(page)).toContainText(TOWNSFOLK.tanaka.casual[0].text.japanese);

  await expect.poll(async () => ((await (await page.request.get("/api/user/data")).json()) as { town: TownSave }).town.friends.tanaka).toBe(7);
  const other = await otherDevice(browser, page);
  await expect(purse(other)).toContainText("70 yen");
  await purse(other).click();
  await expect(panel(other)).toContainText("Tanaka, an office worker");
  await expect(panel(other)).toContainText("tomodachi, friend. Likes a rice ball.");
  await other.context().close();
});

async function otherDevice(browser: Browser, page: Page) {
  const context = await browser.newContext({ storageState: { cookies: await page.context().cookies(), origins: [] }, viewport: page.viewportSize() });
  const other = await context.newPage();
  await noTutorial(other);
  await other.goto("/street?at=town");
  await expect(note(other)).toBeInViewport();
  return other;
}

test("an older copy never replaces a newer one, and nobody reaches it signed out", async ({ page, playwright, baseURL }) => {
  await haveSave(page, { rev: 20, money: 900 });
  const answer = await page.request.put("/api/town", { data: { ...START, rev: 12, money: 5 } });
  expect(((await answer.json()) as { data: TownSave }).data.money).toBe(900);
  expect((await page.request.put("/api/town", { data: { money: 5 } })).status()).toBe(400);
  const stranger = await playwright.request.newContext({ baseURL });
  expect((await stranger.put("/api/town", { data: START })).status()).toBe(401);
  await stranger.dispose();
});

test("money stays in the browser while the account cannot keep it", async ({ page }) => {
  await page.route("**/api/town", (route) => route.fulfill({ status: 503, json: { data: null, error: "Not here." } }));
  await page.goto("/street?place=ramen");
  await expect(purse(page)).toContainText("300 yen");
  await page.goto("/street?place=konbini");
  await walkRight(page, "onigiri");
  await page.keyboard.press("Enter");
  await panel(page).getByRole("button", { name: "Put down 100 yen" }).click();
  for (let i = 0; i < 3; i++) await panel(page).getByRole("button", { name: "Put down 10 yen", exact: true }).click();
  await panel(page).getByRole("button", { name: "Pay" }).click();
  await expect(panel(page)).toContainText("You bought");
  await page.reload();
  await expect(purse(page)).toContainText("170 yen");
});

test("clothes can be put on and taken off", async ({ page }) => {
  await haveSave(page, { money: 900 });
  await page.goto("/street?place=clothes");
  await walkRight(page, "boushi");
  await page.keyboard.press("Enter");
  await panel(page).getByRole("button", { name: "Put down 500 yen" }).click();
  for (let i = 0; i < 4; i++) await panel(page).getByRole("button", { name: "Put down 100 yen" }).click();
  await panel(page).getByRole("button", { name: "Pay" }).click();
  await expect(panel(page)).toContainText("Tama puts it on.");
  await expect(page.getByTestId("worn")).toHaveCount(1);
  await panel(page).getByRole("button", { name: "Done" }).click();
  await purse(page).click();
  expect(await axeFailures(page)).toEqual([]);
  await panel(page).getByRole("button", { name: "Take off a hat" }).click();
  await expect(page.getByTestId("worn")).toHaveCount(0);
});

const SIZES = {
  "as usual": null,
  "on a small phone": { width: 360, height: 640 },
  "sideways under the browser's bars": { width: 793, height: 226 },
};
for (const [how, size] of Object.entries(SIZES)) {
  test(`meeting people and the boss, ${how}`, async ({ page, isMobile }) => {
    test.skip(!isMobile && size !== null, "Phones only");
    test.slow();
    if (size) await page.setViewportSize(size);
    const reply = (text: string) => panel(page).getByRole("list", { name: "Your reply" }).getByRole("button", { name: text }).click();
    const next = () => panel(page).getByRole("button", { name: /^(Next|Finish)$/ }).click();

    await page.goto("/street?at=town");
    await walkOnMap(page, personX("stationWorker"), "says the station worker");
    await page.keyboard.press("Enter");
    await expect(panel(page)).toContainText("どこから きましたか。");
    await allInView(page);
    await talkFits(page);
    await panel(page).getByRole("button", { name: /Malaysia/ }).click();
    await expect(panel(page)).toContainText("マレーシアから きました。");
    await next();
    for (const { right } of TOWNSFOLK.stationWorker.polite) {
      await allInView(page);
      await talkFits(page);
      await reply(right.japanese);
      await expect(panel(page)).toContainText("That fits.");
      await allInView(page);
      await next();
    }
    await expect(panel(page)).toContainText("+3 friendship");
    await expect(panel(page)).toContainText("しりあい");
    await allInView(page);
    await panel(page).getByRole("button", { name: "Done" }).click();
    await expect(note(page)).toContainText("You have talked today.");

    // Lose the first argument, say sorry, then win.
    await walkOnMap(page, personX("kuroda"), "says Kuroda");
    await page.keyboard.press("Enter");
    await allInView(page);
    expect(await axeFailures(page)).toEqual([]);
    const argue = async (win: boolean) => {
      for (let round = 0; round < NERVE; round++) {
        await allInView(page);
        await talkFits(page);
        const line = await panel(page).locator("[data-balloon] [lang='ja']").innerText();
        const { right, wrong } = ARGUMENTS.find(({ text }) => text.japanese === line)!;
        await reply(win ? right.japanese : wrong[0].japanese);
        await allInView(page);
        await next();
      }
    };
    await panel(page).getByRole("button", { name: "Argue with him" }).click();
    await argue(false);
    await expect(panel(page)).toContainText("You gave in");
    await expect(panel(page)).toContainText("100 yen");
    await allInView(page);
    await panel(page).getByRole("button", { name: "Back to the street" }).click();
    await expect(purse(page)).toContainText("200 yen");
    await expect(note(page)).toContainText("Still angry with you.");

    await page.keyboard.press("Enter");
    await panel(page).getByRole("button", { name: "Say sorry" }).click();
    await reply("さきほどは すみませんでした。");
    await next();
    for (const { right } of TOWNSFOLK.kuroda.polite.slice(1)) {
      await reply(right.japanese);
      await next();
    }
    await expect(panel(page)).toContainText("+3 friendship");
    await panel(page).getByRole("button", { name: "Done" }).click();

    await page.keyboard.press("Enter");
    await panel(page).getByRole("button", { name: "Argue with him" }).click();
    await argue(true);
    await expect(panel(page)).toContainText("You won the argument");
    await allInView(page);
    await panel(page).getByRole("button", { name: "Back to the street" }).click();
    await expect(purse(page)).toContainText("700 yen");
  });
}

test("the longer town has a map that moves along, and more doors to open", async ({ page }) => {
  test.slow();
  await page.goto("/street?at=town");
  const map = page.locator("[data-map]");
  await expect(map).toHaveAttribute("viewBox", /^0 /);
  await walkOnMap(page, 934, "bakery");
  await expect(map).not.toHaveAttribute("viewBox", /^0 /);
  await walkOnMap(page, 762, "buranko, swings");
  await walkOnMap(page, personX("mei"), "says Mei");
  await walkOnMap(page, 716, "post office");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/place=post/);
  await standingIn(page, "Inside the post office");
  await walkRight(page, "a postcard");
  await page.keyboard.press("Enter");
  for (const coin of [50, 10, 10, 10, 10]) await panel(page).getByRole("button", { name: `Put down ${coin} yen`, exact: true }).click();
  await panel(page).getByRole("button", { name: "Pay" }).click();
  await expect(panel(page)).toContainText("You bought a postcard.");
});

for (const [how, size] of Object.entries(SIZES)) {
  test(`a day at the seaside, ${how}`, async ({ page, isMobile }) => {
    test.skip(!isMobile && size !== null, "Phones only");
    test.slow();
    if (size) await page.setViewportSize(size);
    await page.goto("/street?at=seaside");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("the seaside");
    expect(await axeFailures(page)).toEqual([]);
    await walkOnMap(page, 264, "torii, shrine gate");
    await walkOnMap(page, personX("fisher"), "says Genzou");
    await page.keyboard.press("Enter");
    for (const { right } of TOWNSFOLK.fisher.polite) {
      await allInView(page);
      await talkFits(page);
      await panel(page).getByRole("list", { name: "Your reply" }).getByRole("button", { name: right.japanese }).click();
      await expect(panel(page)).toContainText("That fits.");
      await panel(page).getByRole("button", { name: /^(Next|Finish)$/ }).click();
    }
    await expect(panel(page)).toContainText("+3 friendship");
    await panel(page).getByRole("button", { name: "Done" }).click();
    await walkOnMap(page, 318, "shrine");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/place=shrine/);
    await standingIn(page, "Inside the shrine");
    await walkRight(page, "clap twice");
    await expect(note(page)).toBeInViewport({ ratio: 1 });
    // The door leads back to the seaside.
    await page.keyboard.down("ArrowLeft");
    await expect(note(page)).toContainText("The door");
    await page.keyboard.up("ArrowLeft");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/at=seaside/);
    await expect(note(page)).toContainText("shrine");
  });
}

test("every new talk fits on the smallest screen", async ({ page, isMobile }) => {
  test.skip(!isMobile, "Phones only");
  test.slow();
  await page.setViewportSize({ width: 793, height: 226 });
  for (const { id: town, places } of Object.values(TOWNS)) {
    for (const { id, host } of places.slice(town === "town" ? 6 : 0)) {
      await page.goto(`/street?place=${id}`);
      await expect(note(page)).toBeInViewport();
      await page.keyboard.down("ArrowRight");
      await expect(note(page)).toContainText(TOWNSFOLK[host].name, { timeout: 15_000 });
      await page.keyboard.up("ArrowRight");
      await page.keyboard.press("Enter");
      for (const { wrong } of TOWNSFOLK[host].polite) {
        await allInView(page);
        await talkFits(page);
        await panel(page).getByRole("list", { name: "Your reply" }).getByRole("button", { name: wrong[1].japanese }).click();
        await allInView(page);
        await panel(page).getByRole("button", { name: /^(Next|Finish)$/ }).click();
      }
    }
  }
});
