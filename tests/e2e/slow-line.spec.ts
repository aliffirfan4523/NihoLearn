import { expect, test } from "@playwright/test";
import { signUp } from "../support/account";

// A request that is taken and never answered, as on a stalled connection.
test("a request with no answer gives up and says so", async ({ page }) => {
  test.setTimeout(90_000);
  await signUp(page.request);
  await page.goto("/words");
  await page.waitForLoadState("networkidle");
  await page.route("**/api/lists", () => {});
  const name = page.getByLabel("Name of a new list");
  await name.fill("Food");
  const make = page.getByRole("button", { name: "Make the list" });
  await make.click();
  await expect(make).toBeDisabled();
  await expect(page.getByText("That was not saved. Please try again.")).toBeVisible({ timeout: 30_000 });
  await expect(make).toBeEnabled();
});
