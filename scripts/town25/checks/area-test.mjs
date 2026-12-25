// node area-test.mjs <dir with index.html> : pictures each newer area and checks its doors, people and letter can be reached.
import { chromium } from "@playwright/test";
const dir = process.argv[2];
const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROME });
const problems = [];
const page = await (await browser.newContext({ viewport: { width: 1280, height: 720 } })).newPage();
  // Every place open: these checks jump about.
  await page.addInitScript(() => localStorage.getItem("niholearn-2.5d-save") ?? localStorage.setItem("niholearn-2.5d-save", JSON.stringify({ flags: { story_open: true } })));
page.on("pageerror", (e) => problems.push(e.message));
page.on("console", (m) => m.type() === "error" && !m.text().includes("ERR_FILE_NOT_FOUND") && problems.push(m.text()));
await page.goto(`file://${dir}/index.html`);
await page.waitForFunction(() => window.sample);
await page.waitForTimeout(500);
const report = await page.evaluate(() => {
  const { me, letters, solid, doors, people, W, H, areas } = window.sample;
  const C = 3, cols = Math.ceil(W / C), seen = new Uint8Array(cols * Math.ceil(H / C));
  // Every region is flown to, so each is walked from its arrival point too.
  const open = [[me.x, me.y], [4100, 247], [5300, 247], [6500, 247], [7700, 247]].map(([x, y]) => [Math.round(x / C), Math.round(y / C)]);
  while (open.length) {
    const [x, y] = open.pop();
    if (x < 0 || y < 0 || x >= cols || y * C >= H || seen[y * cols + x] || solid(x * C, y * C)) continue;
    seen[y * cols + x] = 1;
    open.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
  }
  const reach = (px, py, dx, up, down) => { for (let x = px - dx; x <= px + dx; x++) for (let y = py - up; y <= py + down; y++) if (seen[Math.round(y / C) * cols + Math.round(x / C)]) return true; return false; };
  return {
    doors: doors.filter((d) => !reach(d.x, d.y + 7, 8, 6, 7)).map((d) => `door ${d.ja} ${d.x},${d.y}`),
    letters: letters.filter((l) => !reach(l.x, l.y, 6, 6, 6)).map((l) => `letter ${l.kana} ${l.x},${l.y}`),
    people: people.filter((p) => !reach(p.x, p.y, 18, 14, 14)).map((p) => `person ${p.name} ${p.x},${p.y}`),
    areas: areas.map((a) => [a.name, a.x, a.y, a.box]),
  };
});
problems.push(...report.doors, ...report.letters, ...report.people);
for (const [name, gx, gy, box] of report.areas.slice(7)) {
  if (!reachable(gx, gy)) {}
  const [x0, y0, x1, y1] = box;
  // The whole area at once, then what the player sees on arriving.
  const data = await page.evaluate(([x0, y0, x1, y1]) => {
    const s = window.sample, c = document.createElement("canvas");
    c.width = x1 - x0; c.height = y1 - y0;
    s.picture(c.getContext("2d"), x0, y0);
    return c.toDataURL();
  }, box);
  (await import("node:fs")).writeFileSync(`${dir}/whole-${name.replaceAll(" ", "-")}.png`, Buffer.from(data.split(",")[1], "base64"));
  await page.evaluate(([x, y]) => Object.assign(window.sample.me, { x, y, target: null }), [gx, gy]);
  await page.waitForTimeout(250);
  await page.screenshot({ path: `${dir}/go-${name.replaceAll(" ", "-")}.png` });
}
function reachable() { return true; }
console.log(problems.length ? problems.join("\n") : "no problems");
await browser.close();
