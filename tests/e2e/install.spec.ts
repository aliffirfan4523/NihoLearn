import { expect, test } from "@playwright/test";
import { PrismaClient } from "@prisma/client";
import { signUp } from "../support/account";
import { openSettings } from "../support/settings";

const prisma = new PrismaClient({ datasourceUrl: process.env.TEST_DATABASE_URL ?? "postgresql://lab:lab@localhost:5432/niho" });
test.afterAll(() => prisma.$disconnect());

const keys = { p256dh: "BNcRdreALRFXTkOOUHK1EtK2wtaz5Ry4YfYCA_0QTpQtUbVlUls0VJXg7A8u-Ts1XbjhazAkj7I99e8QcYP7DkM", auth: "tBHItJI5svbpez7KI4CCXg" };
const device = () => ({ endpoint: `https://fcm.googleapis.com/fcm/send/${crypto.randomUUID()}`, keys });

test("the browser can read what it needs to install the app, signed out", async ({ request }) => {
  const manifest = await request.get("/manifest.webmanifest", { maxRedirects: 0 });
  expect(manifest.status()).toBe(200);
  const { icons, display } = await manifest.json();
  expect(display).toBe("standalone");
  for (const icon of icons) expect((await request.get(icon.src, { maxRedirects: 0 })).status()).toBe(200);
  for (const path of ["/sw.js", "/offline.html"]) expect((await request.get(path, { maxRedirects: 0 })).status()).toBe(200);
});

test("opens pages without a connection, and forgets them on log out", async ({ page, context }) => {
  await signUp(page.request);
  await page.goto("/");
  await page.evaluate(() => navigator.serviceWorker.ready);
  const kept = () => page.evaluate(async () => (await (await caches.open("pages-v1")).keys()).map((r) => new URL(r.url).pathname));
  await expect.poll(kept, { timeout: 15_000 }).toEqual(expect.arrayContaining(["/", "/lesson"]));

  await context.setOffline(true);
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.goto("/lesson");
  await expect(page.getByRole("heading", { level: 1 })).toBeAttached();
  await page.goto("/progress");
  await expect(page.getByRole("heading", { name: "You are offline" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Today", exact: true })).toBeVisible();

  await context.setOffline(false);
  await page.request.post("/api/auth/logout");
  await page.goto("/settings"); // signed out now, so this lands on the log in page
  await expect(page).toHaveURL(/login/);
  await expect.poll(kept).toEqual([]);
});

test("a reminder is turned on and off for one device, by its owner only", async ({ page, playwright, baseURL }) => {
  const { email } = await signUp(page.request);
  const subscription = device();
  const header = { "x-push-endpoint": subscription.endpoint };

  const start = await (await page.request.get("/api/reminders", { headers: header })).json();
  expect(start.data.hour).toBeNull();
  expect(start.data.publicKey.length).toBeGreaterThan(80);

  expect((await page.request.put("/api/reminders", { data: { subscription, hour: 20, timeZone: "Asia/Kuala_Lumpur" } })).ok()).toBe(true);
  expect((await (await page.request.get("/api/reminders", { headers: header })).json()).data.hour).toBe(20);

  const other = await playwright.request.newContext({ baseURL });
  await signUp(other);
  expect((await (await other.get("/api/reminders", { headers: header })).json()).data.hour).toBeNull();
  await other.delete("/api/reminders", { data: { endpoint: subscription.endpoint } });
  expect(await prisma.pushSubscription.count({ where: { endpoint: subscription.endpoint } })).toBe(1);

  const download = await (await page.request.get("/api/user/data")).json();
  expect(download.email).toBe(email);
  expect(download.pushSubscriptions).toHaveLength(1);

  await page.request.delete("/api/reminders", { data: { endpoint: subscription.endpoint } });
  expect(await prisma.pushSubscription.count({ where: { endpoint: subscription.endpoint } })).toBe(0);
});

test("only known push services are accepted", async ({ request }) => {
  await signUp(request);
  const subscription = { endpoint: "https://localhost/steal", keys };
  expect((await request.put("/api/reminders", { data: { subscription, hour: 20, timeZone: "UTC" } })).status()).toBe(400);
});

test("the timer can call without signing in, and learns nothing", async ({ request }) => {
  const response = await request.get("/api/reminders/send", { maxRedirects: 0 });
  expect(response.status()).toBe(200);
  expect(await response.json()).toEqual({ ok: true });
});

test("settings shows the reminder and how to install", async ({ page }) => {
  await signUp(page.request);
  await openSettings(page, "Screen and app");
  await expect(page.getByRole("heading", { name: "Daily reminder" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Install the app" })).toBeVisible();
  await expect(page.getByRole("switch", { name: "Daily reminder" })).toHaveAttribute("aria-checked", "false");
});
