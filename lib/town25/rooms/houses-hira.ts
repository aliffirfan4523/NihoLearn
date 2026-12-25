/** Hiragana Street: fifteen houses. */
import type { RoomMaker } from "./api";
import {
  barrel, books, box, clothTable, COCOA, CORAL, counter, crate, CREAM, cushion, DARK_CORAL, DARK_GOLD, DARK_WISTERIA, DARK_WOOD, DEEP_PINK,
  dot, GOLD, house, INK, L, LIGHT_BLUE, LILAC, noren, paperLamp, pic, PINK, read, RED, register, rug, sack, shelves, shuffled, sign,
  STONE, stool, table, tatami, vase, WHITE, window_, WISTERIA, WOOD, BLUE, type Step,
} from "./houses-kit";

/* ── Drawings used in one house ── */
const futon = () => pic(34, 24, (r) => { box(r, 0, 0, 34, 24, WHITE); box(r, 8, 2, 18, 7, CREAM); box(r, 1, 10, 32, 13, WISTERIA); for (let x = 5; x < 30; x += 8) r(x, 14, 3, 3, LILAC); });
const stove = () => pic(40, 26, (r) => { box(r, 0, 8, 40, 18, STONE); r(1, 9, 38, 3, WHITE); for (const x of [5, 23]) { r(x, 5, 12, 4, INK); box(r, x + 1, 0, 10, 7, x > 10 ? GOLD : CORAL); } r(4, 16, 14, 7, COCOA); r(22, 16, 14, 7, COCOA); });
const scales = () => pic(18, 16, (r, g) => { box(r, 2, 9, 14, 7, STONE); r(8, 6, 2, 4, INK); r(1, 4, 16, 2, INK); dot(g, 9, 12, 3, 3, WHITE); r(9, 10, 1, 3, RED); });
const awning = (w: number, c: string) => pic(w, 14, (r) => { for (let x = 0, i = 0; x < w; x += 8, i++) { r(x, 0, 8, 11, i % 2 ? WHITE : c); r(x + 1, 11, 6, 2, i % 2 ? WHITE : c); } r(0, 0, w, 2, INK); });
const plate = (rim: string, top: string) => pic(14, 8, (r, g) => { dot(g, 7, 5, 7, 3, rim); g.fillStyle = WHITE; g.fillRect(4, 3, 6, 3); r(4, 1, 6, 3, top); r(4, 1, 6, 1, CREAM); });
const clockFace = (size: number, hour: number, min: number, rim = DARK_WOOD) => pic(size, size, (r, g) => {
  const c = size / 2;
  dot(g, c, c, c, c, rim); dot(g, c, c, c - 2, c - 2, WHITE);
  const hand = (turn: number, long: number, col: string) => { for (let i = 0; i <= long; i++) r(Math.round(c - 0.5 + Math.sin(turn * Math.PI * 2) * i), Math.round(c - 0.5 - Math.cos(turn * Math.PI * 2) * i), 1, 1, col); };
  hand((hour % 12) / 12 + min / 720, c * 0.4, INK);
  hand(min / 60, c * 0.65, RED);
});
const meatCase = (w: number) => pic(w, 24, (r, g) => {
  box(r, 0, 0, w, 24, STONE); r(2, 2, w - 4, 12, "#E6DDF8"); r(2, 2, w - 4, 1, WHITE);
  for (let x = 6, i = 0; x < w - 12; x += 16, i++) { dot(g, x + 5, 9, 6, 4, [RED, DEEP_PINK, DARK_CORAL, GOLD][i % 4]); r(x + 3, 8, 3, 1, WHITE); r(x + 2, 13, 7, 3, CREAM); }
  r(1, 15, w - 2, 1, INK); r(2, 17, w - 4, 5, RED);
});
const hams = () => pic(44, 24, (r, g) => { r(0, 1, 44, 2, INK); for (const x of [8, 22, 36]) { r(x, 2, 1, 6, INK); dot(g, x, 15, 6, 8, DARK_CORAL); r(x - 3, 11, 2, 6, PINK); r(x - 5, 17, 11, 1, CREAM); } });
const bucket = (c: string) => pic(18, 24, (r, g) => { for (const [x, y] of [[5, 6], [12, 4], [9, 9]]) { r(x, y, 1, 9, DARK_WOOD); dot(g, x, y, 4, 3.6, c); r(x - 1, y - 1, 1, 1, GOLD); } box(r, 2, 13, 14, 11, STONE); r(3, 16, 12, 1, WHITE); });
const mortar = () => pic(34, 26, (r, g) => { dot(g, 17, 20, 13, 6, DARK_WOOD); box(r, 5, 10, 24, 11, DARK_WOOD); dot(g, 17, 10, 13, 5, WOOD); oval2(g, 17, 10, 9, 3, WHITE); r(22, 1, 10, 7, INK); r(23, 2, 8, 5, WOOD); r(19, 6, 4, 3, DARK_WOOD); });
const oval2 = (g: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, c: string) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill(); };
const steamer = () => pic(24, 30, (r) => { box(r, 2, 16, 20, 14, STONE); r(8, 24, 8, 5, CORAL); r(10, 26, 4, 3, GOLD); for (const y of [5, 11]) { box(r, 1, y, 22, 6, WOOD); r(2, y + 2, 20, 1, DARK_WOOD); } r(9, 3, 6, 2, DARK_WOOD); });
const fuji = () => pic(110, 40, (r) => {
  box(r, 0, 0, 110, 40, DARK_WOOD); r(2, 2, 106, 36, LIGHT_BLUE);
  for (let j = 0; j < 26; j++) r(55 - j * 2, 8 + j, 6 + j * 4 > 104 ? 104 : 6 + j * 4, 1, j < 8 ? WHITE : BLUE);
  r(2, 33, 106, 5, "#7FA3F0"); for (let x = 8; x < 100; x += 18) r(x, 35, 8, 1, WHITE);
  r(88, 7, 8, 8, CORAL); r(14, 9, 14, 3, WHITE); r(17, 7, 8, 2, WHITE);
});
const tub = () => pic(112, 34, (r) => {
  box(r, 0, 0, 112, 34, STONE); r(4, 4, 104, 22, "#7FC7E8"); r(4, 4, 104, 2, INK);
  for (const [x, y] of [[14, 10], [40, 18], [70, 9], [88, 20], [30, 22]]) r(x, y, 10, 1, WHITE);
  for (let x = 10; x < 110; x += 12) r(x, 28, 1, 5, COCOA);
});
const lockers = () => pic(56, 38, (r) => { box(r, 0, 0, 56, 38, WOOD); for (let y = 3; y < 34; y += 12) for (let x = 3; x < 52; x += 13) { box(r, x, y, 11, 10, CREAM); r(x + 7, y + 4, 2, 3, DARK_GOLD); } });
const fridge = () => pic(26, 36, (r) => { box(r, 0, 0, 26, 36, WHITE); r(3, 3, 20, 26, "#E6DDF8"); for (const y of [6, 15, 24]) { for (let x = 5; x < 21; x += 5) { r(x, y - 1, 3, 2, BLUE); r(x, y + 1, 3, 5, y > 10 ? "#D9A875" : CREAM); } r(3, y + 6, 20, 1, STONE); } r(3, 31, 20, 3, RED); });
const cage = (bird: string) => pic(20, 40, (r, g) => {
  r(9, 0, 2, 4, INK); dot(g, 10, 10, 9, 7, GOLD); r(2, 9, 16, 16, CREAM); r(1, 24, 18, 3, INK); r(2, 24, 16, 2, GOLD);
  dot(g, 10, 17, 5, 4, bird); dot(g, 13, 13, 3, 3, bird); r(14, 12, 1, 1, INK); r(16, 14, 2, 1, DARK_GOLD);
  for (let x = 2; x < 19; x += 4) r(x, 8, 1, 17, DARK_GOLD);
  r(9, 27, 2, 11, DARK_WOOD); r(4, 37, 12, 3, DARK_WOOD);
});
const perch = () => pic(22, 34, (r, g) => { r(10, 18, 2, 14, DARK_WOOD); r(5, 31, 12, 3, DARK_WOOD); r(2, 18, 18, 2, WOOD); dot(g, 11, 12, 6, 7, RED); dot(g, 13, 6, 5, 5, RED); r(14, 4, 2, 2, WHITE); r(15, 5, 1, 1, INK); r(17, 7, 3, 3, GOLD); dot(g, 9, 13, 3, 4, BLUE); r(6, 19, 2, 8, BLUE); });
const keyWall = () => pic(70, 36, (r, g) => {
  box(r, 0, 0, 70, 36, DARK_WOOD); r(2, 2, 66, 32, "#E9CB8E");
  for (let y = 5, i = 0; y < 30; y += 14) for (let x = 7; x < 64; x += 10, i++) { const c = i % 3 ? STONE : GOLD; r(x + 1, y - 2, 1, 2, INK); dot(g, x + 1.5, y + 2, 3, 3, c); r(x + 1, y + 4, 2, 7, c); r(x + 3, y + 8 - (i % 2), 2, 2, c); }
});
const bench = () => pic(52, 26, (r, g) => { box(r, 0, 8, 52, 7, WOOD); for (const x of [3, 45]) box(r, x, 14, 4, 12, DARK_WOOD); box(r, 7, 3, 12, 6, STONE); dot(g, 34, 6, 6, 6, STONE); dot(g, 34, 6, 2, 2, COCOA); r(42, 5, 8, 3, GOLD); });
const block_ = (c: string) => pic(12, 12, (r) => { box(r, 0, 0, 12, 12, c); r(3, 3, 6, 6, CREAM); r(5, 4, 2, 4, c); });
const toyTrain = () => pic(44, 16, (r, g) => { for (const [x, c] of [[1, RED], [16, BLUE], [30, GOLD]] as const) { box(r, x, 2, 13, 10, c); r(x + 3, 4, 3, 3, CREAM); r(x + 8, 4, 3, 3, CREAM); dot(g, x + 3, 13, 3, 3, COCOA); dot(g, x + 10, 13, 3, 3, COCOA); } });
const bear = () => pic(18, 20, (r, g) => { dot(g, 4, 4, 3, 3, WOOD); dot(g, 14, 4, 3, 3, WOOD); dot(g, 9, 7, 7, 6, WOOD); dot(g, 9, 15, 7, 5, WOOD); oval2(g, 9, 9, 3, 2, CREAM); r(6, 5, 1, 2, INK); r(11, 5, 1, 2, INK); r(8, 8, 2, 1, INK); });
const windowShape = (shape: "round" | "square" | "tri") => pic(32, 32, (r, g) => {
  if (shape === "round") { dot(g, 16, 16, 16, 16, DARK_WOOD); dot(g, 16, 16, 13, 13, LIGHT_BLUE); r(15, 3, 2, 26, DARK_WOOD); r(3, 15, 26, 2, DARK_WOOD); }
  else if (shape === "square") { box(r, 0, 0, 32, 32, DARK_WOOD); r(3, 3, 26, 26, LIGHT_BLUE); r(15, 3, 2, 26, DARK_WOOD); r(3, 15, 26, 2, DARK_WOOD); r(6, 6, 6, 2, WHITE); }
  else { for (let j = 0; j < 30; j++) { const half = Math.ceil((j + 2) / 2); r(16 - half, 1 + j, half * 2, 1, INK); if (j > 4 && j < 27) r(16 - half + 3, 1 + j, half * 2 - 6, 1, LIGHT_BLUE); } r(15, 8, 2, 20, DARK_WOOD); }
  r(14, 29, 4, 3, DARK_WOOD);
});
const bagRack = () => pic(64, 34, (r) => {
  box(r, 0, 2, 64, 3, DARK_WOOD); r(1, 4, 2, 30, DARK_WOOD); r(61, 4, 2, 30, DARK_WOOD);
  [RED, BLUE, GOLD, DEEP_PINK].forEach((c, i) => { const x = 6 + i * 14; r(x + 2, 5, 1, 6, INK); r(x + 7, 5, 1, 6, INK); box(r, x, 10, 11, 15, c); r(x + 1, 15, 9, 1, INK); r(x + 4, 14, 3, 3, CREAM); });
});
const randoseru = (c: string) => pic(16, 18, (r) => { box(r, 1, 2, 14, 16, c); r(4, 0, 8, 3, INK); r(2, 10, 12, 1, INK); r(6, 9, 4, 3, GOLD); });
const puddingCase = () => pic(60, 26, (r, g) => {
  box(r, 0, 0, 60, 26, WHITE); r(2, 2, 56, 17, "#E6DDF8");
  for (let x = 5; x < 52; x += 11) for (const y of [4, 12]) { dot(g, x + 4, y + 3, 4, 3, "#FFD98A"); r(x + 1, y, 7, 2, DARK_WOOD); r(x + 3, y - 1, 2, 1, RED); }
  r(2, 10, 56, 1, STONE); r(1, 20, 58, 5, PINK);
});

/* ── The houses ── */
const home: RoomMaker = (game) => {
  const h = house(game, "house", { w: 232, h: 188, floor: ["#E8C79A", "#E0BC8C"], wall: "#FFF0E0", host: { name: "となりの ひと (neighbour)", x: 178, y: 118, hello: L("おかえりなさい、たま。", "Welcome home, Tama.") } });
  h.flat(window_(40, 30), 196, 40);
  h.flat(tatami(96, 70), 58, 156);
  h.lettersBoard(104);
  h.word(0, 30, 44);
  h.word(1, 62, 112);
  h.word(2, 98, 112);
  h.solid(futon(), 36, 176, 20);
  h.solid(stove(), 150, 74, 12);
  h.solid(table(40, DARK_WOOD), 62, 148, 9);
  h.flat(cushion(CORAL), 34, 148); h.flat(cushion(WISTERIA), 90, 148);
  h.solid(vase(), 214, 176, 8);
  // A day runs in order: up, out, home, supper, bed. One moment of each part is picked, so no two days are the same.
  const q = (ja: string, en: string, right: string, ...wrong: string[]) => () => h.quiz(L(ja, en), right, wrong);
  const day = () => h.run([
    shuffled([
      q("あさです。なん_と いいますか。", "It's morning. What do you say?", "おはよう|ohayou, good morning", "おやすみ|oyasumi, good night", "こんばんは|konbanwa, good evening"),
      q("あさ、かお_を どう します_か。", "In the morning, what do you do with your face?", "あらいます|araimasu, wash it", "たべます|tabemasu, eat it", "よみます|yomimasu, read it"),
    ])[0],
    shuffled([
      q("いえ_を でます。なん_と いいますか。", "You are leaving the house. What do you say?", "いってきます|ittekimasu, I'm off", "ただいま|tadaima, I'm home", "おやすみ|oyasumi, good night"),
      q("ともだち_が でかけます。なん_と いいますか。", "Your friend is heading out. What do you say?", "いってらっしゃい|itterasshai, see you later", "いただきます|itadakimasu, said before eating", "おかえり|okaeri, welcome back"),
    ])[0],
    q("いえ_に かえりました。なん_と いいますか。", "You have come home. What do you say?", "ただいま|tadaima, I'm home", "いってきます|ittekimasu, I'm off", "おやすみ|oyasumi, good night"),
    shuffled([
      q("ごはん_を たべます。なん_と いいますか。", "You are going to eat. What do you say?", "いただきます|itadakimasu", "ごちそうさま|gochisousama, said after", "ただいま|tadaima"),
      q("たべました。なん_と いいますか。", "You have eaten. What do you say?", "ごちそうさま|gochisousama", "いただきます|itadakimasu, said before", "おはよう|ohayou, good morning"),
    ])[0],
    q("ねます。なん_と いいますか。", "You are going to bed. What do you say?", "おやすみなさい|oyasuminasai", "おはよう|ohayou", "いってきます|ittekimasu"),
  ], () => h.reward(L("おやすみ、たま。また あした。", "Good night, Tama. See you tomorrow.")));
  h.spot(36, 152, "Sleep", "ふとん", day, { mark: 144 });
  h.host(["いちにち", "ichinichi, a day at home", day]);
  return h.room;
};

const persimmon: RoomMaker = (game) => {
  const h = house(game, "persimmon", { w: 248, h: 184, floor: ["#D9C3A5", "#CFB897"], wall: "#FFE3C2", host: { name: "くだものや (fruit seller)", x: 124, y: 92, at: [124, 112], hello: L("いらっしゃい！あまい かき、あります_よ。", "Welcome! I have sweet persimmons.") } });
  h.flat(awning(130, CORAL), 124, 20);
  h.lettersBoard(34);
  h.flat(sign("かき 100えん"), 210, 36);
  h.solid(counter(64), 124, 102);
  h.on(scales(), 106, 102, 16); h.on(register(), 142, 102, 16);
  for (const [x, y, c] of [[30, 92, CORAL], [58, 92, CORAL], [30, 122, GOLD], [220, 92, DARK_CORAL], [220, 122, CORAL]] as const) h.solid(crate(c, 26), x, y);
  h.word(0, 190, 122);
  h.word(1, 56, 156);
  h.word(2, 196, 164);
  h.solid(barrel(), 26, 172, 10);
  const fruit = h.ware("kaki", "かき", "kaki", "a persimmon", 100, pic(14, 12, (r, g) => { dot(g, 7, 7, 6, 5, CORAL); r(5, 1, 4, 2, DARK_WOOD); }));
  const choose = () => {
    let big = true;
    h.run([
      h.quiz(L("あまい かき_は どれ_です_か。いろ_は？", "Which persimmon is sweet? What colour?"), "あかい|akai, red and ripe", ["あおい|aoi, not ripe yet", "くろい|kuroi, black and bad"]),
      h.choose(L("おおきい の_と ちいさい の、どちら_に します_か。", "A big one or a small one?"), ["おおきい|ookii, big", "ちいさい|chiisai, small"], (t) => (big = t === "おおきい")),
      h.quiz(L("かき_を みっつ とって ください。", "Please pick three persimmons."), "みっつ|mittsu, three", ["ふたつ|futatsu, two", "よっつ|yottsu, four"]),
    ], () => h.reward(big ? L("おおきい かき_を みっつ！じょうず_です。", "Three big persimmons! Well done.") : L("ちいさい かき_も あまい_です_よ。じょうず！", "Small ones are sweet too. Well done!")));
  };
  h.spot(30, 134, "Pick", "かき", choose, { mark: 82 });
  h.host(["かう", "kau, buy persimmons", () => h.sell(L("なに_に します_か。", "What will you have?"), [fruit])], ["えらぶ", "erabu, pick good ones", choose]);
  return h.room;
};

const sushi: RoomMaker = (game) => {
  const h = house(game, "sushi", { w: 272, h: 188, floor: ["#C9A079", "#BE946C"], wall: "#F3DCC0", host: { name: "すしや (sushi chef)", x: 136, y: 92, at: [136, 128], hello: L("へい、いらっしゃい！カウンター_へ どうぞ。", "Welcome! Please sit at the counter.") } });
  h.flat(noren(72, "#4F7BD9", "すし"), 136, 24);
  h.lettersBoard(46);
  h.word(2, 214, 44);
  h.flat(paperLamp(), 82, 36); h.flat(paperLamp(), 190, 36);
  h.solid(counter(200, "#E9CB8E", DARK_WOOD, 20), 136, 118, 12);
  // The belt that carries plates past the seats.
  h.on(pic(196, 6, (r) => { box(r, 0, 0, 196, 6, STONE); for (let x = 4; x < 192; x += 8) r(x, 2, 4, 1, COCOA); }), 136, 118, 12);
  const kinds: [string, string][] = [[CORAL, DARK_CORAL], [BLUE, "#FFD98A"], [RED, CORAL], [WISTERIA, WHITE], [GOLD, PINK], [DEEP_PINK, "#D9A875"]];
  const plates = kinds.map(([rim, top], i) => { h.on(plate(rim, top), 44 + i * 33, 118.2, 14); return h.room.things[h.room.things.length - 1]; });
  h.room.update = (dt) => { for (const p of plates) { p.x += dt * 11; if (p.x > 228) p.x -= 184; } };
  for (const x of [70, 104, 168, 202]) h.flat(stool(), x, 134);
  h.word(0, 30, 156);
  h.word(1, 242, 156);
  h.solid(barrel(), 30, 100, 10);
  h.solid(vase(), 248, 96, 8);
  let eaten: number[] = [];
  const price = (i: number) => [180, 120, 150, 120, 150, 180][i];
  const neta: [string, string, number][] = [["たまご", "tamago, egg", 120], ["いか", "ika, squid", 120], ["さけ", "sake, salmon", 150], ["まぐろ", "maguro, tuna", 180], ["えび", "ebi, prawn", 150]];
  const bill = () => {
    if (!eaten.length) return h.say(L("まだ なに_も たべて いません_よ。", "You haven't eaten anything yet."));
    const total = eaten.reduce((a, b) => a + b, 0), plates_ = eaten.length;
    h.run([h.quiz(L("おさら_は なんまい_です_か。かぞえて ください。", `How many plates? (you ate ${plates_})`), `${plates_}まい|${read(plates_)} mai`, [`${plates_ + 1}まい|${read(plates_ + 1)} mai`, `${plates_ + 2}まい|${read(plates_ + 2)} mai`])], () =>
      h.till(total, () => { eaten = []; h.reward(L("まいど ありがとう ございます！", "Thank you, as always!")); }));
  };
  const canEat = (more: number) => {
    const ok = eaten.reduce((a, b) => a + b, 0) + more <= game.save.yen;
    if (!ok) { game.chime("bad"); game.closeMenu(); game.toast("おかねが たりません (not enough money for another plate)"); }
    return ok;
  };
  h.room.leave = () => {
    if (!eaten.length) return true;
    h.say(L("おきゃくさん、おかいけい_を おねがいします。", "Excuse me, please pay your bill first."));
    return false;
  };
  const belt = () => game.menu("どうぞ、とって ください。", plates.slice(0, 6).map((_, i) => ({
    label: ["まぐろ", "たまご", "えび", "いか", "さけ", "いくら"][i], sub: ["maguro, tuna", "tamago, egg", "ebi, prawn", "ika, squid", "sake, salmon", "ikura, salmon roe"][i], end: `¥${price(i)}`,
    pick: () => { if (!canEat(price(i))) return; eaten.push(price(i)); game.chime("pickup"); game.closeMenu(); game.toast(`いただきます！ Plates: ${eaten.length}`); },
  })), "douzo, totte kudasai / Take a plate from the belt. Pay at the end.");
  const order = () => {
    if (!canEat(120)) return;
    let what = neta[0];
    h.run([
      () => ({ q: L("ごちゅうもん_は？", "Your order?"), c: neta.filter((n) => eaten.reduce((a, b) => a + b, 0) + n[2] <= game.save.yen).map((n) => ({ t: n[0], s: n[1], end: `¥${n[2]}`, set: () => (what = n) })) }),
      h.choose(L("わさび_は いれます_か。", "Shall I put in wasabi?"), ["おねがいします|onegai shimasu, yes please", "わさび ぬきで|wasabi nuki de, without"]),
      () => h.quiz(L("おちゃ_は あつい_です_よ。どうしますか。", "The tea is hot. What do you do?"), "きを つけて のむ|ki o tsukete nomu, drink carefully", ["いっきに のむ|ikki ni nomu, gulp it down", "てを いれる|te o ireru, put a paw in"]),
    ], () => { eaten.push(what[2]); h.say(L(`はい、${what[0]}、おまち！`, "Here's your order, sorry to keep you waiting!")); game.chime("good"); game.toast(`いただきます！ Plates: ${eaten.length}`); });
  };
  for (const [x, verb, name, act] of [[104, "Take", "かいてん", belt], [202, "Pay", "おかいけい", bill]] as const) h.spot(x, 131, verb, name, act, { mark: 96 });
  h.host(["ちゅうもん", "chuumon, order from the chef", order], ["おかいけい", "okaikei, the bill", bill]);
  return h.room;
};

const clock: RoomMaker = (game) => {
  const h = house(game, "clock", { w: 252, h: 188, floor: ["#B98A62", "#AF805A"], wall: "#DCCEFC", host: { name: "とけいや (clock maker)", x: 190, y: 100, at: [190, 120], hello: L("いらっしゃい。とけい、たくさん あります_よ。", "Welcome. I have lots of clocks.") } });
  [[18, 1, 0, 20], [42, 3, 30, 16], [63, 9, 0, 22], [90, 6, 15, 16], [164, 12, 0, 24], [190, 7, 30, 16], [212, 4, 45, 20], [236, 11, 10, 16]].forEach(([x, hh, mm, size], i) => h.flat(clockFace(size, hh, mm, [DARK_WOOD, CORAL, DARK_WISTERIA, DARK_GOLD][i % 4]), x, 30 + (i % 3) * 5));
  h.lettersBoard(126);
  h.word(0, 28, 110);
  h.word(1, 70, 110);
  h.word(2, 40, 164);
  h.solid(counter(64), 190, 110);
  h.on(clockFace(12, 10, 10, GOLD), 172, 110, 16); h.on(clockFace(14, 2, 0, RED), 204, 110, 16);
  h.solid(shelves(44, 36, (r, x, y, i, g) => { dot(g, x + 3, y + 4, 4, 4, [GOLD, CORAL, WISTERIA][i % 3]); r(x + 2, y + 3, 1, 2, INK); r(x + 3, y + 4, 2, 1, INK); }), 228, 160);
  h.flat(rug(70, 34), 126, 150);
  // The long clock's pendulum.
  h.room.draw = (g, t) => {
    g.fillStyle = "#C97F1E";
    for (const x of [63, 212]) { const s = Math.sin(t * 3 + x) * 4; g.fillRect(Math.round(x + s / 2), 46, 1, 4); g.fillRect(Math.round(x + s - 2), 49, 4, 4); }
  };
  const times: [number, number, string, string][] = [[1, 0, "いちじ", "ichiji"], [3, 0, "さんじ", "sanji"], [4, 0, "よじ", "yoji"], [7, 0, "しちじ", "shichiji"], [9, 0, "くじ", "kuji"], [2, 30, "にじはん", "niji han"], [6, 30, "ろくじはん", "rokuji han"], [10, 30, "じゅうじはん", "juuji han"]];
  const reading = () => {
    const picked = shuffled(times).slice(0, 3);
    h.run(picked.map(([hh, mm, ja, ro]): Step => ({
      q: L("この とけい_は なんじ_です_か。", "What time does this clock say?"),
      hint: "Short black hand: the hour. Long red hand: the minutes. はん is half past.",
      c: [{ t: ja, s: ro, ok: true }, ...shuffled(times.filter((o) => o[2] !== ja)).slice(0, 2).map((o) => ({ t: o[2], s: o[3], ok: false }))],
      show: clockFace(26, hh, mm),
    })), () => h.reward(L("ぜんぶ あって います！すごい_です_ね。", "All correct! Amazing.")));
  };
  const wind = () => h.run([
    h.quiz(L("とけい_が とまりました。どう します_か。", "The clock has stopped. What do you do?"), "ねじを まく|neji o maku, wind it", ["みずを かける|mizu o kakeru, pour water on it", "ねる|neru, go to sleep"]),
    h.quiz(L("なんかい まわします_か。さんかい！", "How many turns? Three!"), "さんかい|sankai, three times", ["にかい|nikai, twice", "ごかい|gokai, five times"]),
  ], () => { game.chime("bell"); h.say(L("うごきました！ありがとう。", "It's going again! Thank you.")); });
  h.spot(100, 70, "Wind", "ねじ", wind, { mark: 30 });
  h.host(["なんじ", "nanji, read the clocks", reading], ["なおす", "naosu, mend a clock", wind]);
  return h.room;
};

const butcher: RoomMaker = (game) => {
  const h = house(game, "butcher", { w: 248, h: 184, floor: ["#E6DDF0", "#D9CFE6"], wall: "#FFE6EC", host: { name: "にくや (butcher)", x: 124, y: 94, at: [124, 118], hello: L("いらっしゃい！きょう_の にく_は いい_です_よ。", "Welcome! Today's meat is good.") } });
  h.flat(hams(), 52, 38);
  h.lettersBoard(200);
  h.flat(sign("コロッケ 90えん", "#FFD98A"), 130, 24);
  h.solid(meatCase(112), 124, 108, 14);
  h.on(scales(), 84, 108, 22); h.on(register(), 166, 108, 22);
  h.word(0, 40, 108);
  h.word(1, 208, 108);
  h.word(2, 40, 160);
  h.solid(pic(30, 26, (r) => { box(r, 0, 8, 30, 18, STONE); r(3, 12, 24, 8, GOLD); for (let x = 5; x < 24; x += 7) box(r, x, 3, 6, 7, "#C9802C"); }), 208, 160);
  h.solid(sack(RED), 232, 178, 8);
  const icon = pic(16, 11, (r, g) => { dot(g, 8, 5.5, 8, 5, RED); r(4, 4, 6, 2, WHITE); });
  const croquette = h.ware("korokke", "コロッケ", "korokke", "a croquette", 90, pic(14, 10, (r, g) => { dot(g, 7, 5, 7, 5, "#C9802C"); r(4, 3, 3, 1, GOLD); }));
  const meat = () => {
    let kind: [string, string, number] = ["とりにく", "tori-niku", 120], grams = 100;
    h.run([
      { q: L("どの にく_に します_か。", "Which meat would you like?"), c: ([["とりにく", "tori-niku, chicken", 120], ["ぶたにく", "buta-niku, pork", 180], ["ぎゅうにく", "gyuu-niku, beef", 320]] as [string, string, number][]).map((m) => ({ t: m[0], s: m[1], end: `¥${m[2]} / 100g`, icon, set: () => (kind = m) })) },
      h.choose(L("なんグラム_です_か。", "How many grams?"), ["ひゃくグラム|hyaku guramu, 100 g", "にひゃくグラム|nihyaku guramu, 200 g", "さんびゃくグラム|sanbyaku guramu, 300 g"], (t) => (grams = t.startsWith("に") ? 200 : t.startsWith("さん") ? 300 : 100)),
    ], () => h.till((kind[2] * grams) / 100, () => {
      game.give(h.ware(`meat-${kind[1].split(",")[0]}`, kind[0], kind[1].split(",")[0], kind[1].split(", ")[1], kind[2], icon).id!);
      h.reward(L("はい、どうぞ。おいしい_です_よ。", "Here you are. It's tasty."));
    }));
  };
  h.spot(166, 118, "Buy", "コロッケ", () => h.sell(L("コロッケ_も あげたて_です_よ。", "The croquettes are freshly fried too."), [croquette]), { mark: 78 });
  h.host(["ちゅうもん", "chuumon, order meat by weight", meat]);
  return h.room;
};

const flower: RoomMaker = (game) => {
  const h = house(game, "flower", { w: 240, h: 192, floor: ["#F0D8C8", "#E8CCBA"], wall: "#FFF3DC", host: { name: "はなや (florist)", x: 172, y: 104, at: [172, 124], hello: L("いらっしゃいませ。どんな はな_が いい_です_か。", "Welcome. What kind of flowers would you like?") } });
  h.flat(window_(44, 28), 160, 40);
  h.flat(pic(60, 18, (r, g) => { r(0, 2, 60, 1, DARK_WOOD); for (let x = 6; x < 58; x += 10) { r(x, 3, 1, 4, DARK_WOOD); dot(g, x, 11, 4, 6, [CORAL, WISTERIA, DEEP_PINK, GOLD][(x / 10 | 0) % 4]); } }), 96, 30);
  h.lettersBoard(34);
  h.word(1, 214, 44);
  for (const [x, y, c] of [[22, 90, CORAL], [42, 90, WISTERIA], [62, 90, GOLD], [22, 124, DEEP_PINK], [42, 124, WHITE], [62, 124, RED]] as const) h.solid(bucket(c), x, y, 8);
  h.solid(counter(60, "#E9CB8E", WISTERIA), 172, 114);
  h.on(vase(CORAL), 154, 114, 16); h.on(pic(16, 6, (r) => { box(r, 0, 0, 16, 6, PINK); r(7, 0, 2, 6, RED); }), 190, 114, 16);
  h.word(0, 42, 164);
  h.word(2, 206, 164);
  h.solid(vase(WISTERIA, CORAL), 222, 90, 8);
  h.flat(rug(56, 26, PINK, DEEP_PINK), 120, 148);
  const bouquet = () => {
    let bloom = "ばら", colour = "あかい";
    h.run([
      h.choose(L("なん_の はな_に します_か。", "Which flower?"), ["ばら|bara, rose", "きく|kiku, chrysanthemum", "ゆり|yuri, lily"], (t) => (bloom = t)),
      h.choose(L("いろ_は？", "And the colour?"), ["あかい|akai, red", "しろい|shiroi, white", "きいろい|kiiroi, yellow"], (t) => (colour = t)),
      h.choose(L("だれ_に あげます_か。", "Who is it for?"), ["おかあさん|okaasan, mother", "ともだち|tomodachi, a friend", "せんせい|sensei, a teacher"]),
      h.quiz(L("なんぼん に します_か。「ごほん」_で いい_です_か。", "How many stems? Five is ごほん."), "ごほん|gohon, five stems", ["ごまい|gomai, five flat things", "ごにん|gonin, five people"]),
    ], () => h.till(450, () => {
      const item = h.ware("bouquet", "はなたば", "hanataba", "a bunch of flowers", 450, pic(14, 16, (r, g) => { for (const [x, y] of [[4, 4], [10, 4], [7, 2]]) dot(g, x, y, 3, 3, DEEP_PINK); r(4, 7, 6, 8, CREAM); r(5, 11, 4, 2, RED); }));
      game.give(item.id!);
      h.reward(L(`${colour} ${bloom}の はなたば_です。どうぞ。`, "Here is your bunch of flowers."), 150);
    }));
  };
  h.spot(96, 108, "Choose", "はなたば", bouquet, { mark: 80 });
  h.host(["はなたば", "hanataba, make a bunch (¥450)", bouquet]);
  return h.room;
};

const riceCake: RoomMaker = (game) => {
  const h = house(game, "riceCake", { w: 244, h: 190, floor: ["#C9A079", "#BF956D"], wall: "#FFF0E0", host: { name: "もちや (rice cake maker)", x: 188, y: 108, at: [188, 128], hello: L("いらっしゃい！つきたて_の もち_だ_よ。", "Welcome! Freshly pounded mochi.") } });
  h.flat(noren(64, "#D9553A", "もち"), 122, 22);
  h.lettersBoard(34);
  h.flat(window_(30, 24), 206, 36);
  h.solid(steamer(), 28, 90, 10);
  h.solid(sack(WHITE), 56, 90, 8); h.solid(sack(CORAL), 74, 82, 8);
  h.flat(tatami(64, 40), 110, 130);
  h.solid(mortar(), 110, 122, 14);
  h.solid(counter(58), 188, 118);
  h.on(plate(CORAL, WHITE), 172, 118, 16); h.on(plate(WISTERIA, "#FFD98A"), 204, 118, 16);
  h.word(0, 40, 140);
  h.word(1, 40, 174);
  h.word(2, 206, 168);
  const mochi = h.ware("mochi", "もち", "mochi", "a rice cake", 150, pic(14, 10, (r, g) => { dot(g, 7, 6, 7, 4, WHITE); r(5, 3, 4, 1, LILAC); }));
  const pound = () => h.run([
    h.quiz(L("まず、もちごめ_を どう します_か。", "First, what do we do with the sticky rice?"), "むします|mushimasu, steam it", ["やきます|yakimasu, grill it", "こおらせます|koorasemasu, freeze it"]),
    h.quiz(L("つぎ_は きね_で…？", "Next, with the mallet we...?"), "つきます|tsukimasu, pound it", ["きります|kirimasu, cut it", "あらいます|araimasu, wash it"]),
    h.quiz(L("いくよ！「よいしょ」！", "Here we go! Heave-ho!"), "ぺったん！|pettan, thump!", ["ぐうぐう|guuguu, snoring", "ざあざあ|zaazaa, pouring rain"]),
    h.quiz(L("もう いっかい！「よいしょ」！", "Once more! Heave-ho!"), "ぺったん！|pettan, thump!", ["わんわん|wanwan, woof", "きらきら|kirakira, sparkle"]),
    h.choose(L("あじ_は どれ_に します_か。", "Which flavour?"), ["きなこ|kinako, soybean flour", "あんこ|anko, sweet bean paste", "しょうゆ|shouyu, soy sauce"]),
  ], () => { game.give(mochi.id!); h.reward(L("できました！ひとつ どうぞ。", "Done! Have one.")); });
  h.spot(110, 134, "Pound", "きね", pound, { mark: 90 });
  h.host(["かう", "kau, buy mochi", () => h.sell(L("いくつ いります_か。", "What would you like?"), [mochi])], ["もちつき", "mochitsuki, pound rice cakes", pound]);
  return h.room;
};

const bath: RoomMaker = (game) => {
  const h = house(game, "bath", { w: 296, h: 204, floor: ["#CFE3EE", "#C2DAE8"], wall: "#FFF3DC", host: { name: "ばんだい (attendant)", x: 236, y: 154, at: [236, 172], hello: L("いらっしゃい。おふろ_は ごひゃくえん_です。", "Welcome. The bath is 500 yen.") } });
  h.word(0, 30, 44);
  h.flat(fuji(), 118, 46);
  h.lettersBoard(200);
  h.flat(noren(52, "#D63A4F", "ゆ"), 256, 26);
  h.solid(tub(), 118, 98, 30);
  h.word(1, 200, 96);
  h.solid(lockers(), 262, 92, 10);
  h.flat(pic(128, 22, (r, g) => { for (let x = 6; x < 120; x += 34) { dot(g, x + 8, 10, 9, 5, WOOD); oval2(g, x + 8, 9, 6, 3, LIGHT_BLUE); r(x + 20, 2, 3, 8, STONE); r(x + 19, 1, 6, 2, COCOA); } }), 100, 134);
  h.solid(fridge(), 28, 152, 10);
  h.word(2, 76, 170);
  h.solid(counter(52, WOOD, COCOA, 22), 236, 162, 12);
  h.on(pic(16, 8, (r) => { box(r, 0, 0, 16, 8, WHITE); r(2, 3, 12, 1, BLUE); r(2, 5, 12, 1, BLUE); }), 222, 162, 20);
  h.flat(rug(40, 20, LIGHT_BLUE, BLUE), 148, 188);
  // The ticket is kept, so that stepping out halfway does not lose the money.
  const ticket = "houses.bath.ticket";
  const bathe = () => (game.save.flags[ticket] ? soak() : h.till(500, () => { game.save.flags[ticket] = true; game.keep(); soak(); }));
  const soak = () => h.run([
    h.quiz(L("くつ_は どこ_で ぬぎます_か。", "Where do you take your shoes off?"), "げんかん|genkan, at the entrance", ["おゆの なか|oyu no naka, in the water", "ばんだいの うえ|bandai no ue, on the desk"]),
    h.quiz(L("おふろ_の まえ_に なに_を します_か。", "What do you do before getting in the bath?"), "からだを あらう|karada o arau, wash your body", ["すぐ はいる|sugu hairu, get straight in", "ごはんを たべる|gohan o taberu, eat"]),
    h.quiz(L("タオル_は どこ_に おきます_か。", "Where does the towel go?"), "おゆの そと|oyu no soto, out of the water", ["おゆの なか|oyu no naka, in the water"]),
    h.quiz(L("おゆ_は どう_です_か。あつい！", "How is the water? It's hot!"), "いい きもち|ii kimochi, it feels good", ["おいしい|oishii, tasty", "たかい|takai, expensive"]),
    h.choose(L("おふろ_の あと、なに_を のみます_か。", "After the bath, what will you drink?"), ["ぎゅうにゅう|gyuunyuu, milk", "コーヒーぎゅうにゅう|koohii gyuunyuu, coffee milk", "おみず|omizu, water"]),
  ], () => { delete game.save.flags[ticket]; game.keep(); h.reward(L("ゆっくり できました_ね。また どうぞ。", "You had a nice rest. Come again."), 650); });
  h.spot(118, 108, "Bathe", "おふろ", bathe, { mark: 70 });
  h.host(["はいる", "hairu, take a bath (¥500)", bathe]);
  return h.room;
};

const bird: RoomMaker = (game) => {
  const h = house(game, "bird", { w: 240, h: 188, floor: ["#D9B48A", "#CFA87E"], wall: "#CFE0FA", host: { name: "とりや (bird keeper)", x: 176, y: 140, at: [176, 160], hello: L("いらっしゃい。そら_は よく しゃべります_よ。", "Welcome. Sora is a great talker.") } });
  h.word(1, 120, 44);
  h.flat(window_(36, 28), 70, 40); h.flat(window_(36, 28), 190, 40);
  h.lettersBoard(28);
  h.solid(cage("#FFB938"), 30, 100, 8); h.solid(cage("#9DB9F2"), 58, 90, 8); h.solid(cage("#FFC2CF"), 200, 90, 8); h.solid(cage("#FF7F5C"), 218, 116, 8);
  h.solid(perch(), 120, 102, 10);
  h.word(0, 40, 144);
  h.word(2, 208, 174);
  h.solid(sack(GOLD), 26, 174, 8); h.solid(sack(DEEP_PINK), 48, 178, 8);
  const calls: [string, string][] = [["おはよう", "Good morning."], ["ただいま", "I'm home."], ["ありがとう", "Thank you."], ["こんばんは", "Good evening."], ["いただきます", "Said before eating."], ["またね", "See you."], ["おやすみ", "Good night."]];
  const talk = () => h.run(shuffled(calls).slice(0, 3).map(([ja, en]): Step => ({
    q: L(ja, en), listen: true, ask: "What did Sora say?", hint: `It means "${en}"`,
    c: [{ t: ja, ok: true }, ...shuffled(calls.filter((c) => c[0] !== ja)).slice(0, 2).map((c) => ({ t: c[0], ok: false }))],
  })), () => h.reward(L("そら_と ともだち_に なりました_ね。", "You and Sora are friends now.")));
  const feed = () => h.run([h.choose(L("なに_を あげます_か。", "What will you give?"), ["たね|tane, seeds", "りんご|ringo, apple", "みず|mizu, water"])], () => { game.chime("pickup"); h.say(L("ピピッ！よろこんで います。", "Cheep! Sora is pleased.")); });
  h.spot(120, 114, "Listen", "そら", talk, { mark: 66 });
  h.spot(58, 102, "Feed", "えさ", feed, { mark: 50 });
  h.host(["きく", "kiku, hear what Sora says", talk]);
  return h.room;
};

const book: RoomMaker = (game) => {
  const h = house(game, "book", { w: 260, h: 196, floor: ["#B98A62", "#AE7F58"], wall: "#FFF0E0", host: { name: "ほんや (bookseller)", x: 204, y: 156, at: [204, 176], hello: L("いらっしゃいませ。ゆっくり どうぞ。", "Welcome. Take your time.") } });
  h.word(1, 150, 44);
  h.flat(books(64, 40), 44, 48); h.flat(books(64, 40), 218, 48);
  h.lettersBoard(108);
  h.solid(books(56, 36), 38, 108, 12); h.solid(books(56, 36), 98, 108, 12); h.solid(books(56, 36), 218, 108, 12);
  h.word(0, 162, 108, "floor");
  h.solid(counter(52), 204, 164);
  h.on(register(), 218, 164, 16);
  h.flat(rug(76, 40, CORAL, DARK_CORAL), 62, 176);
  h.solid(table(30), 62, 164, 9);
  h.on(pic(16, 8, (r) => { box(r, 0, 1, 8, 7, WHITE); box(r, 8, 1, 8, 7, WHITE); r(2, 3, 4, 1, WISTERIA); r(10, 3, 4, 1, WISTERIA); }), 62, 164, 11);
  h.solid(paperLampStand(), 20, 172, 6);
  h.word(2, 126, 140);
  const story = () => {
    const page = (ja: string, en: string): Step => ({ q: L(ja, en), c: [{ t: "つぎ", s: "tsugi, next page" }] });
    h.run([
      page("あさ、ねこ_の タマ_は にわ_へ いきました。", "In the morning, Tama the cat went to the garden."),
      page("にわ_に ちいさい わに_が いました。", "There was a little crocodile in the garden."),
      page("わに_は ほん_を よんで いました。", "The crocodile was reading a book."),
      h.quiz(L("にわ_に なに_が いました_か。", "What was in the garden?"), "わに|wani, a crocodile", ["とり|tori, a bird", "いぬ|inu, a dog"]),
      h.quiz(L("わに_は なに_を して いました_か。", "What was the crocodile doing?"), "ほんを よんで いた|hon o yonde ita, reading", ["ねて いた|nete ita, sleeping", "たべて いた|tabete ita, eating"]),
    ], () => h.reward(L("よく よめました_ね！", "You read that well!")));
  };
  const novel = h.ware("hon", "ほん", "hon", "a book", 600, pic(12, 14, (r) => { box(r, 0, 0, 12, 14, DARK_WISTERIA); r(3, 3, 6, 3, CREAM); r(2, 12, 9, 1, WHITE); }));
  h.spot(62, 176, "Read", "えほん", story, { mark: 138 });
  h.host(["よむ", "yomu, read a picture book", story], ["かう", "kau, buy a book", () => h.sell(L("どの ほん_に します_か。", "Which book would you like?"), [novel])]);
  return h.room;
};
const paperLampStand = () => pic(14, 34, (r, g) => { dot(g, 7, 9, 7, 9, CREAM); r(1, 9, 12, 1, GOLD); r(6, 18, 2, 14, DARK_WOOD); r(2, 31, 10, 3, DARK_WOOD); });

/* ── The five further along ── */
const locksmith: RoomMaker = (game) => {
  const h = house(game, "locksmith", { w: 232, h: 184, floor: ["#AFA3A8", "#A5999E"], wall: "#D9D0E8", host: { name: "かぎや (locksmith)", x: 164, y: 98, at: [164, 118], hello: L("いらっしゃい。かぎ_を なくしました_か。", "Welcome. Have you lost a key?"), talk: [
    { text: L("いえ_の かぎ_は いくつ あります_か。", "How many house keys do you have?"), answers: [{ reply: L("ひとつ_です。", "Just one."), then: L("もう ひとつ つくりましょう。", "Let's make another.") }, { reply: L("ふたつ_です。", "Two."), then: L("それ_は あんしん_です_ね。", "Then you're safe.") }] },
    { text: L("かぎ_は どこ_に おきます_か。", "Where do you put your key?"), right: L("かばん_の なか_です。", "In my bag."), wrong: [L("くち_の なか_です。", "In my mouth."), L("おふろ_の なか_です。", "In the bath.")] },
  ] } });
  h.word(0, 46, 46);
  h.flat(keyWall(), 116, 46);
  h.lettersBoard(196);
  h.solid(bench(), 50, 102, 10);
  h.solid(counter(52, STONE, DARK_WISTERIA), 164, 108);
  h.on(register(), 178, 108, 16);
  h.word(1, 44, 146);
  h.word(2, 190, 158);
  h.solid(pic(30, 30, (r, g) => { box(r, 0, 0, 30, 30, STONE); dot(g, 15, 14, 9, 9, DARK_WISTERIA); r(14, 7, 2, 14, WHITE); r(8, 13, 14, 2, WHITE); r(24, 3, 3, 3, RED); }), 214, 100, 10);
  h.solid(crate(STONE, 28), 24, 176);
  h.flat(rug(64, 32, STONE, DARK_WISTERIA), 86, 142);
  h.solid(clothTable(48, DARK_WISTERIA), 86, 142, 9);
  h.on(pic(40, 12, (r, g) => { for (let i = 0; i < 3; i++) { const x = 3 + i * 13; dot(g, x + 5, 4, 4, 4, STONE); dot(g, x + 5, 4, 2, 2, DARK_WISTERIA); box(r, x, 4, 10, 8, GOLD); r(x + 4, 7, 2, 3, INK); } }), 86, 142, 14);
  const cut = () => {
    const keys: [string, string, string][] = [["ながい かぎ", "nagai kagi, a long key", "long"], ["みじかい かぎ", "mijikai kagi, a short key", "short"], ["まるい かぎ", "marui kagi, a round-headed key", "round"]];
    const icon = (k: string) => pic(24, 10, (r, g) => { dot(g, 5, 5, k === "round" ? 5 : 3, k === "round" ? 5 : 3, GOLD); r(6, 4, k === "short" ? 8 : 17, 2, GOLD); r(k === "short" ? 12 : 20, 6, 2, 3, GOLD); });
    const [ja, ro] = shuffled(keys)[0];
    const item = h.ware("kagi", "かぎ", "kagi", "a key", 300, icon("long"));
    h.run([
      { q: L(`${ja}を ください。`, `"A ... key, please." Which one did the customer ask for?`), listen: true, hint: "ながい long, みじかい short, まるい round.", c: keys.map((k) => ({ t: k[0], s: k[1], ok: k[0] === ja, icon: icon(k[2]) })) },
      h.quiz(L("きかい_で けずります。おと_は？", "We grind it on the machine. What sound does it make?"), "ぎーぎー|gii gii, grinding", ["にゃーにゃー|nyaa nyaa, meowing", "ぽつぽつ|potsu potsu, drips"]),
      h.quiz(L("できた かぎ_で ドア_を…", "With the finished key, the door..."), "あけます|akemasu, I open it", ["たべます|tabemasu, I eat it", "のみます|nomimasu, I drink it"]),
    ], () => { game.give(item.id!); game.toast(`${ja} (${ro.split(",")[0]}) done. かぎ is in your bag.`); h.reward(L("はい、あたらしい かぎ_です。", "Here is your new key.")); });
  };
  h.spot(50, 114, "Make", "かぎ", cut, { mark: 70 });
  h.host(["つくる", "tsukuru, cut a new key", cut]);
  return h.room;
};

const toys: RoomMaker = (game) => {
  const h = house(game, "toys", { w: 256, h: 192, floor: ["#FFE0D2", "#FFD6C4"], wall: "#FFF3DC", host: { name: "おもちゃや (toy seller)", x: 128, y: 100, at: [128, 120], hello: L("いらっしゃい！いっしょ_に あそびましょう。", "Welcome! Let's play together."), talk: [
    { text: L("どんな おもちゃ_が すき_です_か。", "What toys do you like?"), answers: [{ reply: L("ぬいぐるみ_です。", "Soft toys."), then: L("ぞうさん、かわいい_です_よ。", "The elephant is cute.") }, { reply: L("でんしゃ_です。", "Trains."), then: L("この でんしゃ_は はやい_です_よ。", "This train is fast.") }] },
    { text: L("ぞう_の はな_は ながい_です_ね。", "An elephant's trunk is long, isn't it?"), right: L("はい、ながい_です_ね。", "Yes, it's long."), wrong: [L("はい、みじかい_です_ね。", "Yes, it's short."), L("はい、あまい_です_ね。", "Yes, it's sweet.")] },
  ] } });
  h.word(2, 46, 46);
  h.flat(shelves(84, 40, (r, x, y, i, g) => { if (i % 3 === 0) { dot(g, x + 3, y + 4, 4, 4, [CORAL, WISTERIA][i % 2]); r(x, y + 3, 7, 1, WHITE); } else if (i % 3 === 1) box(r, x, y + 1, 7, 7, GOLD); else { dot(g, x + 3, y + 2, 3, 3, WOOD); box(r, x + 1, y + 4, 5, 4, WOOD); } }, 10), 200, 48);
  h.lettersBoard(118);
  h.solid(counter(48, PINK, DEEP_PINK), 128, 110);
  h.flat(rug(88, 44, LIGHT_BLUE, BLUE), 58, 164);
  h.flat(toyTrain(), 56, 150);
  h.word(0, 30, 108);
  h.word(1, 220, 108);
  h.solid(bear(), 62, 92, 8);
  h.solid(shelves(44, 30, (r, x, y, i, g) => { dot(g, x + 4, y + 2, 3, 3, ["#FFC2CF", "#FFFFFF", "#C08A5A"][i % 3]); box(r, x + 1, y + 4, 6, 4, [RED, BLUE, GOLD][i % 3]); }, 11), 184, 94, 10);
  h.solid(pic(16, 14, (r, g) => { dot(g, 8, 7, 8, 7, RED); r(1, 6, 14, 2, WHITE); r(5, 3, 2, 2, CREAM); }), 176, 166, 7);
  h.flat(pic(20, 30, (r) => { for (let j = 0; j < 9; j++) { r(10 - j, 1 + j, j * 2 + 1, 1, CORAL); r(10 - j, 18 - j, j * 2 + 1, 1, GOLD); } for (let y = 19; y < 29; y += 3) r(9 + (y % 2) * 2, y, 2, 2, DARK_WISTERIA); }), 82, 46);
  for (const [x, y, c] of [[200, 160, RED], [213, 160, BLUE], [206, 149, GOLD], [234, 172, WISTERIA]] as const) h.solid(block_(c), x, y, 6);
  const janken = () => {
    const hands: [string, string][] = [["ぐー", "guu, rock"], ["ちょき", "choki, scissors"], ["ぱー", "paa, paper"]];
    const play = (wins: number) => {
      if (wins >= 2) return h.reward(L("まいりました！たま_の かち_です。", "I give up! You win, Tama."));
      game.menu("さいしょは ぐー、じゃんけん…", hands.map(([ja, sub], i) => ({
        label: ja, sub, pick: () => {
          const other = Math.floor(Math.random() * 3), result = (i - other + 3) % 3; // 2 means Tama wins
          const text = `${hands[other][0]}！ ${result === 0 ? "あいこ (aiko, a draw)" : result === 2 ? "かち (kachi, you win)" : "まけ (make, you lose)"}`;
          game.chime(result === 2 ? "good" : result === 1 ? "bad" : "pickup");
          game.speak(`ぽん、${hands[other][0]}`);
          game.menu(text, [{ label: "つぎ", sub: "tsugi, next", pick: () => play(wins + (result === 2 ? 1 : 0)) }], `Wins: ${wins + (result === 2 ? 1 : 0)} of 2`);
        },
      })), `saisho wa guu, janken... Win twice. Wins: ${wins}`);
      game.speak("じゃんけん");
    };
    play(0);
  };
  h.spot(58, 176, "Play", "じゃんけん", janken, { mark: 132 });
  h.host(["じゃんけん", "janken, rock paper scissors", janken]);
  return h.room;
};

const windows: RoomMaker = (game) => {
  const h = house(game, "windows", { w: 248, h: 188, floor: ["#C9A079", "#BF956D"], wall: "#E4ECFA", host: { name: "まどや (window maker)", x: 176, y: 142, at: [176, 162], hello: L("いらっしゃい。どんな まど_が いい_です_か。", "Welcome. What kind of window would you like?"), talk: [
    { text: L("あつい_です_ね。まど_を あけます_か。", "It's hot. Shall we open the window?"), right: L("はい、あけて ください。", "Yes, please open it."), wrong: [L("はい、しめて ください。", "Yes, please close it."), L("はい、たべて ください。", "Yes, please eat it.")] },
    { text: L("まど_から なに_が みえます_か。", "What can you see from the window?"), answers: [{ reply: L("そら_が みえます。", "I can see the sky."), then: L("いい てんき_です_ね。", "Nice weather.") }, { reply: L("いえ_が みえます。", "I can see houses."), then: L("にぎやか_な まち_です_ね。", "It's a lively town.") }] },
  ] } });
  h.word(0, 122, 46);
  h.flat(windowShape("round"), 34, 46); h.flat(windowShape("tri"), 78, 46); h.flat(windowShape("square"), 212, 46);
  h.lettersBoard(167);
  h.solid(table(56, WOOD, 16), 52, 108, 10);
  h.on(pic(44, 22, (r) => { for (let i = 0; i < 4; i++) { box(r, i * 9, i * 2, 18, 18, LIGHT_BLUE); r(i * 9 + 3, i * 2 + 3, 1, 8, WHITE); } }), 52, 108, 15);
  h.word(1, 134, 116);
  h.flat(rug(70, 36, LIGHT_BLUE, DARK_WOOD), 122, 154);
  h.solid(windowShape("round"), 222, 180, 8); h.solid(windowShape("square"), 112, 92, 8);
  h.word(2, 208, 108);
  h.solid(counter(50), 176, 150);
  h.solid(pic(36, 34, (r) => { for (const x of [0, 10, 20]) { box(r, x, 2, 16, 32, DARK_WOOD); r(x + 2, 4, 12, 28, LIGHT_BLUE); r(x + 4, 6, 1, 12, WHITE); } }), 36, 168, 10);
  const order = () => {
    let shape = "まる";
    const sees: [string, string, string][] = [["やま", "yama", "a mountain"], ["つき", "tsuki", "the moon"], ["くも", "kumo", "a cloud"], ["ほし", "hoshi", "a star"]];
    const [see, ro, en] = shuffled(sees)[0];
    h.run([
      h.choose(L("どんな かたち_です_か。", "What shape?"), ["まる|maru, round", "しかく|shikaku, square", "さんかく|sankaku, triangle"], (t) => (shape = t)),
      h.choose(L("おおきさ_は？", "What size?"), ["おおきい|ookii, big", "ちいさい|chiisai, small"]),
      h.quiz(L("まど_を つけました。あけて みましょう。「あける」_は？", "The window is in. Which word means to open?"), "あける|akeru, open", ["しめる|shimeru, close", "ねる|neru, sleep"]),
      { q: L(see, `Listen: what can be seen through the window?`), listen: true, hint: `It is ${en}.`, c: sees.map((s) => ({ t: s[0], s: s[1], ok: s[0] === see })) },
    ], () => h.reward(L(`${shape === "さんかく" ? "さんかくの" : `${shape}い`} まど、いい_です_ね！`, `A lovely window. Out there: ${en} (${ro}).`)));
  };
  h.spot(52, 120, "Order", "まど", order, { mark: 68 });
  h.host(["ちゅうもん", "chuumon, order a window", order]);
  return h.room;
};

const bags: RoomMaker = (game) => {
  const h = house(game, "bags", { w: 252, h: 190, floor: ["#D9C3A5", "#CFB897"], wall: "#FFE6EC", host: { name: "かばんや (bag seller)", x: 126, y: 112, at: [126, 132], hello: L("いらっしゃいませ。かばん_を みて いって ください。", "Welcome. Have a look at the bags."), talk: [
    { text: L("どんな かばん_を おさがし_です_か。", "What kind of bag are you looking for?"), answers: [{ reply: L("おおきい かばん_です。", "A big bag."), then: L("りょこう_に いい_です_ね。", "Good for a trip.") }, { reply: L("ちいさい かばん_です。", "A small bag."), then: L("かるくて べんり_です_よ。", "It's light and handy.") }] },
    { text: L("この いろ_は どう_です_か。", "How about this colour?"), right: L("いい_です_ね。", "It's nice."), wrong: [L("いい あじ_です_ね。", "It tastes nice."), L("いい おと_です_ね。", "It sounds nice.")] },
  ] } });
  h.flat(bagRack(), 46, 46); h.flat(bagRack(), 206, 46);
  h.lettersBoard(126);
  [RED, DARK_WISTERIA, BLUE, DEEP_PINK].forEach((c, i) => h.solid(randoseru(c), 24 + i * 20, 92, 8));
  h.word(0, 210, 100);
  h.word(1, 182, 130);
  h.word(2, 60, 132);
  h.solid(counter(56, WOOD, DARK_CORAL), 126, 120);
  h.on(register(), 142, 120, 16);
  h.solid(clothTable(44, LILAC), 216, 160, 10);
  h.on(randoseru(GOLD), 216, 160, 14);
  h.flat(rug(56, 30), 46, 172);
  const pack = () => {
    const things: [string, string][] = [["えんぴつ", "enpitsu, a pencil"], ["ほん", "hon, a book"], ["おべんとう", "obentou, a lunch box"], ["すいとう", "suitou, a water bottle"], ["ぼうし", "boushi, a hat"], ["てがみ", "tegami, a letter"], ["かさ", "kasa, an umbrella"]];
    const wanted = shuffled(things).slice(0, 3);
    h.run([
      ...wanted.map(([ja, en], i): Step => ({ q: L(`${ja}を いれて ください。`, `Put it in the bag, please (${i + 1} of 3).`), listen: true, hint: `${ja} is ${en}.`, c: [{ t: ja, s: en, ok: true }, ...shuffled(things.filter((t) => !wanted.some((w) => w[0] === t[0]))).slice(0, 2).map((t) => ({ t: t[0], s: t[1], ok: false }))] })),
      h.quiz(L("かばん_が いっぱい_に なりました。どう します_か。", "The bag is full. What do you do?"), "しめる|shimeru, close it", ["たべる|taberu, eat it", "あらう|arau, wash it"]),
    ], () => h.reward(L("じょうず_に はいりました_ね！", "You packed it nicely!")));
  };
  h.spot(216, 172, "Pack", "かばん", pack, { mark: 126 });
  h.host(["いれる", "ireru, pack a bag", pack]);
  return h.room;
};

const pudding: RoomMaker = (game) => {
  const h = house(game, "pudding", { w: 252, h: 194, floor: ["#FFEBC2", "#FFE2A8"], wall: "#FFF6E6", host: { name: "ぷりんや (pudding maker)", x: 126, y: 92, at: [126, 118], hello: L("いらっしゃいませ！ぷりん_は いかが_です_か。", "Welcome! How about a pudding?"), talk: [
    { text: L("あまい もの_は すき_です_か。", "Do you like sweet things?"), answers: [{ reply: L("だいすき_です！", "I love them!"), then: L("わたし_も_です！", "Me too!") }, { reply: L("すこし すき_です。", "I like them a little."), then: L("じゃあ、ちいさい の_を どうぞ。", "Then have a small one.") }] },
    { text: L("ぷりん_は どこ_で たべます_か。", "Where will you eat your pudding?"), right: L("ここ_で たべます。", "I'll eat it here."), wrong: [L("ここ_を たべます。", "I'll eat this place."), L("ここ_で ねます。", "I'll sleep here.")] },
  ] } });
  h.flat(noren(68, "#C97F1E", "ぷりん"), 126, 22);
  h.flat(window_(34, 26), 40, 40); h.flat(window_(34, 26), 212, 40);
  h.lettersBoard(76, 45);
  h.solid(puddingCase(), 126, 106, 12);
  h.on(register(), 148, 106, 24);
  h.word(1, 40, 100);
  h.word(2, 214, 100);
  for (const x of [52, 200]) { h.solid(table(30, PINK), x, 152, 9); h.flat(stool(GOLD), x - 25, 152); h.flat(stool(GOLD), x + 25, 152); }
  h.word(0, 126, 144);
  h.solid(vase(), 236, 188, 6);
  const p = h.ware("purin", "ぷりん", "purin", "a pudding", 250, pic(14, 12, (r, g) => { dot(g, 7, 8, 6, 4, "#FFD98A"); r(3, 2, 8, 3, DARK_WOOD); r(6, 0, 2, 2, RED); r(1, 11, 12, 1, STONE); }));
  const make_ = () => h.run([
    h.quiz(L("まず、なに_を わります_か。", "First, what do we crack?"), "たまご|tamago, eggs", ["いし|ishi, a stone", "まど|mado, a window"]),
    h.quiz(L("しろい のみもの_を いれます。", "We add the white drink."), "ぎゅうにゅう|gyuunyuu, milk", ["おちゃ|ocha, tea", "しょうゆ|shouyu, soy sauce"]),
    h.quiz(L("あまく します。なに_を いれます_か。", "To make it sweet, what goes in?"), "さとう|satou, sugar", ["しお|shio, salt", "す|su, vinegar"]),
    h.quiz(L("むして、それから…", "Steam it, and then...?"), "ひやします|hiyashimasu, chill it", ["ほします|hoshimasu, hang it to dry", "なげます|nagemasu, throw it"]),
  ], () => { game.give(p.id!); h.reward(L("おいしそう！ひとつ どうぞ。", "It looks delicious! Have one.")); });
  h.spot(52, 164, "Sit", "ぷりん", () => h.eat(p), { mark: 130 });
  h.host(["かう", "kau, buy puddings", () => h.sell(L("いくつ いります_か。", "What would you like?"), [p])], ["つくる", "tsukuru, make pudding", make_]);
  return h.room;
};

export const hiragana: Record<string, RoomMaker> = { house: home, persimmon, sushi, clock, butcher, flower, riceCake, bath, bird, book, locksmith, toys, windows, bags, pudding };
