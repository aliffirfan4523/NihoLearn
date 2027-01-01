import { expect, test, type APIRequestContext } from "@playwright/test";
import { signUp } from "../support/account";
import { axeFailures } from "../support/axe";
import { openSettings } from "../support/settings";

const owner = { email: "owner@example.test", password: "correct-horse" };

/** The phone and desktop runs share the owner, so whoever comes second logs in. */
async function signInAsOwner(request: APIRequestContext) {
  const made = await request.post("/api/auth/signup", { data: { ...owner, name: "Owner", profileCompleted: true } });
  if (!made.ok()) expect((await request.post("/api/auth/login", { data: owner })).ok()).toBe(true);
}

test("the owner sees learners, hard spots, suggestions and content", async ({ page }) => {
  const words = `Please show the admin this ${test.info().project.name} ${Date.now()}`;
  const sent = await page.request.post("/api/suggest", { headers: { "x-forwarded-for": `10.9.${Math.floor(Math.random() * 250)}.2` }, data: { text: words } });
  expect(sent.status()).toBe(201);

  await signInAsOwner(page.request);
  await openSettings(page, "Account and help");
  await page.getByRole("link", { name: "Open admin" }).click();
  await expect(page).toHaveURL("/admin");
  await expect(page.getByRole("heading", { level: 1, name: "Admin" })).toBeVisible();
  for (const name of ["Hardest to get right", "Learners", "Suggestions", "What's in the app"]) {
    await expect(page.getByRole("heading", { name, exact: true })).toBeVisible();
  }
  await expect(page.getByText(words)).toBeVisible();
  await expect(page.getByRole("row", { name: /^N5/ })).toBeVisible();
  await page.getByText(/stories not yet checked/).click();
  expect(await axeFailures(page)).toEqual([]);
  expect(await page.evaluate((width) => document.documentElement.scrollWidth - width, page.viewportSize()!.width)).toBeLessThanOrEqual(0);
  await page.screenshot({ path: test.info().outputPath("admin.png"), fullPage: true });
});

test("anyone else finds no such page", async ({ page }) => {
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/login/);

  await signUp(page.request);
  const answer = await page.goto("/admin");
  expect(answer?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "Hardest to get right" })).toHaveCount(0);
  await openSettings(page, "Account and help");
  await expect(page.getByRole("link", { name: "Open admin" })).toHaveCount(0);
});
