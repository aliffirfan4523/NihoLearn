import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

/** Contrast, missing labels and other failures axe can find, as short lines. */
export async function axeFailures(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" ")}`);
}
