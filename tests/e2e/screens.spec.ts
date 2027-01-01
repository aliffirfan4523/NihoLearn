import { expect, test } from "@playwright/test";
import { signUp } from "../support/account";
import { axeFailures } from "../support/axe";

const SIGNED_IN = [
  "/", "/start", "/level", "/level?test=N4", "/lesson", "/lesson?row=ka", "/lesson?stage=10&words=1",
  "/path", "/path/1", "/path/10", "/path/24", "/path/32", "/path/25/talk_un", "/path/6/combined", "/path/9/n5_g001", "/path/17/talk_teru", "/path/10/check", "/path/99", "/path/1/nothing",
  "/word", "/kana", "/kana/katakana", "/kana/ぬ", "/n5", "/n5/kanji", "/n5/kanji?q=water", "/n5/kanji?q=zzz", "/n5/kanji/日", "/n5/vocabulary", "/n5/grammar", "/n4/grammar", "/n4", "/everyday",
  "/practice", "/practice/kana", "/practice/kanji?kanji=日", "/practice/mixed", "/practice/listening", "/practice/vocab-cloze", "/practice/kana-speed",
  "/practice/dictation", "/practice/shadowing", "/practice/shadowing?lines=story_tama_me",
  "/practice/vocabulary", "/read", "/practice/numbers?kind=time&way=read", "/practice/numbers?kind=counting", "/practice/vocabulary?level=n1&way=japanese", "/practice/kanji-quiz", "/practice/kanji-quiz?level=n2&ask=reading", "/practice/kana-quiz",
  "/practice/everyday", "/practice/everyday?group=short", "/practice/particles", "/practice/particles?level=n3", "/practice/sentence-scramble", "/practice/conjugation",
  "/practice/conjugation?forms=next", "/practice?show=drills", "/practice/missing-stroke", "/practice/teach-tama", "/practice/missing-stroke?stage=10", "/practice/pairs", "/practice/shop-till", "/practice/quick-reply", "/practice/quick-reply?stage=20", "/practice/quick-reply?stage=29", "/practice/shadowing?lines=path_counter", "/practice/shadowing?lines=path_story", "/path/24", "/practice/shop-till?stage=11", "/practice/shadowing?lines=path_shop", "/path/11", "/path/11/start_ikura", "/practice/pairs?stage=10", "/practice/shiritori", "/practice/falling-words", "/practice/falling-words?stage=1", "/practice/falling-words?stage=10",
  "/street", "/stories", "/stories/songs", "/stories/story_tama_me", "/stories/story_two_knocks", "/profile", "/friends", "/friends/me", "/progress", "/settings", "/settings/data", "/words", "/settings/password", "/sources", "/whats-new", "/suggest", "/no/such/page",
];
const SIGNED_OUT = ["/login", "/login?error=oauth", "/login?error=link", "/login/reset", "/signup", "/sources", "/terms", "/privacy", "/whats-new", "/suggest"];

for (const colorScheme of ["light", "dark"] as const) {
  for (const [who, paths] of [["a learner", SIGNED_IN], ["a visitor", SIGNED_OUT]] as const) {
    test(`every screen for ${who} is readable, labelled and fits, ${colorScheme}`, async ({ page }) => {
      test.setTimeout(240_000);
      await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
      if (who === "a learner") await signUp(page.request);
      for (const path of paths) {
        await page.goto(path);
        await expect(page.getByRole("heading", { level: 1 }), path).toHaveCount(1);
        expect.soft(await axeFailures(page), path).toEqual([]);
        const spill = await page.evaluate((width) => document.documentElement.scrollWidth - width, page.viewportSize()!.width);
        expect.soft(spill, `${path} spills sideways`).toBeLessThanOrEqual(0);
        // The picture behind the heading runs from edge to edge, never short of it or over the menu.
        const out = await page.evaluate(() => {
          const band = document.querySelector("main .bleed")?.getBoundingClientRect();
          const main = document.querySelector("main")!;
          // Hidden while a game is played on a phone.
          return band?.width ? Math.round(Math.max(Math.abs(band.left - main.getBoundingClientRect().left), Math.abs(band.width - main.clientWidth))) : 0;
        });
        expect.soft(out, `${path} heading picture is off the page`).toBeLessThanOrEqual(1);
      }
    });
  }
}

test("put-away pages lead somewhere useful", async ({ page }) => {
  await signUp(page.request);
  for (const [from, to] of [["/stats", "/progress"], ["/profile/settings", "/settings"], ["/practice/exam", "/practice"], ["/practice/words", "/practice/vocabulary"], ["/practice/reverse-translation", "/practice/vocabulary"], ["/practice/reading", "/stories"], ["/roadmap", "/"]]) {
    await page.goto(from);
    expect(new URL(page.url()).pathname).toBe(to);
  }
});

test("a quiz can be done with the keyboard alone", async ({ page }) => {
  await signUp(page.request);
  await page.goto("/practice/vocab-cloze");
  for (let question = 1; question <= 3; question++) {
    await expect(page.getByText(new RegExp(`^${question} of \\d+$`))).toBeVisible();
    await page.locator("main button:enabled").first().focus();
    await page.keyboard.press("Enter");
    // Focus moves to Next by itself.
    await expect(page.getByRole("button", { name: "Next" })).toBeFocused();
    expect(await axeFailures(page)).toEqual([]);
    await page.keyboard.press("Enter");
  }
});

test("the first Tab skips the menu", async ({ page }) => {
  await signUp(page.request);
  await page.goto("/practice");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#content")).toBeFocused();
});

test("being offline is explained", async ({ page, context }) => {
  await signUp(page.request);
  await page.goto("/kana");
  await context.setOffline(true);
  await expect(page.getByText("You are offline.")).toBeVisible();
  await context.setOffline(false);
  await expect(page.getByText("You are offline.")).toBeHidden();
});

test("a sound that cannot play is explained", async ({ page }) => {
  await signUp(page.request);
  await page.route(/\/api\/tts|\/voices\//, (route) => route.fulfill({ status: 502 }));
  await page.goto("/kana/ぬ");
  await page.getByRole("button", { name: "Play ぬ" }).first().click();
  await expect(page.getByText("We could not play that sound.")).toBeVisible();
});
