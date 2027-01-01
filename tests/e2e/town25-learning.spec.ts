import { expect, test } from "@playwright/test";
import { kanaPaths } from "@/lib/strokes/kana-paths";
import { signUp } from "../support/account";

// What the town seen from above and the lessons share, through the app page that joins them.
test("a letter and a word from lessons reach the town, and writing there counts", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await signUp(page.request);

  // What a lesson would have left behind: は written from memory, and one word studied.
  const kana = (await (await page.request.get("/api/kana?type=hiragana")).json()).data as { id: string; character: string }[];
  const ha = kana.find((k) => k.character === "は")!;
  const words = (await (await page.request.get("/api/vocab?q=ねこ&level=N5")).json()).data as { id: string; reading: string }[];
  const cat = words.find((w) => w.reading === "ねこ")!;
  const answeredAt = new Date().toISOString();
  const saved = await page.request.post("/api/reviews/answers", { data: { answers: [
    { clientId: crypto.randomUUID(), kind: "kana", itemId: ha.id, mode: "write", correct: true, answeredAt },
    { clientId: crypto.randomUUID(), kind: "word", itemId: cat.id, mode: "read", correct: true, answeredAt },
  ] } });
  expect((await saved.json()).data.saved).toBe(2);

  await page.goto("/street?town=new");
  const frame = page.locator("iframe[title='Your town']");
  const address = new URL((await frame.getAttribute("src"))!, page.url());
  const handed = new URLSearchParams(address.hash.slice(1));
  expect(handed.get("known")).toBe("は");
  // A new learner has passed nothing, so the story holds nothing back.
  expect(handed.get("level")).toBe("0");
  expect(JSON.parse(handed.get("words")!)).toContainEqual(["ねこ", expect.any(String)]);

  // Granny's first chapter asks for はる. は is known, so it is asked from memory at once.
  const town = page.frameLocator("iframe[title='Your town']");
  // The usual street may have paid pocket money for は already; if so it has been copied in.
  await expect(town.locator("#yen")).toHaveText(/^¥3,(000|350)$/);
  // A new player is welcomed first.
  await town.getByRole("button", { name: "Close" }).click();
  const inside = page.frames().find((f) => f.url().includes("/town25/"))!;
  await inside.evaluate(() => {
    // The town's own handle for checks.
    const sample = (window as unknown as { sample: { me: { x: number; y: number }; people: { name: string; x: number; y: number }[] } }).sample;
    const granny = sample.people.find((p) => p.name === "Granny")!;
    Object.assign(sample.me, { x: granny.x, y: granny.y + 16 });
  });
  await page.waitForTimeout(700);
  await page.keyboard.press("e");
  const square = town.locator("#write svg");
  for (let i = 0; i < 8 && !(await square.count()); i++) {
    await town.locator("#menu-rows button.go").first().click();
    await page.waitForTimeout(300);
  }
  await expect(town.locator("#write-chars")).toContainText("from memory");

  const answer = page.waitForRequest((r) => r.url().endsWith("/api/reviews/answers"));
  for (const d of kanaPaths["は"]) {
    const points = await square.evaluate((svg, path) => {
      const line = document.createElementNS("http://www.w3.org/2000/svg", "path");
      line.setAttribute("d", path);
      const length = line.getTotalLength();
      return Array.from({ length: 25 }, (_, i) => { const p = line.getPointAtLength((length * i) / 24); return [p.x / 109, p.y / 109]; });
    }, d);
    const box = (await square.boundingBox())!;
    const [first, ...rest] = points.map(([x, y]) => [box.x + x * box.width, box.y + y * box.height] as const);
    await page.mouse.move(...first);
    await page.mouse.down();
    for (const point of rest) await page.mouse.move(...point);
    await page.mouse.up();
  }
  expect((await answer).postDataJSON().answers).toMatchObject([{ kind: "kana", itemId: ha.id, mode: "write", correct: true }]);

  // る has never been started in lessons, so writing it in the town adds nothing to the reviews.
  await expect(town.locator("#write button", { hasText: "Next letter" })).toBeVisible();
  expect(errors).toEqual([]);
});

test("a lesson house is grey until its whole row is written, then has its colours", async ({ page }) => {
  await signUp(page.request);
  const grey = async () => {
    await page.goto("/street?town=new");
    await page.frameLocator("iframe[title='Your town']").locator("#yen").waitFor();
    const inside = page.frames().find((f) => f.url().includes("/town25/"))!;
    await inside.waitForFunction(() => "sample" in window);
    return inside.evaluate(() => (window as unknown as { sample: { greyHouses: string[] } }).sample.greyHouses);
  };
  const before = await grey();
  expect(before).toContain("house");

  const kana = (await (await page.request.get("/api/kana?type=hiragana")).json()).data as { id: string; character: string }[];
  const answeredAt = new Date().toISOString();
  await page.request.post("/api/reviews/answers", { data: { answers: [..."あいうえお"].map((letter) => (
    { clientId: crypto.randomUUID(), kind: "kana", itemId: kana.find((k) => k.character === letter)!.id, mode: "write", correct: true, answeredAt }
  )) } });
  const after = await grey();
  expect(after).not.toContain("house");
  expect(after.length).toBe(before.length - 1);
  await page.screenshot({ path: `test-results/pictures/town-house-${test.info().project.name}.png` });
});
