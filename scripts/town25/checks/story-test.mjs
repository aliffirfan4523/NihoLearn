// Checks the locks, then plays the whole story and every side quest, writing every letter with the mouse: node story-test.mjs <dir holding index.html>
// Screenshots go in that folder. SIZE=phone or sideways for the small screens.
import { chromium } from "@playwright/test";
const [dir] = process.argv.slice(2);
const sizes = { desktop: { viewport: { width: 1280, height: 720 } }, phone: { viewport: { width: 360, height: 640 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }, sideways: { viewport: { width: 793, height: 340 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true } };
const size = process.env.SIZE ?? "desktop";
const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROME });
const page = await (await browser.newContext(sizes[size])).newPage();
const problems = [];
page.on("pageerror", (e) => problems.push(e.message));
await page.goto(`file://${dir}/index.html`);
await page.waitForFunction(() => window.sample);
await page.waitForTimeout(500);
let shots = 0;
const shot = (name) => page.screenshot({ path: `${dir}/story-${size}-${name}.png` });

/** The strokes traced so far, by letter: a letter already written in the town is asked from memory straight away. */
const byLetter = {};
/** Writes what the square asks, with the mouse: copies the pale guide, then repeats it from memory. */
async function write() {
  const svg = page.locator("#write svg");
  let learned = [];
  const stroke = async (pts) => { await page.mouse.move(...pts[0]); await page.mouse.down(); for (const p of pts.slice(1)) await page.mouse.move(...p); await page.mouse.up(); };
  let done = 0;
  while (await page.locator("#write").count()) {
    const next = page.locator("#write button", { hasText: /Now from|Next letter|Done|Try again/ });
    if (await next.isVisible()) {
      const label = await next.textContent();
      if (label === "Try again") { problems.push("a letter drawn from the guide did not pass from memory"); return false; }
      if (label !== "Now from memory") { learned = []; done = 0; }
      await next.click(); continue;
    }
    const heading = await page.locator("#write-chars").textContent();
    const memory = heading.includes("from memory");
    const shown = heading.split("   ")[0].split(" ");
    const chars = [...(await page.locator("#write").getAttribute("aria-label")).slice("Write ".length)];
    const at = memory ? shown.indexOf("？") : shown.indexOf("？") < 0 ? shown.length - 1 : shown.indexOf("？") - 1;
    if (memory && !done && !learned.length) learned = byLetter[chars[at]] ?? [];
    if (!memory) {
      const pts = await svg.evaluate((s) => {
        const guide = [...s.querySelectorAll("path")].find((p) => p.getAttribute("stroke") === "#C9B6EF");
        const box = s.getBoundingClientRect(), long = guide.getTotalLength();
        return Array.from({ length: 25 }, (_, i) => { const q = guide.getPointAtLength((long * i) / 24); return [box.left + (q.x / 109) * box.width, box.top + (q.y / 109) * box.height]; });
      });
      learned.push(pts);
      byLetter[chars[at]] = learned;
      await stroke(pts);
    } else {
      if (done >= learned.length) { problems.push("memory round asked for more strokes than traced"); return false; }
      await stroke(learned[done++]);
    }
  }
  return true;
}

const next = () => page.evaluate(() => window.sample.story.next());

// Before any chapter: the old town is shut on foot, and the other regions are not sold at the airport.
const locks = await page.evaluate(async () => {
  const s = window.sample, wait = () => new Promise((r) => setTimeout(r, 300));
  Object.assign(s.me, { x: 420, y: 300, target: null });
  await wait();
  const found = [];
  if (s.me.y < 486) found.push("walked into the shut old town");
  s.enter("airport");
  s.room.spots[0].act();
  if ([...document.querySelectorAll("#menu-rows button")].filter((b) => !b.disabled).length) found.push("a ticket to a shut region is on sale");
  s.game.closeMenu();
  s.out({ x: 1000, y: 700 });
  return found;
});
problems.push(...locks);
for (let turn = 0; turn < 200; turn++) {
  const goal = await next();
  if (!goal) break;
  const reached = await page.evaluate(async (at) => {
    const s = window.sample;
    if (s.room) s.out({ x: 1000, y: 700 });
    s.game.closeMenu();
    if ("room" in at) return s.enter(at.room) || "no room " + at.room;
    const p = s.people.find((p) => p.name === at.person);
    if (!p) return "no person " + at.person;
    Object.assign(s.me, { x: p.x, y: p.y + 14, target: null });
    await new Promise((r) => setTimeout(r, 700));
    if (Math.hypot(s.me.x - p.x, s.me.y - p.y) > 30) return "shut out from " + at.person;
    Object.assign(s.me, { x: p.x, y: p.y + 14 });
    await new Promise((r) => setTimeout(r, 200));
    return true;
  }, goal.at);
  if (reached !== true) { problems.push(`${goal.id} step ${goal.step}: ${reached}`); break; }
  if ("person" in goal.at) await page.keyboard.press("KeyE");
  await page.waitForTimeout(250);
  if (!(await page.locator("#menu").isVisible())) { problems.push(`${goal.id} step ${goal.step}: nothing was said`); break; }
  await shot(`${goal.id}-${goal.step}`);
  let tried = 0, noted = false, wrote = false, question = "";
  for (let i = 0; i < 80; i++) {
    // A button lifts when pointed at, so a pointer left on its edge makes it flicker and never hold still.
    await page.mouse.move(1, 1);
    if (await page.locator("#write").count()) {
      if (!wrote) { wrote = true; await shot(`${goal.id}-${goal.step}-write`); }
      if (!(await write())) break;
      continue;
    }
    const now = await next();
    if (!now || now.id !== goal.id || now.step !== goal.step) break;
    if (!(await page.locator("#menu").isVisible())) break;
    const go = page.locator("#menu-rows button", { hasText: "つぎ" });
    if (await go.count()) { await go.first().click(); tried = 0; continue; }
    if (!noted) { noted = true; await shot(`${goal.id}-${goal.step}-ask`); }
    // Counted per question.
    const asked = await page.locator("#menu-ja").textContent();
    // A question about a line must not print its meaning under the words.
    if ((await page.locator("#menu-note").textContent()).includes("Question:") && (await page.evaluate(() => [...document.querySelectorAll("#menu-ja .w")].some((w) => getComputedStyle(w, "::after").content !== "none")))) problems.push(`${goal.id} step ${goal.step}: the answer shows under ${asked}`);
    if (asked !== question) { question = asked; tried = 0; }
    const answers = page.locator("#menu-rows button:not(:disabled)", { hasNotText: "もういちど" });
    await answers.nth(tried++).click();
  }
  const after = await next();
  if (after && after.id === goal.id && after.step === goal.step) { problems.push(`${goal.id} step ${goal.step}: did not move on`); break; }
  console.log("done", goal.id, goal.step);
  // The box that ends a chapter.
  for (let i = 0; i < 3 && (await page.locator("#menu").isVisible()); i++) {
    await shot(`${goal.id}-end`);
    await page.locator("#menu-rows button").first().click();
    await page.waitForTimeout(150);
  }
}
await page.evaluate(() => { const s = window.sample; if (s.room) s.out({ x: 1000, y: 700 }); s.game.closeMenu(); s.story.openLog(); });
await shot("log");
console.log(problems.length ? problems.join("\n") : "no problems");
await browser.close();
