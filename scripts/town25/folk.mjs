import { chromium } from "@playwright/test";
import fs from "node:fs";
const b = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROME });
const p = await b.newPage();
await p.goto(new URL("../../public/town25/index.html", import.meta.url).href); await p.waitForFunction(() => window.sample);
const folk = await p.evaluate(() => window.sample.folk.map((f) => ({ id: f.id, name: f.name, voice: f.voice, lines: f.lines.map((l) => l[0]) })));
fs.writeFileSync(process.argv[2] ?? "folk.json", JSON.stringify(folk, null, 1));
console.log(folk.length, folk.reduce((n, f) => n + f.lines.length, 0), folk.map((f) => f.id + " " + f.voice).join("\n"));
await b.close();
