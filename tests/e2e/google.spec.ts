import { expect, test, type Page } from "@playwright/test";

// Google's button is only used on the live address, so these tests answer for that
// address with the test copy and stand in for Google's script.
const SITE = "https://niholearn.chiai.my";

async function liveAddress(page: Page, baseURL: string, script: string | null) {
  await page.route(`${SITE}/**`, async (route) => {
    const request = route.request();
    // Fetched here rather than with route.fetch, whose answers Playwright can throw away before they are passed on.
    const answer = await fetch(request.url().replace(SITE, baseURL), {
      method: request.method(),
      headers: await request.allHeaders().then((all) => Object.fromEntries(Object.entries(all).filter(([name]) => !name.startsWith(":") && name !== "host" && name !== "accept-encoding")))
        // As on the live site, the app is told the address that was asked for.
        .then((kept) => ({ ...kept, "x-forwarded-host": new URL(SITE).host })),
      body: request.postData(),
      redirect: "manual",
    });
    const headers = Object.fromEntries([...answer.headers].filter(([name]) => name !== "content-encoding" && name !== "content-length"));
    const cookies = answer.headers.getSetCookie();
    if (cookies.length > 0) headers["set-cookie"] = cookies.join("\n");
    await route.fulfill({ status: answer.status, headers, body: Buffer.from(await answer.arrayBuffer()) });
  });
  // Vercel serves this itself on the live site; here it would redirect, and a redirect leaves the test copy.
  await page.route(`${SITE}/_vercel/**`, (route) => route.fulfill({ contentType: "text/javascript", body: "" }));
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
