import { expect, test, type Page } from "@playwright/test";
import { signUp } from "../support/account";
import { axeFailures } from "../support/axe";
import { openSettings } from "../support/settings";

// What a player would miss if the town took the street's place: links to a house, and the way to the lessons.
test.beforeEach(async ({ page }) => {
  await signUp(page.request);
});

const frame = (page: Page) => page.frameLocator("iframe[title='Your town']");
/** The building she is in, as the town says it. Empty out of doors and while it loads. */
const roomId = async (page: Page) => (await page.frames().find((f) => f.url().includes("/town25/"))?.evaluate(() => {
  const town = (window as unknown as { sample?: { roomId: string; room: unknown } }).sample;
  return town?.room ? town.roomId : "";
}).catch(() => "")) ?? "";

async function closeWelcome(page: Page) {
  const go = frame(page).getByRole("button", { name: /Let's go/ });
  await expect(frame(page).locator("#yen")).toBeVisible();
  if (await go.isVisible()) await go.click();
}

for (const [address, room] of [["house=bath", "bath"], ["place=ramen", "ramen"], ["house=mountain", "mountain"], ["house=school", "old-school"], ["home=tama", "tama-home"]]) {
  test(`a link with ${address} opens that building`, async ({ page }) => {
    await page.goto(`/street?town=new`);
    await closeWelcome(page);
    await page.goto(`/street?${address}`);
    await expect.poll(() => roomId(page), { timeout: 20_000 }).toBe(room);
  });
}

test("the town leads to the next lesson, and the lesson leads back", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/street?town=new");
  await closeWelcome(page);
  await frame(page).getByRole("button", { name: "Lessons", exact: true }).click();
  await frame(page).getByRole("button", { name: /to open/ }).first().click();
  await expect(page).toHaveURL(/\/lesson\?row=/);
  await page.goto("/progress");
  await page.getByRole("link", { name: /Back to the street/ }).click();
  await expect(frame(page).locator("#yen")).toBeVisible();
  expect(errors).toEqual([]);
});

test("the town opens again with no connection", async ({ page, context }) => {
  await page.goto("/street?town=new");
  await closeWelcome(page);
  await page.evaluate(() => navigator.serviceWorker.ready);
  // Once more, so that the worker sees the page and the town.
  await page.reload();
  await expect(frame(page).locator("#yen")).toBeVisible();
  await context.setOffline(true);
  await page.reload();
  await expect(frame(page).locator("#yen")).toBeVisible({ timeout: 20_000 });
});

test("a reply can be said out loud, and listening mode is the app's own", async ({ page }) => {
  // The browser's recogniser, hearing whatever the test puts in its ear.
  await page.addInitScript(() => {
    const Fake = class {
      onresult: ((e: unknown) => void) | null = null;
      onend: (() => void) | null = null;
      start() {
        const heard = document.querySelector("#menu-rows button b")!.textContent!;
        setTimeout(() => { this.onresult?.({ results: [[{ transcript: heard }]] }); this.onend?.(); }, 100);
      }
      stop() {}
      abort() {}
    };
    // The browser may know either name; both have to be the test's own.
    Object.assign(window, { SpeechRecognition: Fake, webkitSpeechRecognition: Fake });
    window.speechSynthesis.speak = () => {};
    HTMLMediaElement.prototype.play = () => Promise.resolve();
  });
  await page.goto("/street?town=new");
  await closeWelcome(page);
  const town = frame(page);
  const inside = () => page.frames().find((f) => f.url().includes("/town25/"))!;
  await inside().evaluate(() => {
    const s = (window as unknown as { sample: { people: { name: string; x: number; y: number }[]; me: { x: number; y: number } } }).sample;
    const boss = s.people.find((p) => p.name === "Mr Kuroda")!;
    Object.assign(s.me, { x: boss.x, y: boss.y + 14 });
  });
  await expect(town.locator("#act")).toBeEnabled();
  await page.waitForTimeout(500);
  await page.keyboard.press("KeyE");
  await town.getByRole("button", { name: "Argue with him" }).click();
  const mic = town.getByRole("button", { name: "Speak your reply" });
  await mic.click();
  await expect(town.locator("#menu-status")).toContainText("Press the microphone again");
  await mic.click();
  await expect(town.getByRole("button", { name: /つぎ/ })).toBeVisible();
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("niholearn-storage") ?? "{}").state?.speaking)).toBe("on");

  await town.getByRole("button", { name: "Close" }).first().click();
  await town.getByRole("button", { name: "Settings" }).click();
  await town.getByRole("group", { name: "Listening" }).getByRole("button", { name: "On" }).click();
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("niholearn-storage") ?? "{}").state?.listening)).toBe(true);

  // A request is heard before it is read.
  await town.getByRole("button", { name: "Close" }).first().click();
  await inside().evaluate(() => {
    const s = (window as unknown as { sample: { people: { name: string; x: number; y: number }[]; me: { x: number; y: number } } }).sample;
    const seller = s.people.find((p) => p.name === "Flower seller")!;
    Object.assign(s.me, { x: seller.x, y: seller.y + 14 });
  });
  await expect(town.locator("#act")).toBeEnabled();
  await page.waitForTimeout(500);
  await page.keyboard.press("KeyE");
  await expect(town.locator("#menu")).toHaveClass(/unseen/);
});

test("music and romaji are one setting for the town and the app", async ({ page }) => {
  await page.goto("/street?town=new");
  const town = frame(page);
  // The town has kept settings of its own by now, with the music on.
  await town.getByRole("button", { name: "Settings" }).click();
  await town.locator("#vol-effects").fill("50");

  await openSettings(page, "Sound");
  await page.getByRole("switch", { name: "Music" }).click();
  await page.goto("/street");
  await town.getByRole("button", { name: "Settings" }).click();
  await expect(town.locator("#vol-music-is")).toHaveText("Off");

  // And the other way round.
  await town.locator("#vol-music").fill("40");
  await openSettings(page, "Sound");
  await expect(page.getByRole("switch", { name: "Music" })).toBeChecked();
});

test("inside a lesson house, its lesson is one press away", async ({ page }) => {
  await page.goto("/street?town=new&house=bath");
  const town = frame(page);
  await town.getByRole("button", { name: "Write や" }).click();
  await expect(page).toHaveURL(/\/lesson\?row=ya/);
});

test("the town's boxes are easy enough to read", async ({ page }) => {
  await page.goto("/street?town=new");
  const town = frame(page);
  await town.getByRole("button", { name: /Let's go/ }).click();
  for (const open of ["#bag", "#gear", "#pages"]) {
    await town.locator(open).click();
    await page.waitForTimeout(500);
    expect(await axeFailures(page)).toEqual([]);
    await page.keyboard.press("Escape");
  }
});

// Most learners get to the town by tapping, which never asks the server for the street as a whole page.
test("the town opens with no connection after being reached by a tap", async ({ page, context }) => {
  // The other tests ask for the older street; this one is about what everyone gets.
  await context.clearCookies({ name: "niholearn-new-town" });
  await page.goto("/");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  await page.locator('a[href="/street"]:visible').first().click();
  await expect(frame(page).locator("#yen")).toBeVisible();
  await expect.poll(() => page.evaluate(async () => !!(await caches.match("/street")) && !!(await caches.match("/town25/index.html?app")))).toBe(true);
  await context.setOffline(true);
  // As the app would be opened again, and as a link to one house.
  await page.goto("/street");
  await expect(frame(page).locator("#yen")).toBeVisible({ timeout: 20_000 });
  await page.goto("/street?house=bath");
  await expect(frame(page).locator("#yen")).toBeVisible({ timeout: 20_000 });
});
