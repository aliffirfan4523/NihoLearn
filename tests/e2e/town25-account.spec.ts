import { expect, test, type Page } from "@playwright/test";
import { START } from "@/lib/street/save";
import { signUp } from "../support/account";

const town = (page: Page) => page.frameLocator("iframe[title='The new town (trial)']");
const account = async (page: Page) => (await (await page.request.get("/api/town25")).json()).data;

/** Earns money the way the town does: by writing its own save in this browser. */
async function earn(page: Page, yen: number) {
  const frame = page.frames().find((one) => one.url().includes("/town25/"))!;
  await frame.evaluate((yen) => {
    const key = `niholearn-2.5d-save-${new URLSearchParams(location.hash.slice(1)).get("owner")}`;
    const save = JSON.parse(localStorage.getItem(key)!);
    save.yen += yen;
    save.bag.tea = (save.bag.tea ?? 0) + 1;
    localStorage.setItem(key, JSON.stringify(save));
  }, yen);
}

test("money and bag follow the learner to another device, and both add up", async ({ page, browser }) => {
  const { email } = await signUp(page.request);
  await page.goto("/street?town=new");
  await expect(town(page).locator("#yen")).toHaveText("¥3,000");
  await earn(page, 500);
  await expect.poll(async () => (await account(page)).save.yen).toBe(3500);

  const second = await (await browser.newContext()).newPage();
  expect((await second.request.post("/api/auth/login", { data: { email, password: "correct-horse" } })).ok()).toBe(true);
  await second.goto("/street?town=new");
  await expect(town(second).locator("#yen")).toHaveText("¥3,500");
  await earn(second, 100);
  await expect.poll(async () => (await account(second)).save.yen).toBe(3600);

  // The first device still shows the old sum. Its next earning is added on top, and it opens afresh with both.
  await earn(page, 20);
  await expect.poll(async () => (await account(page)).save).toMatchObject({ yen: 3620, bag: { tea: 3 } });
  await expect(town(page).locator("#yen")).toHaveText("¥3,620");

  const data = await (await page.request.get("/api/user/data")).json();
  expect(data.newTown.yen).toBe(3620);
  await second.context().close();
});

test("another account on the same browser starts its own town", async ({ page }) => {
  await signUp(page.request);
  await page.goto("/street?town=new");
  await expect(town(page).locator("#yen")).toHaveText("¥3,000");
  await earn(page, 700);
  await expect.poll(async () => (await account(page)).save.yen).toBe(3700);

  await signUp(page.request);
  await page.goto("/street");
  await expect(town(page).locator("#yen")).toHaveText("¥3,000");
  expect((await account(page)).rev).toBe(0);
});

test("what was earned on the usual street comes into the town once, and the street keeps it", async ({ page }) => {
  await signUp(page.request);
  const street = { ...START, rev: 10, money: 1200, friends: { granny: 8 }, bag: { tea: 2 } };
  expect((await page.request.put("/api/town", { data: street })).ok()).toBe(true);
  await page.goto("/street?town=new");
  await expect(town(page).locator("#yen")).toHaveText("¥4,200");
  expect((await account(page)).save.bag).toEqual({ tea: 2 });

  // Opening it again copies nothing again.
  await page.reload();
  await expect(town(page).locator("#yen")).toHaveText("¥4,200");
  await earn(page, 100);
  await expect.poll(async () => (await account(page)).save.yen).toBe(4300);

  // The street's own save is untouched, and the profile shows the money of the town played since.
  const data = await (await page.request.get("/api/user/data")).json();
  expect(data.town).toMatchObject({ money: 1200, friends: { granny: 8 }, bag: { tea: 2 } });
  await page.goto("/profile");
  await expect(page.getByText("4,300 yen")).toBeVisible();
});
