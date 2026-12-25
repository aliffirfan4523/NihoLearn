/** Rooms of the Shiosai market street: the market, the noodle shop, fried dough balls, blue ice cream, souvenirs. */
import { BLUE, CORAL, CREAM, DARK_CORAL, DARK_WOOD, DEEP_PINK, GOLD, DARK_GOLD, INK, LIGHT_BLUE, PINK, RED, STONE, WHITE, WOOD, actor, label, make, type RoomMaker } from "../rooms/api";
import { basket, box, checkout, counter, eat, fine, gondola, register, shelfMenu, spot, stand, onWall, unpaid, window_, BAG_QUESTION, type Ware } from "../rooms/shops-kit";
import { oval } from "../rooms/places-kit";
import { L, SEA, SEA_PALE, TILE, TILE_LIGHT, ask, gift, moving, reply, room, settle, tell, ware, yen } from "./isle2-kit";
import { drawFumi } from "./isle2-art";

/** A dish or two set on a counter whose foot is at `base`. */
const onTop = (img: HTMLCanvasElement, x: number, y: number, base: number) => ({ img: make(img.width, img.height + (base - y), (g) => g.drawImage(img, 0, 0)), x, base: base + 0.5 });
/** A strip of red tiles along the top of a wall. */
const eaves = (w: number) => make(w, 12, (g, r) => {
  r(0, 0, w, 7, TILE);
  for (let x = 0; x < w; x += 8) { oval(g, x + 4, 7, 4.5, 4, INK); oval(g, x + 4, 6, 3.5, 3.5, TILE_LIGHT); r(x, 0, 1, 7, "#8F2F20"); }
  r(0, 0, w, 1, INK);
});
const jars = (w: number) => make(w, 30, (_, r) => {
  r(0, 27, w, 3, DARK_WOOD);
  for (let x = 3, i = 0; x < w - 12; x += 14, i++) { box(r, x, 9, 11, 18, ["#FFE0A8", CORAL, CREAM, LIGHT_BLUE][i % 4]); box(r, x + 1, 5, 9, 5, TILE); r(x + 2, 13, 2, 9, WHITE); }
});

/* ── いちば ── */
const fishOn = (colour: string, w: number) => make(w, 11, (g, r) => {
  oval(g, w / 2 - 2, 5.5, w / 2 - 2, 5, INK); oval(g, w / 2 - 2, 5.5, w / 2 - 3, 4, colour);
  r(w - 6, 1, 5, 9, INK); r(w - 5, 2, 3, 7, colour); r(3, 3, 2, 2, INK); r(5, 7, w / 2 - 3, 1, WHITE);
});
const FISH: Ware[] = [
  { id: "あおい さかな", ja: "あおい さかな", romaji: "aoi sakana", en: "a blue fish", price: 500, icon: fishOn(BLUE, 24) },
  { id: "あかい さかな", ja: "あかい さかな", romaji: "akai sakana", en: "a red fish", price: 800, icon: fishOn(RED, 24) },
  { id: "えび", ja: "えび", romaji: "ebi", en: "shrimp", price: 600, icon: make(16, 12, (g, r) => { oval(g, 8, 6, 7, 5, INK); oval(g, 8, 6, 6, 4, CORAL); oval(g, 8, 9, 3, 3, CREAM); r(5, 3, 1, 6, DARK_CORAL); r(9, 2, 1, 5, DARK_CORAL); r(13, 1, 2, 1, INK); }) },
];
const COOKING = [
  { ja: "さしみ", romaji: "sashimi", en: "raw slices" },
  { ja: "しおやき", romaji: "shioyaki", en: "grilled with salt" },
  { ja: "からあげ", romaji: "karaage", en: "deep fried" },
];
const COOK_FEE = 300;

const market: RoomMaker = (game) => {
  const seller = { img: drawFumi(), x: 72, y: 92 }, cook = actor("chef", 250, 92);
  let bought: Ware | null = null, plate: Ware | null = null;
  const shop = () => {
    if (bought) return tell(game, "さかなやさん", L("あちらの ちょうりばへ もって いって ください。", "achira no chouriba e motte itte kudasai.", "Please take it to the kitchen counter over there."), seller);
    ask(game, "さかなやさん", L("いらっしゃい！ どれに しますか。", "irasshai! dore ni shimasu ka.", "Welcome! Which one?"),
      FISH.map((f) => reply(L(`${f.ja}を ください`, `${f.romaji} o kudasai`, `${f.en}, please`), () => settle(game, "さかなやさん", seller, f.price, () => {
        bought = f;
        tell(game, "さかなやさん", L("あちらで りょうりして もらえますよ。", "achira de ryouri shite moraemasu yo.", "They will cook it for you over there."), seller);
      }), { end: yen(f.price), icon: f.icon })));
  };
  const kitchen = () => {
    if (plate) return tell(game, "りょうりにん", L("テーブルで どうぞ。", "teeburu de douzo.", "Please eat at the table."), cook);
    if (!bought) return tell(game, "りょうりにん", L("さきに さかなを かって ください。", "saki ni sakana o katte kudasai.", "Buy your seafood first, then bring it here."), cook);
    const b = bought;
    ask(game, "りょうりにん", L("りょうりは どう しますか。", "ryouri wa dou shimasu ka.", "How would you like it cooked?"), COOKING.map((c) => reply(L(c.ja, c.romaji, c.en), () => settle(game, "りょうりにん", cook, COOK_FEE, () => {
      bought = null;
      plate = { ...b, ja: `${b.ja}の ${c.ja}`, romaji: `${b.romaji} no ${c.romaji}`, en: `${b.en}, ${c.en}` };
      tell(game, "りょうりにん", L("できました！ テーブルへ どうぞ。", "dekimashita! teeburu e douzo.", "It's ready! Please go to the table."), cook);
    }), { end: yen(COOK_FEE) })));
  };
  const table = () => {
    if (!plate) return tell(game, "タマ", L("ここで たべます。まだ なにも ありません。", "koko de tabemasu. mada nani mo arimasen.", "This is where you eat. There is nothing yet."));
    eat(game, plate, L("しんせんです。", "shinsen desu.", "It is very fresh."), () => { plate = null; });
  };
  /** A small job, so that nobody runs out of money on the islands. */
  const work = (round = 0) => {
    const wants = FISH[(round * 2 + 1) % 3];
    ask(game, "てつだい", L(`おきゃくさんに ${wants.ja}を わたして ください。`, `okyakusan ni ${wants.romaji} o watashite kudasai.`, `Hand the customer ${wants.en}. (${round + 1}/3)`),
      [2, 0, 1].map((i) => reply(L(FISH[i].ja, FISH[i].romaji, ""), () => {
        if (FISH[i] !== wants) { game.chime("bad"); return tell(game, "さかなやさん", L("ちがいますよ。もう いちど！", "chigaimasu yo. mou ichido!", "Not that one. Try again!"), seller); }
        game.chime("good");
        if (round < 2) return work(round + 1);
        game.earn(500);
        tell(game, "さかなやさん", L("たすかりました！ ごひゃくえん どうぞ。", "tasukarimashita! gohyaku en douzo.", "You were a big help! Here is ¥500."), seller);
      }, { icon: FISH[i].icon })));
  };
  const ice = fine(96, 34, (g, r) => {
    box(r, 0, 8, 96, 26, "#5A8FD8"); box(r, 2, 4, 92, 14, "#EAF8FF");
    for (let i = 0; i < 40; i++) r(5 + ((i * 29) % 86), 6 + ((i * 7) % 10), 3, 2, i % 2 ? WHITE : SEA_PALE);
    FISH.forEach((f, i) => { g.drawImage(f.icon, 7 + i * 31, 6); g.drawImage(f.icon, 9 + i * 31, 12, f.icon.width * 0.7, f.icon.height * 0.7); });
    for (let x = 6; x < 90; x += 12) r(x, 24, 6, 2, WHITE);
  });
  const stove = moving(84, 34, (g, r, t) => {
    box(r, 0, 10, 84, 24, STONE); r(3, 14, 78, 2, INK);
    for (const x of [18, 46]) { box(r, x - 10, 6, 22, 7, "#4B4450"); r(x - 6, 13, 14, 2, Math.sin(t * 9 + x) > 0 ? GOLD : CORAL); for (let i = 0; i < 3; i++) { const y = (t * 9 + i * 5 + x) % 8; r(x - 5 + i * 6 + Math.sin(t * 3 + i) * 2, 6 - y, 2, 2, "rgba(255,255,255,.8)"); } }
    box(r, 66, 2, 12, 9, TILE);
  });
  return room("しおさい いちば", "Shiosai Market", 320, 214, CREAM, ["#D8E6F4", "#C8DAEE"], {
    people: [seller, cook, actor("granny", 280, 186)],
    things: [
      onWall(eaves(312), 160, 12), onWall(label("さかな", 9), 72, 34), onWall(label("ちょうりば", 9), 250, 34), onWall(window_(60), 160, 46),
      stand(ice, 72, 124, 20), stand(stove.img, 250, 124, 16),
      ...[96, 224].map((x) => stand(make(40, 26, (_, r) => { box(r, 0, 0, 40, 10, WOOD); r(4, 9, 3, 17, DARK_WOOD); r(33, 9, 3, 17, DARK_WOOD); }), x, 180, 14)),
      stand(make(26, 30, (g, r) => { for (const [x, y] of [[0, 14], [12, 8]]) { box(r, x, y, 14, 16, "#5A8FD8"); r(x + 1, y + 4, 12, 1, WHITE); } oval(g, 19, 8, 6, 2, INK); }), 22, 190, 14),
    ],
    spots: [
      spot(72, 138, "Buy", "さかなや", shop),
      spot(250, 138, "Talk", "ちょうりば", kitchen),
      spot(96, 196, "Sit", "テーブル", table),
      spot(150, 110, "Work", "てつだい", () => work()),
    ],
    update(dt) { stove.step(dt); },
  });
};

/* ── ぶたそばや ── */
const bowl = (top: string[], name: string, romaji: string, en: string, price: number): Ware => ware(name, romaji, en, price, 22, 15, (g, r) => {
  oval(g, 11, 8, 11, 6.5, INK); oval(g, 11, 8, 10, 5.5, TILE); oval(g, 11, 6, 9, 3.5, "#F5D8A0"); r(3, 11, 16, 1, WHITE);
  top.forEach((c, i) => { r(4 + i * 5, 4, 4, 3, INK); r(5 + i * 5, 4, 2, 2, c); });
});
const BOWLS = [bowl(["#C87848"], "ぶたそば", "buta soba", "pork noodle soup", 600), bowl(["#C87848", "#C87848", "#C87848"], "おおもり ぶたそば", "oomori buta soba", "a large pork noodle soup", 800), bowl(["#C87848", GOLD], "たまご ぶたそば", "tamago buta soba", "pork noodle soup with egg", 700)];

const noodle: RoomMaker = (game) => {
  const master = actor("host-sushi", 180, 90);
  /** 0 buy a ticket, 1 hand it over, 2 wait at the seat, 3 eating done. */
  let step = 0, dish = BOWLS[0], hot = false;
  const machine = () => {
    if (step === 1) return tell(game, "タマ", L("しょっけんを みせの ひとに わたしましょう。", "shokken o mise no hito ni watashimashou.", "I have my meal ticket. Give it to the cook."));
    if (step === 2) return tell(game, "タマ", L("せきで たべましょう。", "seki de tabemashou.", "Let's eat at the seat."));
    ask(game, "けんばいき", L("しょっけんを かって ください。", "shokken o katte kudasai.", "Buy a meal ticket."), BOWLS.map((b) => reply(L(b.ja, b.romaji, b.en), () => settle(game, "けんばいき", master, b.price, () => {
      dish = b; step = 1; game.chime("pickup");
      tell(game, "タマ", L("しょっけんが でました。", "shokken ga demashita.", "Out comes the ticket."));
    }), { end: yen(b.price), icon: b.icon })));
  };
  const cook = () => {
    if (step === 0) return tell(game, "たいしょう", L("いらっしゃい！ さきに しょっけんを おねがいします。", "irasshai! saki ni shokken o onegai shimasu.", "Welcome! Please buy a ticket first."), master);
    if (step === 2) return tell(game, "たいしょう", L("あついうちに どうぞ。", "atsui uchi ni douzo.", "Eat it while it is hot."), master);
    ask(game, "たいしょう", L("めんは かためと ふつう、どちらに しますか。", "men wa katame to futsuu, dochira ni shimasu ka.", "Firm noodles or ordinary?"),
      [L("かため", "katame", "firm"), L("ふつう", "futsuu", "ordinary")].map((a) => reply(a, () => {
        step = 2; game.chime("good");
        tell(game, "たいしょう", L(`はい、${a.ja}ですね。せきで まって ください。`, `hai, ${a.romaji} desu ne. seki de matte kudasai.`, `${a.en[0].toUpperCase() + a.en.slice(1)}, got it. Please wait at your seat.`), master);
      })));
  };
  const seat = () => {
    if (step !== 2) return tell(game, "タマ", L("カウンターの せきです。", "kauntaa no seki desu.", "A seat at the counter."));
    const go = () => eat(game, dish, hot ? L("からくて おいしいです。", "karakute oishii desu.", "Spicy and good.") : L("スープが あついです。", "suupu ga atsui desu.", "The soup is hot."), () => { step = 0; hot = false; });
    ask(game, dish.ja, L("とうがらしを いれますか。", "tougarashi o iremasu ka.", "Add chilli?"), [reply(L("はい", "hai", "yes"), () => { hot = true; go(); }), reply(L("いいえ", "iie", "no"), go)]);
  };
  const vend = make(30, 46, (_, r) => {
    box(r, 0, 0, 30, 46, "#D8D4E4"); r(3, 3, 24, 5, TILE);
    for (let y = 11; y < 30; y += 6) for (let x = 3; x < 25; x += 8) { box(r, x, y, 7, 5, [GOLD, CORAL, LIGHT_BLUE][(x + y) % 3]); }
    r(6, 33, 10, 2, INK); box(r, 4, 38, 22, 5, INK);
  });
  const pot = moving(40, 34, (g, r, t) => {
    box(r, 4, 12, 30, 22, STONE); oval(g, 19, 13, 15, 4, INK); oval(g, 19, 13, 13, 3, "#F5D8A0");
    for (let i = 0; i < 4; i++) r(10 + i * 6 + Math.sin(t * 2 + i) * 2, 8 - ((t * 7 + i * 3) % 8), 2, 2, "rgba(255,255,255,.85)");
  });
  return room("ぶたそば しまや", "Shimaya pork noodles", 272, 196, "#FFE9CC", ["#C89A68", "#BC8D5C"], {
    people: [master],
    things: [
      onWall(eaves(264), 136, 12), onWall(label("ぶたそば　600えん", 8), 100, 34), onWall(jars(60), 232, 46),
      stand(pot.img, 232, 96, 12), stand(vend, 30, 116, 12), stand(counter(150, CREAM, TILE), 164, 122, 14),
      onTop(BOWLS[0].icon, 214, 104, 122),
      ...[110, 160, 210].map((x) => stand(make(14, 14, (_, r) => { box(r, 0, 0, 14, 6, RED); box(r, 5, 5, 4, 9, DARK_WOOD); }), x, 148, 8)),
    ],
    spots: [
      spot(30, 130, "Use", "けんばいき", machine),
      spot(180, 130, "Talk", "たいしょう", cook, { reach: 10 }),
      spot(110, 162, "Sit", "せき", seat),
    ],
    update(dt) { pot.step(dt); },
  });
};

/* ── まるあげや ── */
const ball = (colour: string, spot_: string, name: string, romaji: string, en: string): Ware => ware(name, romaji, en, 100, 14, 13, (g, r) => {
  oval(g, 7, 7, 7, 6, INK); oval(g, 7, 7, 6, 5, colour); r(4, 3, 3, 1, spot_); r(8, 8, 2, 1, spot_); r(5, 9, 1, 1, spot_);
});
const BALLS = [ball("#D88A30", GOLD, "まるあげ", "maruage", "a fried dough ball"), ball(DARK_GOLD, "#5A2F20", "くろざとう まるあげ", "kurozatou maruage", "a brown sugar dough ball"), ball("#9B6BC8", WHITE, "べにいも まるあげ", "beniimo maruage", "a purple sweet potato dough ball")];
const COUNTS = [["ひとつ", "hitotsu"], ["ふたつ", "futatsu"], ["みっつ", "mittsu"]];

const dough: RoomMaker = (game) => {
  const aunt = actor("granny", 132, 92);
  let want = BALLS[0], n = 0, frying = 0, ready = false;
  const order = () => {
    if (frying > 0) return tell(game, "おばちゃん", L("いま あげて います。まって ね。", "ima agete imasu. matte ne.", "They are frying now. Just wait."), aunt);
    if (ready) return tell(game, "おばちゃん", L("あげたてを どうぞ。そこに ありますよ。", "agetate o douzo. soko ni arimasu yo.", "Freshly fried. They are on the tray there."), aunt);
    ask(game, "おばちゃん", L("どの あじに しますか。ひとつ ひゃくえんです。", "dono aji ni shimasu ka. hitotsu hyaku en desu.", "Which flavour? ¥100 each."), BALLS.map((b) => reply(L(b.ja, b.romaji, b.en), () =>
      ask(game, "おばちゃん", L("いくつですか。", "ikutsu desu ka.", "How many?"), COUNTS.map(([ja, ro], i) => reply(L(ja, ro, `${i + 1}`), () => settle(game, "おばちゃん", aunt, b.price * (i + 1), () => {
        want = b; n = i + 1; frying = 4; game.toast("じゅうじゅう… Frying.");
      }), { end: yen(b.price * (i + 1)) }))), { end: yen(b.price), icon: b.icon })));
  };
  const tray = () => {
    if (!ready) return tell(game, "タマ", frying > 0 ? L("あぶらが じゅうじゅう いって います。", "abura ga juujuu itte imasu.", "The oil is sizzling.") : L("いい においです。", "ii nioi desu.", "It smells good."));
    ask(game, "まるあげ", L("ここで たべますか。おもちかえりですか。", "koko de tabemasu ka. omochikaeri desu ka.", "Eating here, or taking them away?"), [
      reply(L("ここで たべます", "koko de tabemasu", "eat here"), () => { ready = false; if (n > 1) gift(game, want, n - 1); eat(game, want, L("そとは かりかり、なかは ふわふわです。", "soto wa karikari, naka wa fuwafuwa desu.", "Crisp outside, soft inside."), () => {}); }, { icon: want.icon }),
      reply(L("もちかえりで", "mochikaeri de", "to take away"), () => { ready = false; gift(game, want, n); game.chime("pickup"); tell(game, "おばちゃん", L("ありがとうね。", "arigatou ne.", "Thank you, dear."), aunt); }),
    ]);
  };
  const oil = moving(60, 36, (g, r, t) => {
    box(r, 0, 12, 60, 24, STONE); oval(g, 30, 13, 27, 8, INK); oval(g, 30, 13, 25, 6.5, GOLD);
    for (let i = 0; i < n && (frying > 0 || ready); i++) { const x = 18 + i * 12; oval(g, x, 12 + Math.sin(t * 5 + i), 5, 4, INK); oval(g, x, 12 + Math.sin(t * 5 + i), 4, 3, frying > 2 ? "#F5C878" : "#D88A30"); }
    if (frying > 0) for (let i = 0; i < 14; i++) r(8 + ((i * 17 + t * 30) % 44), 9 + ((i * 5 + t * 14) % 8), 1, 1, WHITE);
  });
  return room("まるあげや", "Fried dough balls", 240, 186, "#FFF0D8", ["#E4C28E", "#D8B480"], {
    people: [aunt],
    things: [
      onWall(eaves(232), 120, 12), onWall(label("まるあげ　ひとつ 100えん", 8), 120, 34), onWall(jars(46), 34, 48),
      stand(oil.img, 196, 108, 16), stand(counter(92, CREAM, WOOD), 120, 118, 14),
      onTop(BALLS[0].icon, 88, 99, 118), onTop(BALLS[1].icon, 104, 99, 118), onTop(BALLS[2].icon, 152, 99, 118),
      stand(make(30, 20, (_, r) => { box(r, 0, 4, 30, 16, WOOD); box(r, 3, 0, 24, 6, CREAM); }), 30, 150, 12),
    ],
    spots: [spot(120, 132, "Buy", "ちゅうもん", order), spot(196, 122, "Take", "まるあげ", tray)],
    update(dt) {
      oil.step(dt);
      if (frying > 0 && (frying -= dt) <= 0) { ready = true; game.chime("bell"); game.toast("あがりました！ They're ready."); }
    },
  });
};

/* ── あおい アイス ── */
const TASTES = [
  { ja: "うみの ソーダ", romaji: "umi no sooda", en: "sea soda", colour: SEA },
  { ja: "しおミルク", romaji: "shio miruku", en: "salt milk", colour: "#E4F6FF" },
  { ja: "べにいも", romaji: "beniimo", en: "purple sweet potato", colour: "#9B6BC8" },
  { ja: "マンゴー", romaji: "mangoo", en: "mango", colour: "#FFB938" },
];
const scoops = (colours: string[], cone: boolean) => make(16, 24, (g, r) => {
  if (cone) for (let y = 0; y < 9; y++) { r(3 + y / 2, 15 + y, 10 - y, 1, INK); r(4 + y / 2, 15 + y, 8 - y, 1, "#D9A060"); }
  else box(r, 2, 14, 12, 9, TILE);
  colours.forEach((c, i) => { oval(g, 8, 12 - i * 6, 6, 4.8, INK); oval(g, 8, 12 - i * 6, 5, 3.8, c); r(5, 10 - i * 6, 2, 1, WHITE); });
});

const iceCream: RoomMaker = (game) => {
  const girl = actor("yui", 128, 90);
  let got: Ware | null = null;
  const order = () => {
    if (got) return tell(game, "てんいん", L("とける まえに どうぞ！", "tokeru mae ni douzo!", "Eat it before it melts!"), girl);
    ask(game, "てんいん", L("コーンと カップ、どちらに なさいますか。", "koon to kappu, dochira ni nasaimasu ka.", "Cone or cup?"), [true, false].map((cone) => reply(cone ? L("コーン", "koon", "a cone") : L("カップ", "kappu", "a cup"), () =>
      ask(game, "てんいん", L("シングルと ダブル、どちらに なさいますか。", "shinguru to daburu, dochira ni nasaimasu ka.", "One scoop or two?"), [1, 2].map((n) => reply(n === 1 ? L("シングル", "shinguru", "one scoop") : L("ダブル", "daburu", "two scoops"), () => {
        const price = n === 1 ? 300 : 450, picked: (typeof TASTES)[number][] = [];
        const pick = () => ask(game, "てんいん", L(picked.length ? "もう ひとつは？" : "あじは どれに しますか。", picked.length ? "mou hitotsu wa?" : "aji wa dore ni shimasu ka.", picked.length ? "And the other one?" : "Which flavour?"), TASTES.map((t) => reply(L(t.ja, t.romaji, t.en), () => {
          picked.push(t);
          if (picked.length < n) return pick();
          settle(game, "てんいん", girl, price, () => {
            const ja = picked.map((p) => p.ja).join("と ") + "の アイス", romaji = picked.map((p) => p.romaji).join(" to ") + " no aisu";
            got = { id: ja, ja, romaji, en: `${picked.map((p) => p.en).join(" and ")} ice cream`, price, icon: scoops(picked.map((p) => p.colour), cone) };
            tell(game, "てんいん", L("おまたせしました。そとの せきで どうぞ。", "omatase shimashita. soto no seki de douzo.", "Here you are. Please sit and enjoy it."), girl);
          });
        }, { icon: scoops([t.colour], cone) })));
        pick();
      }, { end: yen(n === 1 ? 300 : 450) }))))));
  };
  const seat = () => {
    if (!got) return tell(game, "タマ", L("まどから うみが みえます。", "mado kara umi ga miemasu.", "You can see the sea from the window."));
    eat(game, got, L("つめたくて おいしいです。", "tsumetakute oishii desu.", "Cold and delicious."), () => { got = null; });
  };
  const freezer = fine(100, 32, (g, r) => {
    box(r, 0, 6, 100, 26, "#EAF4FF"); box(r, 2, 2, 96, 14, "#CDEBFA");
    TASTES.forEach((t, i) => { box(r, 6 + i * 23, 5, 20, 9, STONE); oval(g, 16 + i * 23, 8, 8, 4, t.colour); r(12 + i * 23, 7, 3, 1, WHITE); });
    r(4, 20, 92, 4, SEA); for (let x = 8; x < 92; x += 10) r(x, 27, 5, 1, SEA_PALE);
  });
  const sea = moving(72, 34, (_, r, t) => {
    box(r, 0, 0, 72, 34, DARK_WOOD); r(2, 2, 68, 14, "#DCF2FF"); r(2, 16, 68, 16, SEA);
    for (let i = 0; i < 7; i++) r(4 + ((i * 19 + t * 5) % 58), 19 + ((i * 7) % 11), 6, 1, SEA_PALE);
    r(40, 12, 12, 4, TILE); r(43, 9, 6, 3, WHITE);
  });
  return room("あおい アイス", "Blue ice cream", 248, 188, "#CDEBFA", ["#F4FAFF", "#E0F0FC"], {
    people: [girl],
    things: [
      onWall(eaves(240), 124, 12), onWall(label("アイス　300えん", 8), 62, 34), onWall(sea.img, 198, 50),
      stand(freezer, 92, 118, 18), stand(register(), 160, 116, 12),
      stand(make(34, 26, (g, r) => { oval(g, 17, 7, 16, 6, INK); oval(g, 17, 6, 15, 5, WHITE); r(15, 11, 4, 14, DARK_WOOD); r(9, 24, 16, 2, INK); }), 202, 154, 10),
      stand(make(20, 30, (g, r) => { r(8, 14, 4, 16, DARK_WOOD); oval(g, 10, 10, 9, 9, INK); oval(g, 10, 10, 8, 8, SEA); oval(g, 10, 10, 4, 4, WHITE); }), 30, 160, 8),
    ],
    spots: [spot(92, 132, "Buy", "ちゅうもん", order), spot(202, 170, "Sit", "せき", seat)],
    update(dt) { sea.step(dt); },
  });
};

/* ── おみやげや ── */
const GIFTS: Ware[] = [
  ware("かいがらの キーホルダー", "kaigara no kiihorudaa", "a shell key ring", 500, 12, 16, (g, r) => { oval(g, 6, 4, 4, 4, INK); oval(g, 6, 4, 2.5, 2.5, CREAM); oval(g, 6, 11, 5.5, 5, INK); oval(g, 6, 11, 4.5, 4, PINK); r(6, 8, 1, 6, DEEP_PINK); }),
  ware("しまの しお", "shima no shio", "island salt", 400, 12, 15, (_, r) => { box(r, 1, 3, 10, 12, WHITE); box(r, 3, 0, 6, 4, SEA); r(3, 7, 6, 4, SEA_PALE); }),
  ware("くじらの ぬいぐるみ", "kujira no nuigurumi", "a soft whale", 1200, 20, 14, (g, r) => { oval(g, 9, 8, 9, 6, INK); oval(g, 9, 8, 8, 5, BLUE); oval(g, 9, 11, 6, 2.5, WHITE); r(16, 2, 3, 7, INK); r(17, 3, 2, 4, BLUE); r(4, 6, 2, 2, INK); r(9, 4, 1, 1, WHITE); r(12, 6, 1, 1, WHITE); }),
  ware("あかい やねの おきもの", "akai yane no okimono", "a little red-roof ornament", 800, 16, 15, (_, r) => { box(r, 2, 6, 12, 9, CREAM); for (let y = 0; y < 6; y++) r(7 - y, 1 + y, 2 + y * 2, 1, TILE); r(6, 10, 4, 5, DARK_WOOD); }),
  ware("えはがき", "ehagaki", "a picture postcard", 150, 18, 13, (g, r) => { box(r, 0, 0, 18, 13, WHITE); r(2, 2, 14, 5, "#DCF2FF"); r(2, 7, 14, 4, SEA); oval(g, 12, 4, 2, 2, GOLD); }),
];
const gifts: RoomMaker = (game) => {
  const clerk = actor("clerk", 236, 110);
  const cart = basket("かご", "basket");
  for (const g of GIFTS) game.item(g.id, { ja: g.ja, romaji: g.romaji, en: g.en, icon: g.icon });
  const till = () => checkout(game, { who: "てんいん", face: clerk, basket: cart, questions: [
    { line: L("プレゼントようですか。", "purezento you desu ka", "Is it for a present?"), answers: [{ ...L("はい、おねがいします。", "hai, onegai shimasu", "Yes, please wrap it."), add: ["ラッピング", 100] }, L("いいえ、じぶんようです。", "iie, jibun you desu", "No, it's for me.")] },
    BAG_QUESTION,
  ] });
  const post = () => {
    if (!game.save.bag["えはがき"]) return tell(game, "タマ", L("ポストです。えはがきを かって かきましょう。", "posuto desu. ehagaki o katte kakimashou.", "A postbox. Buy a postcard and write on it."));
    ask(game, "えはがき", L("なんと かきますか。", "nan to kakimasu ka.", "What will you write?"), [L("うみは きれいです。", "umi wa kirei desu.", "The sea is beautiful."), L("げんきですか。", "genki desu ka.", "How are you?"), L("また あいましょう。", "mata aimashou.", "Let's meet again.")].map((l) => reply(l, () => {
      if (!game.take("えはがき")) return;
      game.chime("good"); tell(game, "タマ", L(`「${l.ja}」ポストに いれました。`, `"${l.romaji}" posuto ni iremashita.`, `I wrote "${l.en}" and posted it.`));
    })));
  };
  const shelf = (x: number, y: number, name: string, wares: Ware[]) => spot(x, y, "Take", name, () => shelfMenu(game, name, wares, cart));
  return room("おみやげや なみのね", "Namine souvenirs", 296, 204, "#FFE6D6", ["#D9B38A", "#CDA67C"], {
    people: [clerk],
    things: [
      onWall(eaves(288), 148, 12), onWall(label("おみやげ", 10), 148, 36),
      stand(gondola(84, GIFTS.slice(0, 2)), 52, 96), stand(gondola(60, [GIFTS[2]]), 148, 96), stand(gondola(84, GIFTS.slice(3)), 56, 158),
      stand(counter(64, CREAM, TILE), 236, 142, 14), stand(register(), 250, 126, 1),
      stand(make(22, 34, (_, r) => { box(r, 2, 4, 18, 26, RED); r(2, 4, 18, 4, "#F06A7B"); box(r, 5, 11, 12, 4, INK); r(8, 19, 6, 6, WHITE); r(6, 30, 3, 4, INK); r(13, 30, 3, 4, INK); }), 270, 188, 12),
    ],
    spots: [
      shelf(52, 108, "たな", GIFTS.slice(0, 2)), shelf(148, 108, "ぬいぐるみ", [GIFTS[2]]), shelf(56, 170, "こもの", GIFTS.slice(3)),
      spot(236, 156, "Pay", "レジ", till), spot(238, 184, "Use", "ポスト", post),
    ],
    leave: unpaid(game, cart, "てんいん", clerk),
  });
};

export const topRooms: Record<string, RoomMaker> = { "isle2-market": market, "isle2-noodle": noodle, "isle2-dough": dough, "isle2-ice": iceCream, "isle2-gifts": gifts };
