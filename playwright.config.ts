import { defineConfig, devices } from "@playwright/test";

// End-to-end tests create accounts and answers, so they only ever run against
// a database and a stand-in sign-in server on this machine.
const database = process.env.TEST_DATABASE_URL ?? "postgresql://lab:lab@localhost:5432/niho";
if (!["localhost", "127.0.0.1"].includes(new URL(database).hostname)) {
  throw new Error("TEST_DATABASE_URL must point to a database on this machine.");
}

const port = Number(process.env.TEST_PORT ?? 3100);
const authPort = Number(process.env.TEST_AUTH_PORT ?? 9999);
const chrome = process.env.PLAYWRIGHT_CHROME;

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  use: {
    baseURL: `http://localhost:${port}`,
    launchOptions: chrome ? { executablePath: chrome, args: ["--no-sandbox"] } : {},
    trace: "retain-on-failure",
    // Most tests are about the older walking street, which a device has to ask for.
    storageState: { cookies: [{ name: "niholearn-new-town", value: "off", domain: "localhost", path: "/", expires: -1, httpOnly: false, secure: false, sameSite: "Lax" }], origins: [] },
  },
  projects: [
    { name: "phone", use: { ...devices["Pixel 7"], viewport: { width: 390, height: 844 } } },
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 800 } } },
  ],
  webServer: [
    {
      command: "node tests/support/auth-server.mjs",
      env: { PORT: String(authPort) },
      url: `http://localhost:${authPort}/health`,
      reuseExistingServer: true,
    },
    {
      // Run `npm run build` first, with the same two NEXT_PUBLIC values.
      command: `npx next start -p ${port}`,
      env: {
        DATABASE_URL: database,
        DIRECT_URL: database,
        NEXT_PUBLIC_SUPABASE_URL: `http://localhost:${authPort}`,
        NEXT_PUBLIC_SUPABASE_ANON_KEY: "test",
        // Suggestions go to the stand-in server, never to GitHub.
        GITHUB_API_URL: `http://localhost:${authPort}/github`,
        GITHUB_ISSUES_TOKEN: "test",
        ADMIN_USER_IDS: "00000000-0000-4000-8000-000000000001",
      },
      url: `http://localhost:${port}/login`,
      reuseExistingServer: true,
    },
  ],
});
