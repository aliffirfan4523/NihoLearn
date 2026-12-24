import { chromium } from "@playwright/test";
const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROME });
const sizes = {
  desktop: { viewport: { width: 1280, height: 720 } },
  phone: { viewport: { width: 360, height: 640 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true },
  sideways: { viewport: { width: 793, height: 226 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true },
};
for (const [name, options] of Object.entries(sizes)) {
  const page = await (await browser.newContext(options)).newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto(`file://${process.argv[2] ?? process.cwd()}/index.html`);
  await page.waitForFunction(() => window.sample);
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${name}.png` });
  if (name === "desktop") {
    // Everything that matters must be reachable on foot from the start.
    console.log(await page.evaluate(() => {
      const { me, letters, solid, doors, people, W, H } = window.sample;
      const C = 3, cols = Math.ceil(W / C), seen = new Uint8Array(cols * Math.ceil(H / C));
      const open = [[Math.round(me.x / C), Math.round(me.y / C)]];
      while (open.length) {
        const [x, y] = open.pop();
        if (x < 0 || y < 0 || x >= cols || y * C >= H || seen[y * cols + x] || solid(x * C, y * C)) continue;
        seen[y * cols + x] = 1;
        open.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
      }
      const reach = (px, py, dx, up, down) => { for (let x = px - dx; x <= px + dx; x++) for (let y = py - up; y <= py + down; y++) if (seen[Math.round(y / C) * cols + Math.round(x / C)]) return true; return false; };
      return {
        doors: doors.length, shut: doors.filter((d) => !reach(d.x, d.y + 7, 8, 6, 7)).map((d) => d.ja),
        letters: letters.filter((l) => !reach(l.x, l.y, 6, 6, 6)).map((l) => l.kana),
        people: people.filter((p) => !reach(p.x, p.y, 18, 14, 14)).map((p) => p.name),
      };
    }));
    const go = async (i, file) => { await page.keyboard.press("KeyM"); await page.click(`#places button[data-area="${i}"]`); await page.waitForTimeout(250); await page.screenshot({ path: file }); };
    for (let i = 0; i < 7; i++) await go(i, `area-${i}.png`);
    await page.keyboard.press("KeyM"); await page.waitForTimeout(200); await page.screenshot({ path: "map.png" });
    await page.keyboard.press("Escape");
    // Settings: camera distance and time change the picture, and are kept after a reload.
    await page.click("#gear"); await page.click('[data-set="camera"]:text("Far")'); await page.click('[data-set="time"]:text("Night")'); await page.click('[data-set="romaji"]:text("Off")'); await page.fill("#vol-music", "70"); await page.screenshot({ path: "settings.png" });
    console.log("music", await page.evaluate(() => { const a = document.getElementById("theme"); return [a.paused, a.volume, a.error?.code ?? null]; }));
    await page.fill("#vol-music", "0"); console.log("music at 0 paused", await page.evaluate(() => document.getElementById("theme").paused)); await page.fill("#vol-music", "70");
    const before = await page.evaluate(() => window.sample.me.x); await page.keyboard.down("KeyD"); await page.waitForTimeout(300); await page.keyboard.up("KeyD");
    console.log("moved while settings open", (await page.evaluate(() => window.sample.me.x)) - before);
    await page.reload(); await page.waitForFunction(() => window.sample); await page.waitForTimeout(500);
    console.log("kept", await page.evaluate(() => [...document.querySelectorAll('#settings [aria-pressed="true"]')].map((b) => b.textContent).join() + " music " + document.getElementById("vol-music").value));
    await page.evaluate(() => Object.assign(window.sample.me, { x: 122, y: 640, target: null })); await page.waitForTimeout(200); await page.keyboard.press("KeyE"); await page.waitForTimeout(200);
    console.log("romaji shown", await page.isVisible("#romaji"), "meaning shown", await page.isVisible("#en")); await page.keyboard.press("Escape");
    await go(2, "night.png");
    for (const i of [0, 1, 2, 3, 4, 5, 6]) await page.evaluate((i) => { const s = window.sample; Object.assign(s.me, { x: s.letters[i].x, y: s.letters[i].y }); }, i).then(() => page.waitForTimeout(120));
    console.log("found", await page.textContent("#goal"));
    // Hovering a person shows a pointer, and clicking walks over and talks.
    await page.keyboard.press("Escape"); await page.evaluate(() => Object.assign(window.sample.me, { x: 190, y: 645, target: null })); await page.waitForTimeout(2500);
    const at = await page.evaluate(() => { const c = document.getElementById("view"); const s = Math.round(Math.min(c.width / 200, c.height / 180)); const vw = c.width / s, vh = c.height / s; const me = window.sample.me; const camX = Math.round(Math.min(window.sample.W - vw, Math.max(0, me.x - vw / 2)) * s) / s, camY = Math.round(Math.min(window.sample.H - vh, Math.max(0, me.y - Math.min(24, vh * 0.16) - vh / 2)) * s) / s; return [(122 - camX) * s, (624 - 12 - camY) * s]; });
    await page.mouse.move(...at); await page.waitForTimeout(300); console.log("cursor", await page.evaluate(() => document.getElementById("view").style.cursor)); await page.screenshot({ path: "hover.png" });
    await page.mouse.down(); await page.mouse.up(); await page.waitForTimeout(2200); console.log("talking to", await page.textContent("#who"), await page.isVisible("#face")); await page.screenshot({ path: "talking.png" }); await page.keyboard.press("Escape");
    await page.hover("#gear"); await page.waitForTimeout(300); await page.screenshot({ path: "gear-hover.png" });
    const x0 = await page.evaluate(() => (Object.assign(window.sample.me, { x: 300, y: 650 }), 300));
    await page.keyboard.press("Escape"); await page.keyboard.down("KeyD"); await page.waitForTimeout(500); await page.keyboard.up("KeyD");
    console.log("walked", (await page.evaluate(() => window.sample.me.x)) - x0);
    // Jumping carries her over a bench, and never leaves her inside one.
    const over = async (from) => {
      await page.evaluate((y) => Object.assign(window.sample.me, { x: 1180, y, target: null }), from);
      await page.keyboard.down("KeyS"); await page.keyboard.press("Space"); await page.waitForTimeout(700); await page.keyboard.up("KeyS");
      return page.evaluate(() => [Math.round(window.sample.me.y), window.sample.solid(window.sample.me.x, window.sample.me.y), window.sample.me.air]);
    };
    console.log("bench from 224", await over(224), "from 218", await over(200));
    const run = async () => { await page.evaluate(() => Object.assign(window.sample.me, { x: 300, y: 650 })); await page.keyboard.down("KeyD"); await page.waitForTimeout(600); await page.keyboard.up("KeyD"); return page.evaluate(() => Math.round(window.sample.me.x - 300)); };
    const walked = await run(); await page.hover("#sprint"); await page.mouse.down(); const held = await run(); await page.mouse.up(); console.log("walk", walked, "held", held, "after letting go", await run());
    console.log("fps", await page.evaluate(() => new Promise((done) => { let n = 0; const t = performance.now(); const f = () => (++n, performance.now() - t < 1000 ? requestAnimationFrame(f) : done(n)); requestAnimationFrame(f); })));
  } else {
    await page.tap("#jump"); await page.tap("#sprint"); await page.waitForTimeout(700);
    console.log("after a tap, running:", await page.getAttribute("#sprint", "aria-pressed"));
    await page.screenshot({ path: `${name}-keys.png` });
    await page.tap("#gear"); await page.waitForTimeout(200); await page.screenshot({ path: `${name}-settings.png` }); await page.tap('[data-set="buttons"]:text("Large")'); await page.tap('[data-set="stick"]:text("Right")'); await page.tap("#close-settings"); await page.waitForTimeout(200); await page.screenshot({ path: `${name}-large.png` });
    await page.tap("#mini"); await page.waitForTimeout(300);
    await page.screenshot({ path: `${name}-map.png` });
  }
  console.log(name, errors);
}
await browser.close();
