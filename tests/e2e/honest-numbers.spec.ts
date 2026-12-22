import { expect, test } from "@playwright/test";
import { signUp } from "../support/account";

test("a new learner sees empty progress, not made-up numbers", async ({ page }) => {
  await signUp(page.request);

  await page.goto("/profile");
  await expect(page.getByText("Days you study will fill in here.")).toBeVisible();
  await expect(page.getByText(/^0\/\d+ items 0%$/)).toHaveCount(5);

  await page.goto("/progress/conjugation");
  await expect(page.getByText("Not practised yet")).toHaveCount(15);
  await expect(page.getByText("Your accuracy shows here after your first drill.")).toBeVisible();

  await page.goto("/progress/vocabulary");
  await expect(page.getByText("Words you mark as Learning show here.")).toBeVisible();

  await page.goto("/n5");
  await expect(page.getByText("0/15 mastered")).toBeVisible();
});

test("answers count at once, and only for real content", async ({ page }) => {
  await signUp(page.request);
  const post = async (url: string, data: object) => {
    const response = await page.request.post(url, { data });
    expect(response.ok(), url).toBe(true);
  };

  await page.goto("/n5");
  const words = page.locator('main a[href="/n5/vocabulary"]');
  await expect(words).toContainText("0/718 mastered");

  // The listening quiz knows 会う by its text, the word list by its id. It is one word.
  await post("/api/vocab", { batch: [{ wordId: "会う", level: "N5", status: "mastered" }] });
  await post("/api/vocab", { wordId: "n5_v0002", level: "N5", status: "mastered" });
  // Older quizzes saved grammar rows that are not lessons.
  await post("/api/grammar", { grammarId: "particle_1", level: "N5", status: "mastered" });
  await post("/api/sessions", {
    durationMinutes: 4,
    level: "N5",
    activities: ["conjugation", "grammar"],
    notes: JSON.stringify({ score: 3, total: 4, formResults: { te_form: [3, 4] } }),
  });

  await page.reload();
  await expect(words).toContainText("1/718 mastered");
  await expect(page.getByText("0/15 mastered")).toBeVisible();

  await page.goto("/progress/conjugation");
  await expect(page.getByText("3 of 4 correct")).toBeVisible();
  await expect(page.getByText("From your 4 saved answers.")).toBeVisible();

  await page.goto("/profile");
  await expect(page.getByText("Days studied: 1")).toBeVisible();
});
