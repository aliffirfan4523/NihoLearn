import { expect, test } from "@playwright/test";
import { signUp } from "../support/account";
import { axeFailures } from "../support/axe";

test("a new learner has a profile with nothing made up", async ({ page }) => {
  await signUp(page.request);
  await page.goto("/profile");
  await expect(page.getByRole("heading", { name: "Test Learner" })).toBeVisible();
  await expect(page.getByText("0 of 15")).toBeVisible();
  await expect(page.getByText("Earned")).toHaveCount(0);
  await expect(page.getByText("None yet")).toBeVisible();
  await expect(page.getByRole("img", { name: "Studied on 0 days in the last year." })).toBeVisible();
});

test("answers show up as days, numbers and badges", async ({ page }) => {
  await signUp(page.request);
  const answers = ["hira_a", "hira_i"].map((itemId, i) => ({ clientId: crypto.randomUUID(), kind: "kana", itemId, mode: "write", correct: i === 0, answeredAt: new Date().toISOString() }));
  expect((await page.request.post("/api/reviews/answers", { data: { answers } })).ok()).toBe(true);
  await page.goto("/profile");
  const number = (name: string) => page.locator("dl > div").filter({ has: page.getByText(name, { exact: true }) });
  await expect(number("Days in a row")).toContainText("1");
  await expect(number("Letters")).toContainText("1");
  await expect(number("Answers")).toContainText("50% right");
  await expect(page.getByRole("listitem").filter({ hasText: "First letter" })).toContainText("Earned");
  await expect(page.getByText("1 of 15")).toBeVisible();
});

test("the name and picture can be changed, and only by their owner", async ({ page, playwright, baseURL }) => {
  await signUp(page.request);
  await page.goto("/profile");
  await page.getByRole("button", { name: "Edit profile" }).click();
  const name = page.getByLabel("Name");
  await expect(name).toBeFocused();
  await name.fill("   ");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("Use a name of 1 to 30 letters.")).toBeVisible();
  await name.fill("Sakura さくら");
  await page.getByRole("radio", { name: "Samurai" }).check({ force: true });
  expect(await axeFailures(page)).toEqual([]);
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByRole("heading", { name: "Sakura さくら" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Edit profile" })).toBeFocused();
  await page.reload();
  await page.getByRole("button", { name: "Edit profile" }).click();
  await expect(page.getByRole("radio", { name: "Samurai" })).toBeChecked();

  for (const data of [{ name: "", picture: "tama" }, { name: "A", picture: "https://example.com/x.png" }, {}]) {
    expect((await page.request.patch("/api/user/profile", { data })).status()).toBe(400);
  }
  const visitor = await playwright.request.newContext({ baseURL });
  expect((await visitor.patch("/api/user/profile", { data: { name: "A", picture: "tama" } })).status()).toBe(401);
});

test("a save that fails is explained and keeps what was typed", async ({ page }) => {
  await signUp(page.request);
  await page.goto("/profile");
  await page.getByRole("button", { name: "Edit profile" }).click();
  await page.route("**/api/user/profile", (route) => route.abort());
  await page.getByLabel("Name").fill("Mika");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("That did not save.")).toBeVisible();
  await expect(page.getByLabel("Name")).toHaveValue("Mika");
});

test("the profile is one step from Today", async ({ page }) => {
  await signUp(page.request);
  await page.goto("/");
  await page.getByRole("link", { name: /^(Your profile|Profile)$/ }).filter({ visible: true }).click();
  await page.waitForURL("**/profile");
});
