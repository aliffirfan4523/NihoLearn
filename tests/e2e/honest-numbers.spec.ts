import { expect, test } from "@playwright/test";
import { grammarByLevel } from "../../lib/data/grammar";
import { signUp } from "../support/account";

const bar = (name: string) => ({ name, exact: true });

test("a new learner sees empty progress, not made-up numbers", async ({ page }) => {
  await signUp(page.request);

  await page.goto("/progress");
  await expect(page.getByText("Days you study get a red circle.")).toBeVisible();
  await expect(page.getByText("Letters you miss twice from memory show here.")).toBeVisible();
  const bars = page.getByRole("progressbar");
  await expect(bars).toHaveCount(4);
  for (const item of await bars.all()) await expect(item).toHaveAttribute("aria-valuenow", "0");

  await page.goto("/n5");
  await expect(page.getByRole("progressbar", bar("Grammar known"))).toHaveAttribute("aria-valuemax", String(grammarByLevel.n5.length));
  await expect(page.getByRole("progressbar", bar("Grammar known"))).toHaveAttribute("aria-valuenow", "0");
});

test("answers count at once, and only for real content", async ({ page }) => {
  await signUp(page.request);
  const post = async (url: string, data: object) => {
    const response = await page.request.post(url, { data });
    expect(response.ok(), url).toBe(true);
  };
  const words = page.getByRole("progressbar", bar("N5 words"));

  await page.goto("/progress");
  await expect(words).toHaveAttribute("aria-valuemax", "718");

  // Older quizzes know 会う by its text, the word list by its id. It is one word.
  await post("/api/vocab", { batch: [{ wordId: "会う", level: "N5", status: "mastered" }] });
  await post("/api/vocab", { wordId: "n5_v0002", level: "N5", status: "mastered" });
  // Older quizzes saved grammar rows that are not lessons.
  await post("/api/grammar", { grammarId: "particle_1", level: "N5", status: "mastered" });
  await post("/api/sessions", { durationMinutes: 4, level: "N5", activities: ["dictation"] });

  await page.reload();
  await expect(words).toHaveAttribute("aria-valuenow", "1");
  await expect(page.getByText("1 day studied this month.")).toBeVisible();
  await expect(page.getByRole("img", { name: "Studied" })).toHaveCount(1);

  await page.goto("/n5");
  await expect(page.getByRole("progressbar", bar("Grammar known"))).toHaveAttribute("aria-valuenow", "0");
});
