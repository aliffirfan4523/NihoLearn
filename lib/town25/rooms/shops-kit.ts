/** What every shop shares: things to sell, the basket, the till, eating, and the furniture. */
import { GOODS, type GoodId } from "@/lib/street/goods";
import { goodArt } from "@/lib/street/town-art";
import { picture } from "@/lib/street/scenery";
import type { PixelGrid } from "@/lib/street/pixels";
import {
  art, label, make, sizeOf, INK, COCOA, WOOD, DARK_WOOD, WHITE, CREAM, CORAL, DARK_CORAL, GOLD, DARK_GOLD,
  WISTERIA, DARK_WISTERIA, LILAC, PINK, DEEP_PINK, STONE, RED, BLUE, LIGHT_BLUE,
  type Actor, type Draw, type Game, type Row, type Spot, type Thing,
} from "./api";

/* ── Things to sell ── */
export interface Ware { id: string; ja: string; romaji: string; en: string; price: number; icon: HTMLCanvasElement }

export const good = (id: GoodId): Ware => {
  const g = GOODS[id];
  return { id, ja: g.word, romaji: g.romaji, en: g.meaning, price: g.price, icon: art(goodArt(id)) };
};

const pix = (name: string, w: number, h: number, draw: (g: PixelGrid) => void) => art(picture(`shops-${name}`, w, h, draw));

/** Things that goods.ts does not have. The id is the Japanese word, so the bag can name it even after a reload. */
const own = (ja: string, romaji: string, en: string, price: number, w: number, h: number, draw: (g: PixelGrid) => void): Ware =>
  ({ id: ja, ja, romaji, en, price, icon: pix(romaji, w, h, draw) });

const bun = (g: PixelGrid, c: string, shade: string) => g.ellipse(7.5, 6.5, 6.5, 4.5, c).rect(2, 9, 11, 1, shade).outline(INK);

export const OWN = {
  milk: own("ぎゅうにゅう", "gyuunyuu", "milk", 220, 10, 16, (g) => g.rect(2, 4, 6, 11, WHITE).rect(3, 2, 4, 2, WHITE).rect(2, 8, 6, 4, LIGHT_BLUE).outline(INK).rect(3, 9, 4, 1, BLUE)),
  egg: own("たまご", "tamago", "eggs", 250, 16, 10, (g) => { g.rect(1, 5, 14, 4, STONE).outline(INK); for (const x of [2, 7, 11]) g.ellipse(x + 1.5, 4, 2, 2.8, CREAM).rect(x, 3, 1, 1, WHITE); }),
  tofu: own("とうふ", "toufu", "tofu", 90, 14, 10, (g) => g.rect(2, 2, 10, 5, WHITE).rect(1, 6, 12, 3, LIGHT_BLUE).outline(INK).rect(3, 3, 2, 1, LILAC)),
  juice: own("ジュース", "juusu", "juice", 150, 9, 15, (g) => g.rect(3, 1, 3, 2, RED).rect(2, 3, 5, 11, GOLD).outline(INK).rect(2, 7, 5, 3, CORAL).rect(2, 4, 1, 3, CREAM)),
  carrot: own("にんじん", "ninjin", "a carrot", 60, 14, 11, (g) => { for (let i = 0; i < 9; i++) g.rect(1 + i, 8 - i, 2 + Math.floor(i / 3), 2 + Math.floor(i / 3), "#F08030"); g.outline(INK).rect(10, 1, 3, 2, DARK_GOLD).rect(4, 6, 2, 1, DARK_CORAL); }),
  banana: own("バナナ", "banana", "a banana", 190, 16, 11, (g) => g.rect(2, 3, 3, 4, GOLD).rect(4, 6, 8, 3, GOLD).rect(11, 4, 3, 4, GOLD).rect(12, 2, 2, 2, DARK_WOOD).outline(INK).rect(5, 8, 6, 1, DARK_GOLD)),
  onion: own("たまねぎ", "tamanegi", "an onion", 70, 12, 13, (g) => g.ellipse(6, 8, 4.8, 4.4, "#E8A858").rect(5, 2, 2, 2, "#E8A858").outline(INK).rect(4, 6, 1, 5, DARK_GOLD).rect(8, 7, 1, 3, CREAM)),
  bread: own("しょくパン", "shokupan", "sliced bread", 200, 14, 13, (g) => g.rect(2, 4, 10, 8, CREAM).rect(1, 2, 12, 3, WOOD).rect(1, 5, 1, 7, WOOD).rect(12, 5, 1, 7, WOOD).outline(INK)),
  bento: own("おべんとう", "obentou", "a lunch box", 480, 18, 12, (g) => g.rect(1, 2, 16, 9, INK).rect(2, 3, 7, 7, WHITE).rect(5, 5, 2, 2, RED).rect(10, 3, 6, 3, GOLD).rect(10, 7, 6, 3, DARK_CORAL).outline(INK)),
  karaage: own("からあげ", "karaage", "fried chicken", 240, 15, 13, (g) => g.ellipse(5, 4, 3, 3, DARK_GOLD).ellipse(10, 4, 3, 3, GOLD).ellipse(7.5, 6, 3, 3, WOOD).rect(3, 7, 9, 5, RED).outline(INK).rect(5, 8, 1, 4, WHITE).rect(9, 8, 1, 4, WHITE)),
  nikuman: own("にくまん", "nikuman", "a pork bun", 160, 15, 12, (g) => bun(g, WHITE, STONE).rect(6, 2, 3, 1, STONE).rect(5, 3, 1, 2, LILAC).rect(9, 3, 1, 2, LILAC)),
  anpan: own("あんパン", "anpan", "a sweet bean bun", 160, 15, 12, (g) => bun(g, DARK_GOLD, DARK_WOOD).rect(5, 3, 4, 1, GOLD).rect(7, 4, 1, 1, INK).rect(9, 5, 1, 1, INK)),
  curryBread: own("カレーパン", "karee pan", "curry bread", 210, 15, 12, (g) => bun(g, "#D88A30", DARK_WOOD).rect(4, 4, 1, 1, GOLD).rect(8, 3, 1, 1, GOLD).rect(10, 6, 1, 1, GOLD).rect(6, 6, 1, 1, CREAM)),
  croissant: own("クロワッサン", "kurowassan", "a croissant", 230, 17, 11, (g) => g.ellipse(8.5, 5.5, 5, 4, GOLD).rect(1, 6, 4, 3, DARK_GOLD).rect(12, 6, 4, 3, DARK_GOLD).outline(INK).rect(6, 3, 1, 5, DARK_GOLD).rect(10, 3, 1, 5, DARK_GOLD)),
  ribbon: own("リボン", "ribon", "a ribbon", 400, 15, 10, (g) => g.rect(1, 1, 5, 7, DEEP_PINK).rect(9, 1, 5, 7, DEEP_PINK).rect(6, 3, 3, 3, RED).outline(INK).rect(2, 2, 2, 1, PINK)),
  keychain: own("キーホルダー", "kii horudaa", "a key ring", 500, 12, 16, (g) => g.ellipse(6, 4, 3.5, 3.5, STONE).ellipse(6, 4, 1.8, 1.8, CREAM).rect(3, 8, 6, 7, LIGHT_BLUE).outline(INK).rect(5, 10, 2, 2, WHITE).rect(5, 13, 2, 1, BLUE)),
  manju: own("おまんじゅう", "omanjuu", "a box of sweet buns", 1000, 18, 12, (g) => { g.rect(1, 3, 16, 8, RED).outline(INK); for (const x of [3, 8, 13]) g.ellipse(x + 1, 6, 2.2, 2.2, WOOD).rect(x, 5, 1, 1, CREAM); g.rect(2, 9, 14, 1, GOLD); }),
  ramune: own("ラムネ", "ramune", "a ramune soda", 200, 9, 16, (g) => g.rect(3, 1, 3, 3, LIGHT_BLUE).rect(3, 4, 3, 2, "#CFE6FF").rect(2, 6, 5, 9, LIGHT_BLUE).outline(INK).rect(3, 4, 2, 2, BLUE).rect(2, 9, 5, 3, WHITE)),
  yakisoba: own("やきそば", "yakisoba", "fried noodles", 600, 18, 11, (g) => { g.ellipse(9, 7, 8, 3.5, WHITE).ellipse(9, 5, 6, 3.5, DARK_GOLD).outline(INK); for (let i = 0; i < 6; i++) g.rect(4 + i * 2, 3 + (i % 3), 2, 1, i % 2 ? GOLD : WOOD); g.rect(8, 2, 2, 2, RED); }),
  chashumen: own("チャーシューメン", "chaashuu men", "pork ramen", 900, 18, 13, (g) => g.rect(1, 5, 16, 3, INK).rect(3, 8, 12, 2, INK).rect(5, 10, 8, 2, INK).rect(2, 3, 14, 2, GOLD).outline(INK).ellipse(5, 3, 2.5, 2, DARK_CORAL).ellipse(9, 3, 2.5, 2, CORAL).ellipse(13, 3, 2.5, 2, DARK_CORAL).rect(2, 6, 14, 1, RED)),
};

/* ── Numbers and money ── */
const ONES = ["", "いち", "に", "さん", "よん", "ご", "ろく", "なな", "はち", "きゅう"];
const ONES_R = ["", "ichi", "ni", "san", "yon", "go", "roku", "nana", "hachi", "kyuu"];
function place(d: number, ja: string, romaji: string, odd: Record<number, [string, string]>): [string, string] {
  if (!d) return ["", ""];
  if (odd[d]) return odd[d];
  return [ONES[d] + ja, ONES_R[d] + romaji];
}
/** A price as it is said: [kana, romaji], up to 99,999. */
export function said(n: number): [string, string] {
  if (n === 0) return ["ゼロ", "zero"];
  const man = Math.floor(n / 10000);
  const parts = [
    [man ? ONES[man] + "まん" : "", man ? ONES_R[man] + "man" : ""],
    place(Math.floor(n / 1000) % 10, "せん", "sen", { 1: ["せん", "sen"], 3: ["さんぜん", "sanzen"], 8: ["はっせん", "hassen"] }),
    place(Math.floor(n / 100) % 10, "ひゃく", "hyaku", { 1: ["ひゃく", "hyaku"], 3: ["さんびゃく", "sanbyaku"], 6: ["ろっぴゃく", "roppyaku"], 8: ["はっぴゃく", "happyaku"] }),
    place(Math.floor(n / 10) % 10, "じゅう", "juu", { 1: ["じゅう", "juu"] }),
    // 4 yen is よえん, not よんえん. Every caller puts えん straight after.
    place(n % 10, "", "", { 4: ["よ", "yo"] }),
  ];
  return [parts.map((p) => p[0]).join(""), parts.map((p) => p[1]).filter(Boolean).join(" ")];
}
export const yen = (n: number) => `¥${n.toLocaleString("en")}`;

const VALUES = [10000, 5000, 1000, 500, 100, 50, 10, 5, 1];
const coinArt = (v: number) => v >= 1000
  ? pix(`note-${v}`, 22, 13, (g) => g.rect(1, 1, 20, 11, v === 10000 ? "#E9C9A8" : v === 5000 ? LILAC : LIGHT_BLUE).outline(INK).ellipse(11, 6.5, 3.5, 3.5, CREAM).rect(3, 3, 3, 2, COCOA).rect(16, 8, 3, 2, COCOA))
  : pix(`coin-${v}`, 16, 16, (g) => {
    const c = v === 500 ? "#E8C468" : v === 100 || v === 50 || v === 1 ? "#D8D4DC" : v === 5 ? "#E8B040" : "#C87848";
    const r = v === 500 ? 7 : v === 100 ? 6 : v === 1 ? 5 : 5.5;
    g.ellipse(8, 8, r, r, c).outline(INK).rect(5, 5, 2, 1, WHITE).rect(6, 8, 4, 1, COCOA).rect(7, 10, 2, 1, COCOA);
    if (v === 50 || v === 5) g.ellipse(8, 8, 1.6, 1.6, CREAM);
  });
const coinName = (v: number) => (v >= 1000 ? `${said(v)[0]}えんさつ` : `${said(v)[0]}えんだま`);

/** A number of yen as the coins and notes that make it up. */
export function coins(n: number) {
  const out: string[] = [];
  for (const v of VALUES) {
    const c = Math.floor(n / v);
    if (c) out.push(`${yen(v)} × ${c}`);
    n %= v;
  }
  return out.join("、 ") || "¥0";
}

/** Rows that put a coin or a note down. None can be more than is in the purse. */
export const moneyRows = (game: Game, down: number, add: (v: number) => void): Row[] =>
  VALUES.filter((v) => v >= 10 && v <= game.save.yen).map((v) => ({
    label: coinName(v), sub: v >= 1000 ? "a note" : "a coin", end: yen(v), icon: coinArt(v),
    disabled: down + v > game.save.yen,
    pick: () => { game.chime("coin"); add(v); },
  }));

export const wallet = (game: Game) => `さいふ (wallet): ${yen(game.save.yen)}${game.save.yen < 500 ? "  ▲ おかねが すくないです" : ""}`;

/** On coming into a shop with little money, say so, and where to get more. */
export function lowMoney(game: Game) {
  if (game.save.yen < 500) game.toast(`おかねが すくないです (${yen(game.save.yen)}). コンビニの ATM で おろせます。`);
}

/* ── Talking with choices ── */
export interface Line { ja: string; romaji: string; en: string }
export const L = (ja: string, romaji: string, en: string): Line => ({ ja, romaji, en });
const hidden = (c: string) => document.body.classList.contains(c);
/** A line written under a menu's title, with the helps the player has left switched on. */
export const written = (l: Line) => [l.ja, hidden("no-romaji") ? "" : l.romaji, hidden("no-english") ? "" : l.en].filter(Boolean).join("\n");
export const reply = (l: Line, pick: () => void, more: Partial<Row> = {}): Row =>
  ({ label: l.ja, sub: [l.romaji, l.en].filter(Boolean).join(", "), pick, ...more });

/** Someone says a line and the player answers from a list. */
export function ask(game: Game, who: string, l: Line, rows: Row[], under = "") {
  game.menu(who, rows, written(l) + (under ? `\n\n${under}` : ""));
  game.speak(l.ja);
}
export const tell = (game: Game, who: string, l: Line, face?: Actor) => {
  game.closeMenu();
  game.say(who, l.ja, l.romaji, l.en, face?.img);
};

/* ── The basket ── */
export interface Basket {
  items: Ware[];
  /** What it is called: かご, トレー. */
  ja: string;
  en: string;
}
export const basket = (ja: string, en: string): Basket => ({ items: [], ja, en });
export const total = (b: Basket) => b.items.reduce((n, w) => n + w.price, 0);
const grouped = (b: Basket) => {
  const m = new Map<Ware, number>();
  for (const w of b.items) m.set(w, (m.get(w) ?? 0) + 1);
  return [...m];
};
const inIt = (b: Basket) => `${b.ja}: ${b.items.length}こ、${yen(total(b))}`;

/** What is in the basket. Picking a thing puts it back. */
export function lookIn(game: Game, b: Basket, back?: () => void) {
  const rows: Row[] = grouped(b).map(([w, n]) => ({
    label: `${w.ja} ×${n}`, sub: "もどす (put one back)", end: yen(w.price * n), icon: w.icon,
    pick: () => { b.items.splice(b.items.indexOf(w), 1); game.chime("pickup"); game.speak(w.ja); lookIn(game, b, back); },
  }));
  if (b.items.length) rows.push(reply(L("ぜんぶ もどす", "zenbu modosu", "put everything back"), () => { b.items.length = 0; game.chime("pickup"); lookIn(game, b, back); }));
  if (back) rows.push(reply(L("たなに もどる", "tana ni modoru", "back to the shelf"), back));
  game.menu(`${b.ja} (${b.en})`, rows, b.items.length ? `${inIt(b)}\n${wallet(game)}` : `${b.ja}には なにも ありません。\n(Nothing in it.)`);
}

/** One shelf: pick a thing and it goes into the basket. */
export function shelfMenu(game: Game, title: string, wares: Ware[], b: Basket, added = "") {
  // Said in the note, not in a toast, which would lie over the list on a phone.
  const show = (last = "") => shelfMenu(game, title, wares, b, last);
  const rows: Row[] = wares.map((w) => ({
    label: w.ja, sub: `${w.romaji}, ${w.en}`, end: yen(w.price), icon: w.icon,
    pick: () => {
      if (b.items.length >= 20) return game.toast("もう いっぱいです。 (It is full.)");
      b.items.push(w);
      game.chime("pickup");
      game.speak(w.ja);
      show(`✓ ${w.ja}を ${b.ja}に いれました。\n`);
    },
  }));
  rows.push({ label: `${b.ja}を みる`, sub: `see the ${b.en}`, end: `${b.items.length}こ`, pick: () => lookIn(game, b, () => show()) });
  game.menu(title, rows, `${added}${inIt(b)}\n${wallet(game)}`);
}

/* ── Paying ── */
/** Coins and notes go on the tray until there is enough. `done` gets what was put down. */
export function payTray(game: Game, who: string, price: number, done: (down: number) => void, down = 0, short: Row[] = []) {
  if (game.save.yen < price) {
    return ask(game, who, L("おかねが たりないようです。", "okane ga tarinai you desu", "It seems you do not have enough money."),
      [...short, reply(L("すみません、やめます。", "sumimasen, yamemasu", "Sorry, I'll stop."), () => game.closeMenu())],
      `${yen(price)}\n${wallet(game)}\nコンビニの ATM で おろせます。(The konbini ATM has cash.)`);
  }
  const [ja, ro] = said(price);
  const rows = moneyRows(game, down, (v) => payTray(game, who, price, done, down + v, short));
  if (down >= price) rows.unshift(reply(L("これで おねがいします。", "kore de onegai shimasu", "Here you are."), () => done(down), { end: yen(down) }));
  if (down) rows.push(reply(L("やりなおす", "yarinaosu", "start again"), () => payTray(game, who, price, done, 0, short)));
  const note = `ごうけい (total): ${yen(price)}\nトレー (on the tray): ${yen(down)}\n${wallet(game)}`;
  if (down === 0) ask(game, who, L(`ぜんぶで ${ja}えんです。`, `zenbu de ${ro} en desu`, `That is ${price} yen altogether.`), rows, note);
  else game.menu(who, rows, note);
}

/** A question at the till and its answers. `add` puts a charge on the bill. */
export interface Question { line: Line; under?: () => string; answers: (Line & { add?: [string, number]; then?: () => void })[] }

export const BAG_QUESTION: Question = {
  line: L("ふくろは いりますか。", "fukuro wa irimasu ka", "Do you need a bag?"),
  answers: [
    { ...L("はい、おねがいします。", "hai, onegai shimasu", "Yes, please."), add: ["レジぶくろ", 10] },
    L("いいえ、だいじょうぶです。", "iie, daijoubu desu", "No, I'm fine."),
  ],
};
/** Points are kept for each shop under shops_points_<key>. */
export function pointQuestion(game: Game, key: string): Question {
  const flag = `shops_points_${key}`, has = typeof game.save.flags[flag] === "number";
  return {
    line: L("ポイントカードは おもちですか。", "pointo kaado wa omochi desu ka", "Do you have a points card?"),
    answers: has
      ? [L("はい、あります。", "hai, arimasu", "Yes, I do."), L("いいえ、ないです。", "iie, nai desu", "No, I don't.")]
      : [
        L("いいえ、ないです。", "iie, nai desu", "No, I don't."),
        { ...L("カードを つくりたいです。", "kaado o tsukuritai desu", "I'd like to make a card."), then: () => { game.save.flags[flag] = 0; game.keep(); } },
      ],
  };
}

export interface Till {
  who: string;
  face: Actor;
  basket: Basket;
  /** Asked in order after the scanning. */
  questions: Question[];
  /** For points. */
  key?: string;
  /** After the money has changed hands and the things are in the bag. */
  paid?: (bought: Ware[]) => void;
}

/** The whole visit to the till: scan each thing, answer, pay, get change and a receipt. */
export function checkout(game: Game, till: Till) {
  const { who, basket: b } = till;
  if (!b.items.length) return tell(game, who, L("いらっしゃいませ。", "irasshaimase", "Welcome!"), till.face);
  const extras: [string, number][] = [];
  const bill = () => total(b) + extras.reduce((n, e) => n + e[1], 0);
  const flag = `shops_points_${till.key}`;
  const points = () => Number(game.save.flags[flag] ?? 0);
  let spent = 0;

  const scan = (i: number) => {
    const w = b.items[i];
    if (!w) return question(0);
    const [ja, ro] = said(w.price);
    const so = b.items.slice(0, i + 1).reduce((n, x) => n + x.price, 0);
    game.chime("pickup");
    ask(game, who, L(`${w.ja}、${ja}えん。`, `${w.romaji}, ${ro} en`, `${w.en[0].toUpperCase()}${w.en.slice(1)}, ${w.price} yen.`),
      [{ label: i + 1 < b.items.length ? "ピッ (next one)" : "ピッ (that's all)", icon: w.icon, end: `${i + 1}/${b.items.length}`, pick: () => scan(i + 1) }],
      `ピッ！  しょうけい (so far): ${yen(so)}`);
  };
  const question = (i: number) => {
    const q = till.questions[i];
    if (!q) return askPoints();
    ask(game, who, q.line, q.answers.map((a) => reply(a, () => {
      if (a.add) extras.push(a.add);
      a.then?.();
      question(i + 1);
    }, { end: a.add ? `+${yen(a.add[1])}` : "" })), q.under?.() ?? "");
  };
  // One point is one yen off, as at most Japanese tills.
  const pay = () => payTray(game, who, bill(), finish, 0, [reply(L("しなものを もどします。", "shinamono o modoshimasu", "I'll put something back."), () => lookIn(game, b))]);
  const askPoints = () => {
    const n = Math.min(points(), bill());
    if (n < 10) return pay();
    ask(game, who, L("ポイントを つかいますか。", "pointo o tsukaimasu ka", "Will you use your points?"), [
      reply(L("はい、つかいます。", "hai, tsukaimasu", "Yes, I will."), () => { spent = n; extras.push(["ポイント", -n]); pay(); }, { end: `-${yen(n)}` }),
      reply(L("いいえ、ためます。", "iie, tamemasu", "No, I'll save them."), pay),
    ], `ポイント: ${points()}`);
  };
  const finish = (down: number) => {
    const price = bill(), change = down - price, bought = [...b.items];
    if (!game.pay(price)) return game.closeMenu();
    for (const w of bought) game.give(w.id);
    const receipt = [...grouped(b).map(([w, n]) => `${w.ja} ×${n}   ${yen(w.price * n)}`), ...extras.map(([n, p]) => `${n}   ${p < 0 ? `-${yen(-p)}` : yen(p)}`)];
    b.items.length = 0;
    let card = "";
    if (typeof game.save.flags[flag] === "number") {
      game.save.flags[flag] = points() - spent + Math.floor(price / 100);
      game.keep();
      card = `\nポイントカード: ${points()}ポイント (points)`;
    }
    game.chime("good");
    const [ja, ro] = said(change);
    const line = change
      ? L(`${ja}えんの おかえしと レシートです。`, `${ro} en no okaeshi to reshiito desu`, `Here is ${change} yen change and your receipt.`)
      : L("ちょうど いただきます。レシートです。", "choudo itadakimasu. reshiito desu", "Exactly right. Your receipt.");
    ask(game, who, line,
      [reply(L("ありがとう。", "arigatou", "Thank you."), () => {
        till.paid?.(bought);
        if (!till.paid) tell(game, who, L("ありがとう ございました。また どうぞ。", "arigatou gozaimashita. mata douzo", "Thank you very much. Please come again."), till.face);
      })],
      `── レシート ──\n${receipt.join("\n")}\nごうけい ${yen(price)}\nおあずかり ${yen(down)}\nおつり ${yen(change)}${change ? ` (${coins(change)})` : ""}${card}`);
  };
  ask(game, who, L("いらっしゃいませ。おあずかりします。", "irasshaimase. oazukari shimasu", "Welcome. I'll take these."),
    [reply(L("おねがいします。", "onegai shimasu", "Please."), () => scan(0)), { label: `${b.ja}を みる`, sub: `see the ${b.en}`, pick: () => lookIn(game, b, () => checkout(game, till)) }],
    wallet(game));
}

/** Keeps Tama in while there is something unpaid. */
export const unpaid = (game: Game, b: Basket, who: string, face: Actor) => () => {
  if (!b.items.length) return true;
  game.chime("bad");
  tell(game, who, L("おきゃくさま、おかいけいが まだの ようですが…", "okyakusama, okaikei ga mada no you desu ga", "Excuse me, it seems you haven't paid yet."), face);
  game.toast(`はらうか、${b.ja}を もどして ください。 (Pay, or put them back.)`);
  return false;
};

/* ── Eating ── */
/** いただきます, a few mouthfuls, ごちそうさまでした. */
export function eat(game: Game, dish: Ware, sound: Line, done: () => void, bite = -1) {
  const next = (n: number) => () => { game.chime(n > 3 ? "good" : "pickup"); eat(game, dish, sound, done, n); };
  if (bite < 0) {
    return ask(game, dish.ja, L("いい においです。", "ii nioi desu", "It smells good."),
      [reply(L("いただきます！", "itadakimasu", "said before eating"), () => { game.speak("いただきます"); next(0)(); }, { icon: dish.icon })]);
  }
  if (bite < 3) {
    return ask(game, dish.ja, sound, [{ label: bite ? "もう ひとくち (one more)" : "たべる (eat)", icon: dish.icon, end: `${bite}/3`, pick: next(bite + 1) }]);
  }
  ask(game, dish.ja, L("おいしかった！", "oishikatta", "That was delicious!"),
    [reply(L("ごちそうさまでした。", "gochisousama deshita", "said after eating"), () => { game.closeMenu(); game.speak("ごちそうさまでした"); game.chime("good"); done(); })]);
}

/** A dish on a counter or table: `up` pixels of nothing under it, so it sorts in front of the furniture it is on. */
export const onTop = (dish: Ware, up: number) => make(dish.icon.width, dish.icon.height + up, (g) => g.drawImage(dish.icon, 0, 0));

/* ── Furniture ── */
/** A thing that stands on the floor, blocking `deep` pixels up from its foot. */
export const stand = (img: HTMLCanvasElement, x: number, base: number, deep = 12): Thing => ({ img, x, base, block: [sizeOf(img).w, deep] });
export const onWall = (img: HTMLCanvasElement, x: number, base: number): Thing => ({ img, x, base, flat: true });
export const sign = (text: string, x: number, base = 24, back = CREAM, ink = INK, size = 8) => onWall(label(text, size, back, ink), x, base);
export const spot = (x: number, y: number, label: string, name: string, act: () => void, more: Partial<Spot> = {}): Spot => ({ x, y, label, name, act, ...more });

const box = (r: Draw, x: number, y: number, w: number, h: number, fill: string, edge = INK) => { r(x, y, w, h, edge); r(x + 1, y + 1, w - 2, h - 2, fill); };
export { box };

/** Draws a thing's picture, at most `max` wide, standing on `base`. */
function put(g: CanvasRenderingContext2D, img: HTMLCanvasElement, cx: number, base: number) {
  g.drawImage(img, Math.round(cx - img.width / 2), base - img.height);
}
/** A price tag: the number drawn small and sharp. The pictures that hold these are drawn 4 times size. */
function tag(g: CanvasRenderingContext2D, price: number, cx: number, y: number) {
  g.fillStyle = INK; g.fillRect(cx - 8, y, 16, 7);
  g.fillStyle = WHITE; g.fillRect(cx - 7.5, y + 0.5, 15, 6);
  g.fillStyle = price >= 1000 ? RED : INK;
  g.font = "900 5px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(`¥${price}`, cx, y + 3.8);
}
/** Four times size, so that the words on it stay sharp. */
export function fine(w: number, h: number, draw: (g: CanvasRenderingContext2D, r: Draw) => void) {
  const c = make(w * 4, h * 4, (g) => {
    g.scale(4, 4);
    g.imageSmoothingEnabled = false;
    draw(g, (x, y, rw, rh, colour) => { g.fillStyle = colour; g.fillRect(x, y, rw, rh); });
  });
  c.dataset.scale = "4";
  return c;
}

/** A shelf unit with the goods on two boards, each kind with its price tag. */
export function gondola(w: number, wares: Ware[], wood = WOOD) {
  return fine(w, 44, (g, r) => {
    box(r, 0, 4, w, 40, DARK_WOOD);
    r(1, 5, w - 2, 2, wood);
    const each = (w - 4) / wares.length;
    for (const y of [21, 35]) { r(1, y, w - 2, 2, wood); r(1, y + 2, w - 2, 1, INK); }
    wares.forEach((ware, i) => {
      const cx = 2 + each * i + each / 2;
      for (const base of [21, 35]) {
        const n = Math.max(1, Math.floor(each / (ware.icon.width + 1)));
        for (let j = 0; j < n; j++) put(g, ware.icon, cx + (j - (n - 1) / 2) * (ware.icon.width + 1), base);
      }
      tag(g, ware.price, cx, 36);
      if (i) r(2 + each * i, 7, 1, 36, COCOA);
    });
  });
}

/** A lit fridge or freezer against the wall, with doors. */
export function fridge(w: number, wares: Ware[], name: string) {
  return fine(w, 56, (g, r) => {
    box(r, 0, 0, w, 56, "#D8D4E4");
    r(1, 1, w - 2, 9, BLUE);
    g.fillStyle = WHITE; g.font = "900 7px 'Zen Kaku Gothic New',sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText(name, w / 2, 6);
    box(r, 2, 10, w - 4, 40, "#EAF4FF");
    const each = (w - 6) / wares.length;
    wares.forEach((ware, i) => {
      const cx = 3 + each * i + each / 2;
      r(3 + each * i, 29, each, 1, STONE);
      for (const base of [29, 45]) put(g, ware.icon, cx, base);
      tag(g, ware.price, cx, 45);
      r(3 + each * i, 11, 1, 38, STONE);
      r(5 + each * i, 24, 1, 9, DARK_WISTERIA);
      r(6 + each * i, 13, 1, 7, WHITE);
    });
    r(1, 50, w - 2, 5, STONE);
    for (let x = 4; x < w - 4; x += 4) r(x, 52, 2, 1, INK);
  });
}

/** A shop counter, seen from the customer's side. */
export function counter(w: number, top = CREAM, front = WOOD, h = 22) {
  return make(w, h, (_, r) => {
    box(r, 0, 0, w, h, front);
    box(r, 0, 0, w, 8, top);
    r(1, 1, w - 2, 1, WHITE);
    for (let x = 6; x < w - 4; x += 10) r(x, 11, 1, h - 14, DARK_WOOD);
    r(1, h - 3, w - 2, 2, DARK_WOOD);
  });
}
export const register = () => make(20, 17, (_, r) => {
  box(r, 2, 0, 12, 9, DARK_WISTERIA); r(3, 1, 10, 5, LIGHT_BLUE); r(4, 2, 5, 1, WHITE);
  box(r, 0, 9, 17, 8, STONE); for (const x of [2, 5, 8, 11]) { r(x, 11, 2, 1, INK); r(x, 13, 2, 1, INK); }
  r(17, 12, 2, 4, INK); r(18, 11, 2, 2, RED);
});
export const plant = () => make(16, 24, (_, r) => {
  r(7, 6, 2, 10, DARK_WOOD); box(r, 3, 15, 10, 9, CORAL); r(4, 17, 8, 1, DARK_CORAL);
  for (const [x, y, c] of [[2, 4, PINK], [8, 1, DEEP_PINK], [9, 7, PINK], [4, 9, DEEP_PINK]] as const) { box(r, x, y, 6, 6, c); r(x + 2, y + 2, 2, 2, GOLD); }
});
export const stool = () => make(12, 11, (_, r) => { box(r, 1, 0, 10, 5, RED); r(2, 1, 8, 1, PINK); r(3, 5, 2, 6, INK); r(7, 5, 2, 6, INK); });
export const clock = () => make(14, 14, (_, r) => { r(3, 0, 8, 14, INK); r(0, 3, 14, 8, INK); r(1, 1, 12, 12, INK); r(3, 2, 8, 10, WHITE); r(2, 3, 10, 8, WHITE); r(7, 3, 1, 5, INK); r(7, 7, 4, 1, RED); });
export const posterArt = (draw: (r: Draw) => void) => make(24, 28, (_, r) => { box(r, 0, 0, 24, 28, CREAM); draw(r); });
export const window_ = (w: number) => make(w, 28, (_, r) => {
  box(r, 0, 0, w, 28, WOOD); box(r, 2, 2, w - 4, 24, "#E6DDF8");
  for (let x = w / 3; x < w - 6; x += w / 3) r(x, 3, 1, 22, WOOD);
  r(5, 4, 2, 8, WHITE); r(8, 4, 1, 5, WHITE); r(1, 25, w - 2, 2, DARK_WOOD);
});
export const colours = { INK, COCOA, WOOD, DARK_WOOD, WHITE, CREAM, CORAL, DARK_CORAL, GOLD, DARK_GOLD, WISTERIA, DARK_WISTERIA, LILAC, PINK, DEEP_PINK, STONE, RED, BLUE, LIGHT_BLUE };
