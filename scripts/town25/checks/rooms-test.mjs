// Visits every room of a module: node rooms-test.mjs <dir holding index.html> [id ...]. Screenshots go in that folder.
import { chromium } from "@playwright/test";
const [dir, ...only] = process.argv.slice(2);
const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROME });
const problems = [];
const sizes = { desktop: { viewport: { width: 1280, height: 720 } }, phone: { viewport: { width: 360, height: 640 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }, sideways: { viewport: { width: 793, height: 226 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true } };
for (const [name, options] of Object.entries(sizes)) {
  const page = await (await browser.newContext(options)).newPage();
  // Every place open: these checks jump about.
  await page.addInitScript(() => localStorage.getItem("niholearn-2.5d-save") ?? localStorage.setItem("niholearn-2.5d-save", JSON.stringify({ flags: { story_open: true } })));
  page.on("pageerror", (e) => problems.push(`${name} ${await_id}: ${e.message}`));
  page.on("console", (m) => m.type() === "error" && !m.text().includes("ERR_FILE_NOT_FOUND") && problems.push(`${name}: ${m.text()}`));
  var await_id = "";
  await page.goto(`file://${dir}/index.html`);
  await page.waitForFunction(() => window.sample);
  const ids = only.length ? only : await page.evaluate(() => window.sample.rooms);
  for (const id of ids) {
    await_id = id;
    const info = await page.evaluate((id) => {
      const s = window.sample;
      if (s.room) s.out({ x: 1000, y: 700 });
      if (!s.enter(id)) return null;
      const r = s.room, C = 2, cols = Math.ceil(r.w / C), seen = new Set(), open = [[Math.round(s.me.x / C), Math.round(s.me.y / C)]];
      while (open.length) {
        const [x, y] = open.pop(), k = y * cols + x;
        if (x < 0 || y < 0 || x >= cols || y * C > r.h || seen.has(k) || s.solid(x * C, y * C)) continue;
        seen.add(k);
        open.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
      }
      const reach = (p) => [...seen].some((k) => Math.hypot((k % cols) * C - p.x, Math.floor(k / cols) * C - p.y) <= (p.reach ?? 14));
      return { spots: r.spots.map((p) => `${p.label}:${p.name ?? ""}`), unreachable: r.spots.filter((p) => !reach(p)).map((p) => `${p.label}:${p.name ?? ""} at ${p.x},${p.y}`), startSolid: s.solid(s.me.x, s.me.y) };
    }, id);
    if (!info) { problems.push(`no room ${id}`); continue; }
    if (info.unreachable.length) problems.push(`${id} unreachable: ${info.unreachable}`);
    if (info.startSolid) problems.push(`${id}: Tama starts inside something`);
    await page.waitForTimeout(150);
    await page.screenshot({ path: `${dir}/${name}-${id}.png` });
    // Use every spot once, from a fresh room each time, and picture whatever it opens.
    if (name === "desktop") for (let i = 0; i < info.spots.length; i++) {
      await page.evaluate(([id, i]) => { const s = window.sample; s.out({ x: 1000, y: 700 }); s.enter(id); s.room.spots[i]?.act(); }, [id, i]);
      await page.waitForTimeout(100);
      if (i < 4) await page.screenshot({ path: `${dir}/${name}-${id}-spot${i}.png` });
    }
    console.log(name, id, name === "desktop" ? info.spots.join(" | ") : "");
  }
}
console.log(problems.length ? problems.join("\n") : "no problems");
await browser.close();
