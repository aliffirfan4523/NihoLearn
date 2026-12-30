import { expect, test, type Page } from "@playwright/test";
import { QUESTS, whereIs, type Quest } from "@/lib/street/quests/quests";
import { START, type TownSave } from "@/lib/street/save";
import { signUp } from "../support/account";
import { axeFailures } from "../support/axe";
import { pressMap } from "../support/map";

const note = (page: Page) => page.locator("[data-note]");
const panel = (page: Page) => page.locator("[data-street-game]");
const balloon = (page: Page) => panel(page).locator("[data-balloon]");
const tag = (page: Page) => page.getByRole("region", { name: "Your quest" });

let rev = 10;
const haveSave = async (page: Page, save: Partial<TownSave>) => expect((await page.request.put("/api/town", { data: { ...START, rev: (rev += 10), ...save } })).ok()).toBe(true);

/** Everything in the scene can be seen, and the face is between the words and the box. */
async function fits(page: Page) {
  for (const button of await panel(page).getByRole("button").all()) await expect(button).toBeInViewport({ ratio: 1 });
  await expect(balloon(page)).toBeInViewport({ ratio: 1 });
  await expect(async () => {
    const [words, box] = [(await balloon(page).boundingBox())!, (await panel(page).locator(".walk-box-inside").boundingBox())!];
    expect(box.y - (words.y + words.height)).toBeGreaterThan(40);
  }).toPass({ timeout: 3000 });
}

/** Goes to whoever has the next chapter and starts it. */
async function visit(page: Page, quest: Quest, at: number) {
  const { area, x, place } = whereIs(quest.chapters[at].who);
  const id = place ? await placeId(quest.chapters[at].who) : null;
  await page.goto(id ? `/street?place=${id}` : `/street?at=${area}`);
  if (id) {
    await expect(note(page)).toBeInViewport();
    await page.keyboard.down("ArrowRight");
    await expect(note(page)).toContainText("Has something for your story.", { timeout: 15_000 });
    await page.keyboard.up("ArrowRight");
  } else {
    await expect(note(page)).toBeInViewport();
    await pressMap(page, x);
    await expect(note(page)).toContainText("Has something for your story.", { timeout: 20_000 });
  }
  await expect(page.getByTestId("tama")).toHaveAttribute("data-now", "stand", { timeout: 15_000 });
  await note(page).getByRole("button", { name: /^Story/ }).or(page.getByRole("button", { name: "Story", exact: true })).first().click();
}
const placeId = async (who: string) => (await import("@/lib/street/town")).PLACES.find(({ host, visitor }) => host === who || visitor === who)!.id;

/** Answers a chapter right, to its end. */
async function play(page: Page, quest: Quest, at: number, check: (page: Page) => Promise<void> = async () => {}) {
  const { lines, spell, next } = quest.chapters[at];
  for (const line of lines) {
    await expect(balloon(page)).toContainText(line.text.japanese);
    await check(page);
    const reply = "answers" in line ? line.answers[0].reply : line.right;
    await panel(page).getByRole("list", { name: "Your reply" }).getByRole("button", { name: reply.japanese }).click();
    if ("answers" in line) await expect(balloon(page)).toContainText(line.answers[0].then.japanese);
    await check(page);
    await panel(page).getByRole("button", { name: "Next", exact: true }).click();
  }
  if (spell) {
    await expect(balloon(page)).toContainText(spell.ask.japanese);
    await check(page);
    for (const letter of spell.answer) await panel(page).getByRole("list", { name: "Letters" }).locator("button:enabled", { hasText: letter }).first().click();
  }
  await expect(balloon(page)).toContainText(next.japanese);
  await check(page);
}

test.beforeEach(async ({ page }) => {
  await signUp(page.request);
  await page.addInitScript(() => localStorage.setItem("niholearn-street-tutorial", "done"));
});

test("a quest is picked from the list and followed to its end", async ({ page }) => {
  test.setTimeout(180_000);
  const quest = QUESTS[0];
  await page.goto("/street?at=town");
  await page.getByRole("button", { name: "Quests", exact: true }).click();
  await expect(panel(page)).toContainText("Quests: 0 of 8 done");
  expect(await axeFailures(page)).toEqual([]);
  await panel(page).getByRole("button", { name: `Start ${quest.title}` }).click();
  await expect(tag(page)).toContainText(quest.start.japanese);
  await expect(tag(page)).not.toContainText(quest.start.english);
  await tag(page).getByRole("button", { name: "Hint" }).click();
  await expect(tag(page)).toContainText(quest.start.english);
  await expect(page.locator("[data-goal]")).toHaveCount(1);

  for (let at = 0; at < quest.chapters.length; at++) {
    await visit(page, quest, at);
    await play(page, quest, at);
    const last = at === quest.chapters.length - 1;
    await expect(panel(page)).toContainText(last ? "Quest done" : "Listen for where to go next.");
    await panel(page).getByRole("button", { name: last ? "Done" : "Let's go" }).click();
    if (!last) await expect(tag(page)).toContainText(quest.chapters[at].next.japanese);
  }
  await expect(tag(page)).toHaveCount(0);
  await expect(page.getByRole("button", { name: /Your bag. You have 1,300 yen/ })).toBeVisible();
});

test("on a phone held upright no button lies over where the story goes next", async ({ page, isMobile }) => {
  test.skip(!isMobile, "Phones only");
  // A fat purse makes the corner wider, and its buttons wrap into rows.
  await haveSave(page, { money: 12000, story: { now: QUESTS[0].id, at: {}, done: [] } });
  await page.goto("/street");
  await expect(tag(page)).toBeVisible();
  await expect(page.getByRole("button", { name: "Events of the year" })).toBeVisible();
  await expect.poll(() => tag(page).evaluate((box) => [...box.querySelectorAll("p, button")].filter((thing) => {
    const r = thing.getBoundingClientRect();
    return [0.1, 0.5, 0.9].some((fx) => document.elementFromPoint(r.left + r.width * fx, r.top + r.height / 2)?.closest("[data-corner]"));
  }).length)).toBe(0);
});

test("a reply that does not fit has to be tried again", async ({ page }) => {
  const quest = QUESTS[0];
  await haveSave(page, { story: { now: quest.id, at: {}, done: [] } });
  await visit(page, quest, 0);
  const line = quest.chapters[0].lines[0];
  if ("answers" in line) throw new Error("This line has no wrong reply");
  await panel(page).getByRole("button", { name: line.wrong[0].japanese }).click();
  await expect(panel(page)).toContainText("That does not fit.");
  await expect(panel(page)).not.toContainText(line.right.japanese);
  await panel(page).getByRole("button", { name: "Try again" }).click();
  await expect(balloon(page)).toContainText(line.text.japanese);
  await play(page, quest, 0);
  await expect(panel(page)).toContainText("+50 yen");
});

for (const [name, size] of Object.entries({ "a phone": { width: 360, height: 640 }, "a phone on its side": { width: 793, height: 226 } })) {
  for (const quest of QUESTS) {
    test(`every chapter of ${quest.title} fits ${name}`, async ({ page }, { project }) => {
      test.skip(project.name !== "phone", "The sizes are set here.");
      test.setTimeout(400_000);
      await page.setViewportSize(size);
      for (let at = 0; at < quest.chapters.length; at++) {
        await haveSave(page, { story: { now: quest.id, at: { [quest.id]: at }, done: [] } });
        await visit(page, quest, at);
        await test.step(`step ${at}`, () => play(page, quest, at, fits));
      }
    });
  }
}
