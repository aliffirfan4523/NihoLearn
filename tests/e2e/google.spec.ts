import { expect, test, type Page } from "@playwright/test";

// Google's button is only used on the live address, so these tests answer for that
// address with the test copy and stand in for Google's script.
const SITE = "https://niholearn.chiai.my";

async function liveAddress(page: Page, baseURL: string, script: string | null) {
  await page.route(`${SITE}/**`, async (route) => {
    const response = await route.fetch({ url: route.request().url().replace(SITE, baseURL), maxRedirects: 0 });
    await route.fulfill({ response });
  });
  await page.route("https://accounts.google.com/gsi/client", (route) =>
    script === null ? route.abort() : route.fulfill({ contentType: "text/javascript", body: script }),
  );
}

const standIn = (credential: string) => `
  window.google = { accounts: { id: {
    initialize(options) { this.options = options; },
    renderButton(parent) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = "Google's button";
      button.onclick = () => this.options.callback({ credential: ${JSON.stringify(credential)} });
      parent.appendChild(button);
    },
  } } };
`;

test.use({ serviceWorkers: "block" });

test("Google's button signs in without leaving the site", async ({ page, baseURL }) => {
  await liveAddress(page, baseURL!, standIn(`google-${Date.now()}-${Math.random()}@example.com`));
  await page.goto(`${SITE}/signup`);
  await expect(page.getByRole("button", { name: "Continue with Google" })).toHaveCount(0);
  await page.getByRole("button", { name: "Google's button" }).click();
  await expect(page).toHaveURL(`${SITE}/start`);
});

test("if it fails, our button comes back and goes the long way", async ({ page, baseURL }) => {
  await liveAddress(page, baseURL!, standIn("bad"));
  await page.goto(`${SITE}/login`);
  await page.getByRole("button", { name: "Google's button" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "Google sign-in did not finish" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Continue with Google" })).toBeVisible();
});

test("our button stays when Google's script is blocked", async ({ page, baseURL }) => {
  await liveAddress(page, baseURL!, null);
  await page.goto(`${SITE}/login`);
  await expect(page.getByRole("button", { name: "Continue with Google" })).toBeVisible();
});
