import { expect, test } from "@playwright/test";
import { signUp } from "../support/account";
import { openGroup, openSettings } from "../support/settings";

test("settings are still there after a reload", async ({ page }) => {
  await signUp(page.request);
  await openSettings(page, "Lessons", "Writing", "Screen and app");
  const saved = page.waitForResponse("**/api/user/settings");
  await page.getByRole("button", { name: "10", exact: true }).click();
  expect((await saved).ok()).toBe(true);
  await page.getByRole("button", { name: "Strict" }).click();
  await page.getByRole("button", { name: "Night" }).click();
  await page.getByRole("switch", { name: "Show romaji" }).click();

  await page.reload();
  for (const group of ["Lessons", "Writing", "Screen and app"] as const) await openGroup(page, group);
  for (const name of ["10", "Strict", "Night"]) {
    await expect(page.getByRole("button", { name, exact: true })).toHaveAttribute("aria-pressed", "true");
  }
  await expect(page.locator("html")).toHaveClass(/dark/);
  await page.goto("/street");
  await expect(page.locator("[data-romaji]").first()).toBeHidden();
});

test("only the listed daily amounts are accepted", async ({ page }) => {
  await signUp(page.request);
  for (const dailyVocabGoal of [0, 7, 9999, "10", null]) {
    const response = await page.request.patch("/api/user/settings", { data: { dailyVocabGoal } });
    expect(response.status()).toBe(400);
  }
});

test("a learner downloads their data, then deletes it, and nobody else's", async ({ page, playwright, baseURL }) => {
  const other = await playwright.request.newContext({ baseURL });
  await signUp(other);
  await other.post("/api/vocab", { data: { wordId: "n5_v0002", level: "N5", status: "mastered" } });

  const { email } = await signUp(page.request);
  await page.request.post("/api/vocab", { data: { wordId: "n5_v0002", level: "N5", status: "mastered" } });
  await page.goto("/settings/data");
  const file = await page.request.get("/api/user/data");
  const data = await file.json();
  expect(file.headers()["content-disposition"]).toContain("attachment");
  expect(data.email).toBe(email);
  expect(data.vocabProgress).toHaveLength(1);

  expect((await page.request.delete("/api/user/data", { data: {} })).status()).toBe(400);
  const button = page.getByRole("button", { name: "Delete my learning data" });
  await expect(button).toBeDisabled();
  await page.getByLabel("Type delete to confirm").fill("delete");
  await button.click();
  await page.waitForURL("**/login");

  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill("correct-horse");
  await page.getByRole("button", { name: "Log in" }).click();
  await page.waitForURL((url) => url.pathname === "/");
  expect((await (await page.request.get("/api/user/data")).json()).vocabProgress).toHaveLength(0);
  expect((await (await other.get("/api/user/data")).json()).vocabProgress).toHaveLength(1);
});

test("a wrong password is explained, and a new one can be set", async ({ page }) => {
  const { email } = await signUp(page.request);
  await page.goto("/settings/password");
  await page.getByLabel(/^New password/).fill("battery-staple");
  await page.getByRole("button", { name: "Save new password" }).click();
  await expect(page.getByText("Your new password is saved.")).toBeVisible();

  await openSettings(page, "Account and help");
  await page.getByRole("button", { name: "Log out" }).click();
  await page.waitForURL("**/login");
  await page.goto("/practice");
  await page.waitForURL("**/login?next=%2Fpractice");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill("correct-horse");
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page.getByText("That password does not match")).toBeVisible();
  await page.getByLabel("Password", { exact: true }).fill("battery-staple");
  await page.getByRole("button", { name: "Log in" }).click();
  await page.waitForURL("**/practice");
});

test("logging in never leads to another site", async ({ page }) => {
  const { email } = await signUp(page.request);
  await page.context().clearCookies();
  await page.goto("/login?next=//example.com/trap");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill("correct-horse");
  await page.getByRole("button", { name: "Log in" }).click();
  await page.waitForURL((url) => url.pathname === "/" && url.hostname === "localhost");
});

test("asking for a reset link says the same for any address", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("link", { name: "Forgot your password?" }).click();
  await expect(page.getByRole("heading", { name: "Set a new password" })).toBeVisible();
  await page.getByLabel("Email").fill("nobody@example.test");
  await page.getByRole("button", { name: "Email me a link" }).click();
  await expect(page.getByText("If there is an account for that address")).toBeVisible();
});

test("movement follows the device until the learner chooses", async ({ page }) => {
  const train = () => page.locator(".town-train").first().evaluate((el) => getComputedStyle(el).animationName);
  const choose = async (name: string) => {
    await openSettings(page, "Screen and app");
    await page.getByRole("group", { name: "Movement" }).getByRole("button", { name, exact: true }).click();
    await page.goto("/street");
  };
  await page.emulateMedia({ reducedMotion: "reduce" });
  await signUp(page.request);
  await page.goto("/street");
  expect(await train()).toBe("none");
  await choose("On");
  expect(await train()).toBe("town-train");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await choose("Off");
  expect(await train()).toBe("none");
  await choose("Auto");
  expect(await train()).toBe("town-train");
  // A change on the device counts at once, without a reload.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(train).toBe("none");
});

test("a still town says why, once, and can be set moving", async ({ page, browser, baseURL }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const note = page.getByRole("region", { name: "Movement" });
  await expect(note).toContainText("Your device has animations turned off");
  await note.getByRole("button", { name: "Turn on" }).click();
  await expect(note).toBeHidden();
  await signUp(page.request);
  await page.goto("/");
  await expect(page.locator(".town-train").first()).toHaveCSS("animation-name", "town-train");
  await expect(note).toBeHidden();

  // Someone else keeps it still, and is not asked again.
  const other = await browser.newContext({ baseURL, reducedMotion: "reduce" });
  const theirs = await other.newPage();
  await theirs.goto("/");
  await theirs.getByRole("button", { name: "Keep still" }).click();
  await theirs.reload();
  await expect(theirs.locator("html")).toHaveClass(/still/);
  await expect(theirs.getByRole("region", { name: "Movement" })).toBeHidden();
  await other.close();
});
