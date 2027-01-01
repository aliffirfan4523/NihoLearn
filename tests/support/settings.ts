import type { Page } from "@playwright/test";

export type SettingGroup = "Lessons" | "Writing" | "Sound" | "Screen and app" | "Account and help";

/** Goes to Settings, where each kind of setting is shut, and opens the ones named. */
export async function openSettings(page: Page, ...groups: SettingGroup[]) {
  await page.goto("/settings");
  for (const name of groups) await openGroup(page, name);
}

export async function openGroup(page: Page, name: SettingGroup) {
  await page.locator("summary").filter({ has: page.getByRole("heading", { level: 2, name, exact: true }) }).click();
}
