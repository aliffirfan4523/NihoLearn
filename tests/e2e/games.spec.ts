import { PrismaClient } from "@prisma/client";
import { expect, test, type Page } from "@playwright/test";
import { STAGES } from "@/lib/path/stages";
import { helpWords, lastLetter, toChainWords, typedReading } from "@/lib/practice/shiritori";
import { messages } from "@/lib/practice/messages";
import { MONEY, sayPrice, yen } from "@/lib/practice/till";
import { kanaPaths } from "@/lib/strokes";
import { referenceStrokes } from "@/lib/strokes/judge";
import { signUp } from "../support/account";
import { axeFailures } from "../support/axe";
import { drawWithFinger, drawWithMouse } from "../support/handwriting";

const prisma = new PrismaClient({
  datasourceUrl: process.env.TEST_DATABASE_URL ?? "postgresql://lab:lab@localhost:5432/niho",
});
test.afterAll(() => prisma.$disconnect());
test.beforeEach(({ page }) => signUp(page.request).then(() => undefined));

const draw = (page: Page, stroke: Parameters<typeof drawWithMouse>[2]) =>
  (test.info().project.name === "phone" ? drawWithFinger : drawWithMouse)(page, page.getByRole("img", { name: /^Writing square/ }), stroke);

/** The letter on screen and which of its strokes is not drawn. */
async function readPuzzle(page: Page) {
  const square = page.getByRole("img", { name: /one stroke missing/ });
  const shown = await square.locator("path.stroke-ink").evaluateAll((paths) => paths.map((p) => p.getAttribute("d")!));
  const [character, paths] = Object.entries(kanaPaths).find(([, all]) => all.length === shown.length + 1 && shown.every((d) => all.includes(d)))!;
  return { character, gone: paths.findIndex((d) => !shown.includes(d)) };
}

test("practice opens on the games, with the drills one tap away", async ({ page }) => {
  await page.goto("/practice");
  for (const name of ["Missing stroke", "Pairs", "Falling words"]) await expect(page.getByRole("link", { name })).toBeVisible();
  await page.getByRole("link", { name: "Drills" }).click();
  await page.getByRole("link", { name: "Kana quiz" }).click();
  await page.getByRole("link", { name: "Back to practice" }).click();
  await expect(page.getByRole("link", { name: "Kana quiz" })).toBeVisible();
});

test("a missing stroke can be found, missed and shown, and the best score is kept", async ({ page }) => {
  await page.goto("/path/1");
  await page.getByRole("link", { name: /Missing stroke/ }).click();
  await page.getByRole("button", { name: "Start 60 seconds" }).click();
  let puzzle = await readPuzzle(page);
  expect("あいうえおかきくけこ").toContain(puzzle.character);

  await draw(page, [[4, 4], [12, 9], [4, 14]]);
  await expect(page.getByRole("status").filter({ hasText: /\w/ })).toBeVisible();
  expect(await axeFailures(page)).toEqual([]);
  await draw(page, referenceStrokes(puzzle.character)[puzzle.gone]);
  await expect(page.getByText("1 found")).toBeVisible();

  await expect(page.getByRole("button", { name: "Show me" })).toBeEnabled();
  puzzle = await readPuzzle(page);
  await page.getByRole("button", { name: "Show me" }).click();
  await expect(page.getByText("This is the one that was gone.")).toBeVisible();
  await page.getByRole("button", { name: "Stop" }).click();
  await expect(page.getByRole("heading", { name: "1 found" })).toBeVisible();
  // The clock must not start again.
  await page.waitForTimeout(600);
  await expect(page.getByRole("heading", { name: "1 found" })).toBeVisible();
  await expect(page.getByText(new RegExp(`^${puzzle.character} is .* Stroke ${puzzle.gone + 1} was gone`))).toBeVisible();
  expect(await axeFailures(page)).toEqual([]);

  await page.waitForLoadState("networkidle");
  await page.goto("/practice/missing-stroke");
  await expect(page.getByText("Your best: 1 found")).toBeVisible();
});

test("all pairs can be matched, by keyboard too", async ({ page }) => {
  await page.goto("/practice/pairs?stage=1");
  await page.getByRole("button", { name: "Start" }).click();
  const cards = page.locator("main li button");
  await expect(cards).toHaveCount(12);
  const kana = new Map((await prisma.kana.findMany({ where: { type: "hiragana" } })).map((k) => [k.character, k.romaji]));
  const seen: string[] = [];
  for (let i = 0; i < 12; i++) {
    await cards.nth(i).focus();
    await page.keyboard.press("Enter");
    await expect(cards.nth(i)).not.toHaveAttribute("aria-label", /face down/);
    seen.push((await cards.nth(i).innerText()).trim());
    if (i === 1) expect(await axeFailures(page)).toEqual([]);
  }
  for (const [i, face] of seen.entries()) {
    const other = kana.has(face) ? seen.indexOf(kana.get(face)!) : -1;
    if (other < 0 || !(await page.getByRole("button", { name: "Start" }).count() === 0) || (await page.getByRole("heading", { name: /^All 6/ }).count())) continue;
    if ((await cards.nth(i).getAttribute("aria-disabled")) === "true") continue;
    await cards.nth(i).click();
    await cards.nth(other).click();
  }
  await expect(page.getByRole("heading", { name: /^All 6 pairs in \d+ turns$/ })).toBeVisible();
  await page.getByRole("link", { name: "Back to stage 1" }).last().click();
  await expect(page.getByRole("heading", { level: 1, name: STAGES[0].title })).toBeVisible();
});

test("shiritori: wrong words are explained, ten words win, and ん loses", async ({ page }) => {
  test.setTimeout(90_000);
  const all = toChainWords(await prisma.vocabulary.findMany({ where: { level: "N5" } }));
  // Words that leave Tama plenty to say, so the game goes the full ten.
  const easy = all.filter((w) => !"るずぬぢづ".includes(lastLetter(w.reading)));
  const tama = page.locator("[aria-live=polite]");
  const say = async (text: string) => {
    await page.getByRole("textbox").fill(text);
    await page.getByRole("button", { name: "Say it" }).click();
  };
  const tamasLast = async () => {
    const lines = (await tama.innerText()).split("\n").map((l) => l.trim()).filter(Boolean);
    // A word in kanji has its reading under it.
    return typedReading(/^[ぁ-んー]+$/.test(lines[2]) ? lines[2] : lines[1]);
  };
  await page.goto("/practice/shiritori");
  await page.getByRole("button", { name: "Start" }).click();

  let said = await tamasLast();
  const wrong = all.find((w) => !"かきくけこさしすせそたちつてとはひふへほ".includes(w.reading[0]) && w.reading[0] !== lastLetter(said))!;
  await say(wrong.reading);
  await expect(page.getByText(`That starts with ${wrong.reading[0]}.`)).toBeVisible();
  await say(`${lastLetter(said)}ぬぬぬぬ`);
  await expect(page.getByText("That word is not on our list.")).toBeVisible();
  expect(await axeFailures(page)).toEqual([]);

  const used = new Set<string>();
  for (let i = 1; i <= 10; i++) {
    said = await tamasLast();
    used.add(said);
    if (i === 2) {
      await page.getByRole("button", { name: "Help me" }).click();
      expect(await axeFailures(page)).toEqual([]);
      const first = page.getByRole("group", { name: "Words you could say" }).getByRole("button").first();
      used.add(typedReading(await first.locator("span").first().innerText()));
      await first.click();
    } else {
      const [mine] = helpWords(lastLetter(said), easy, all, used);
      used.add(mine.reading);
      await say(mine.reading);
    }
    if (i < 10) await expect(page.getByText(`${i} of 10 words`)).toBeVisible();
  }
  await expect(page.getByRole("heading", { name: "Tama gives up. You win." })).toBeVisible();
  await expect(page.getByText("9 words without help.")).toBeVisible();
  expect(await axeFailures(page)).toEqual([]);

  // A word from a higher level is known too, and one ending in ん ends the game.
  await page.getByRole("button", { name: "Go again" }).click();
  await expect(page.getByText("Your best: 9 words without help")).toBeVisible();
  await page.getByRole("button", { name: "Start" }).click();
  const letter = lastLetter(await tamasLast());
  const ending = await prisma.vocabulary.findFirst({ where: { reading: { startsWith: letter, endsWith: "ん" }, NOT: [{ reading: { contains: "～" } }, { reading: { contains: ";" } }] } });
  test.skip(!ending, `no word from ${letter} to ん`);
  await say(ending!.reading);
  await expect(page.getByRole("heading", { name: /ends in ん, so Tama wins\./ })).toBeVisible();
});

test("shop till: the right money is accepted, the wrong money is explained", async ({ page }) => {
  // A sound that plays, and then one that fails: the price must still be readable.
  let sound = true;
  const silence = Buffer.concat([Buffer.from("524946462c00000057415645666d74201000000001000100401f0000803e0000020010006461746108000000", "hex"), Buffer.alloc(8)]);
  await page.route(/\/api\/tts|\/voices\//, (route) => (sound ? route.fulfill({ contentType: "audio/wav", body: silence }) : route.abort()));
  await page.goto("/path/11");
  await page.getByRole("link", { name: /Shop till/ }).click();
  await page.getByRole("button", { name: "Start" }).click();
  const byReading = new Map(Array.from({ length: 100 }, (_, i) => [sayPrice((i + 1) * 10), (i + 1) * 10]));
  for (let i = 1; i <= 8; i++) {
    await expect(page.getByText(`${i} of 8`)).toBeVisible();
    if (sound) await page.getByRole("button", { name: "Show kana" }).click();
    else await expect(page.getByText("We could not play the sound, so here is the price in kana.")).toBeVisible();
    let left = byReading.get((await page.locator("main p[lang=ja]").innerText()).trim())!;
    if (i === 1) {
      await page.getByRole("button", { name: "Put down 10,000 yen" }).click();
      await page.getByRole("button", { name: "Take back 10,000 yen" }).click();
      await page.getByRole("button", { name: "Put down 10 yen" }).click();
      expect(await axeFailures(page)).toEqual([]);
      await page.getByRole("button", { name: "Pay" }).click();
      await expect(page.getByText(/Not quite\. It was .* You paid 10 yen\./)).toBeVisible();
      expect(await axeFailures(page)).toEqual([]);
    } else {
      for (const money of MONEY) {
        for (; left >= money; left -= money) await page.getByRole("button", { name: `Put down ${yen(money)}`, exact: true }).click();
      }
      await page.getByRole("button", { name: "Pay" }).click();
      await expect(page.getByText(/Right\. It was/)).toBeVisible();
    }
    sound = i < 4;
    // The button takes the focus, so the keyboard goes on by itself.
    await expect(page.getByRole("button", { name: i === 8 ? "Finish" : "Next price" })).toBeFocused();
    await page.keyboard.press("Enter");
  }
  await expect(page.getByRole("heading", { name: "7 of 8 right" })).toBeVisible();
});

test("quick reply: tells natural, stiff and wrong replies apart", async ({ page }) => {
  await page.goto("/path/20");
  await page.getByRole("link", { name: /Quick reply/ }).click();
  await page.getByRole("button", { name: "Start" }).click();
  const verdicts = { natural: "Sounds natural.", stiff: "Correct, but stiff.", wrong: "That does not fit." } as const;
  const plan = ["stiff", "wrong", "natural", "natural", "natural"] as const;
  for (const [i, kind] of plan.entries()) {
    await expect(page.getByText(`${i + 1} of 5`)).toBeVisible();
    const chat = await page.getByRole("region", { name: /^Chat with/ }).innerText();
    const message = messages.find((m) => chat.includes(m.text.japanese))!;
    if (i === 0) expect(await axeFailures(page)).toEqual([]);
    await page.getByRole("region", { name: "Your reply" }).getByText(message[kind].japanese, { exact: true }).click();
    await expect(page.getByText(verdicts[kind])).toBeVisible();
    if (kind === "wrong") await expect(page.getByText(message.whyWrong)).toBeVisible();
    if (kind !== "natural") {
      await expect(page.getByText(message.natural.japanese, { exact: true })).toBeVisible();
      expect(await axeFailures(page)).toEqual([]);
    }
    await expect(page.getByRole("button", { name: i === 4 ? "Finish" : "Next message" })).toBeFocused();
    await page.keyboard.press("Enter");
  }
  await expect(page.getByRole("heading", { name: "3 of 5 natural, 1 stiff" })).toBeVisible();
});

test("looking up a word needs an account", async ({ playwright, baseURL }) => {
  const visitor = await playwright.request.newContext({ baseURL });
  expect((await visitor.get("/api/words?say=neko")).status()).toBe(401);
  await visitor.dispose();
});
