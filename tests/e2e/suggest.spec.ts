import { expect, test } from "@playwright/test";
import { signUp } from "../support/account";
import { axeFailures } from "../support/axe";
import { openSettings } from "../support/settings";

const authPort = process.env.TEST_AUTH_PORT ?? 9999;
// Each test is a different visitor, so the hourly limit of one doesn't reach another.
const visitor = () => ({ "x-forwarded-for": `10.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}.1` });

test("a visitor with no account sends a suggestion", async ({ page, request }) => {
  await page.setExtraHTTPHeaders(visitor());
  await page.goto("/");
  await page.getByRole("link", { name: "Suggest something" }).click();
  await expect(page).toHaveURL("/suggest");

  await page.getByRole("button", { name: "Send" }).click();
  await expect(page.locator("form").getByRole("alert")).toHaveText("Write at least 10 characters.");

  const words = `Please add dark mode @someone ${test.info().project.name} ${Date.now()}`;
  await page.getByLabel("Your suggestion").fill(words);
  expect(await axeFailures(page)).toEqual([]);
  await page.getByRole("button", { name: "Send" }).click();
  await expect(page.getByRole("status")).toContainText("Thank you, it was sent");
  await expect(page.getByRole("link", { name: "See your suggestion on GitHub" })).toHaveAttribute("href", /\/issues\/\d+$/);

  const issues = await (await request.get(`http://localhost:${authPort}/github/test-issues`)).json();
  const mine = issues.find((issue: { body: string }) => issue.body.includes(words));
  expect(mine.body).toContain(`\`\`\`text\n${words}\n\`\`\``);
  expect(mine.labels).toEqual(["suggestion"]);
});

test("a learner reaches the box from Settings", async ({ page }) => {
  await signUp(page.request);
  await openSettings(page, "Account and help");
  await page.getByRole("link", { name: "Write" }).click();
  await expect(page).toHaveURL("/suggest");
  await expect(page.getByLabel("Your suggestion")).toBeVisible();
});

test("bots and other sites post nothing", async ({ request }) => {
  const headers = visitor();
  const before = await (await request.get(`http://localhost:${authPort}/github/test-issues`)).json();
  const trapped = await request.post("/api/suggest", { headers, data: { text: "buy my things now", website: "spam.example" } });
  expect(trapped.status()).toBe(200);
  const elsewhere = await request.post("/api/suggest", { headers: { ...headers, origin: "https://other.example" }, data: { text: "posted from elsewhere" } });
  expect(elsewhere.status()).toBe(403);
  const form = await request.post("/api/suggest", { headers, form: { text: "posted by a plain form" } });
  expect(form.status()).toBe(415);
  const after = await (await request.get(`http://localhost:${authPort}/github/test-issues`)).json();
  const added = JSON.stringify(after.slice(0, after.length - before.length));
  for (const words of ["buy my things", "posted from elsewhere", "posted by a plain form"]) expect(added).not.toContain(words);
});

test("one visitor can only send a few an hour", async ({ request }) => {
  const headers = visitor();
  const statuses: number[] = [];
  for (let i = 1; i <= 4; i++) {
    const response = await request.post("/api/suggest", { headers, data: { text: `Suggestion number ${i} in a row` } });
    statuses.push(response.status());
  }
  expect(statuses[3]).toBe(429);
});
