/** Rooms of Whale Cape: the aquarium, its great tank, the glass-bottomed boat, the shell workshop and the lighthouse. */
import { BLUE, COCOA, CORAL, CREAM, DARK_WOOD, DEEP_PINK, GOLD, INK, LIGHT_BLUE, LILAC, PINK, RED, STONE, WHITE, WISTERIA, WOOD, actor, label, make, type RoomMaker } from "../rooms/api";
import { box, counter, register, spot, stand, onWall, window_ } from "../rooms/shops-kit";
import { oval } from "../rooms/places-kit";
import { L, SEA, SEA_DEEP, SEA_PALE, TILE, TILE_LIGHT, ask, flag, moving, remember, reply, room, settle, swim, tell, ware, yen, gift } from "./isle2-kit";
import { drawGen, drawMio } from "./isle2-art";

const today = () => new Date().toLocaleDateString("sv");

/* ── すいぞくかん の いりぐち ── */
const lobby: RoomMaker = (game) => {
  const clerk = actor("clerk", 70, 92);
  const has = () => flag(game, "ticket", "") === today();
  const buy = () => {
    if (has()) return tell(game, "うけつけ", L("チケットは おもちですね。いりぐちへ どうぞ。", "chiketto wa omochi desu ne. iriguchi e douzo.", "You already have a ticket. Please go to the entrance."), clerk);
    ask(game, "うけつけ", L("いらっしゃいませ。おとなですか、こどもですか。", "irasshaimase. otona desu ka, kodomo desu ka.", "Welcome. Adult or child?"), [
      { l: L("おとな ひとり", "otona hitori", "one adult"), p: 1000 }, { l: L("こども ひとり", "kodomo hitori", "one child"), p: 500 },
    ].map(({ l, p }) => reply(l, () => settle(game, "うけつけ", clerk, p, () => {
      remember(game, "ticket", today()); game.chime("good");
      tell(game, "うけつけ", L("チケットです。きょうは なんかいでも はいれます。", "chiketto desu. kyou wa nankai demo hairemasu.", "Your ticket. You can go in as often as you like today."), clerk);
    }), { end: yen(p) })));
  };
  const go = () => {
    if (!has()) { game.chime("bad"); return tell(game, "かかりの ひと", L("チケットを おもちで ない かたは、うけつけへ どうぞ。", "chiketto o omochi de nai kata wa, uketsuke e douzo.", "If you don't have a ticket, please go to the counter."), clerk); }
    game.chime("door"); game.enter("isle2-tank");
  };
  const map = () => tell(game, "あんないず", L("おおきい すいそうは おくです。じんべえざめが います。", "ookii suisou wa oku desu. jinbeezame ga imasu.", "The big tank is inside. There is a whale shark."));
  const gate = make(56, 40, (_, r) => {
    box(r, 0, 0, 56, 40, SEA_DEEP); box(r, 6, 8, 44, 32, "#1B3E78"); r(27, 9, 2, 30, SEA);
    for (const [x, y] of [[13, 16], [38, 22], [19, 30], [42, 13]]) { r(x, y, 6, 3, SEA_PALE); r(x - 2, y, 2, 3, SEA_PALE); }
  });
  return room("くじらみさき すいぞくかん", "Whale Cape Aquarium", 280, 196, "#4F9BD9", ["#D8ECF8", "#C6E0F4"], {
    people: [clerk, actor("tourist", 236, 156)],
    things: [
      onWall(label("チケット　おとな 1000えん　こども 500えん", 7), 82, 26), onWall(label("いりぐち →", 9), 210, 14), onWall(gate, 210, 56),
      stand(counter(84, CREAM, "#2378C4"), 70, 120, 14), stand(register(), 46, 104, 1),
      stand(make(36, 34, (g, r) => { box(r, 0, 0, 36, 26, CREAM); r(3, 3, 30, 10, SEA_PALE); oval(g, 18, 9, 9, 3.5, SEA_DEEP); r(5, 17, 26, 2, TILE); r(5, 21, 18, 2, STONE); r(6, 26, 3, 8, INK); r(27, 26, 3, 8, INK); }), 148, 152, 10),
      stand(make(20, 30, (g, r) => { box(r, 4, 20, 12, 10, TILE); for (const [x, y] of [[7, 10], [13, 8], [10, 16]]) { oval(g, x, y, 6, 6, INK); oval(g, x, y, 5, 5, CORAL); } }), 260, 186, 8),
    ],
    spots: [
      spot(70, 134, "Buy", "うけつけ", buy),
      spot(210, 70, "Go", "いりぐち", go),
      spot(148, 166, "Read", "あんないず", map),
    ],
  });
};

/* ── おおきい すいそう ── */
/** A whale shark: broad flat head, white spots and stripes. */
function whaleShark(g: CanvasRenderingContext2D, x: number, y: number, way: 1 | -1, k = 1, tail = 0) {
  g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(way * k, k);
  const shape = (c: string, pts: number[][]) => { g.fillStyle = c; g.beginPath(); pts.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py))); g.closePath(); g.fill(); };
  const BODY = "#2F4E8C";
  shape(BODY, [[-34, -2], [-52, -18 + tail], [-44, 0], [-50, 12 + tail], [-34, 3]]);
  shape(BODY, [[-2, -12], [-12, -26], [8, -12]]);
  shape(BODY, [[-36, 0], [-12, -13], [20, -13], [40, -7], [43, 0], [40, 8], [18, 12], [-12, 10]]);
  shape("#DCEBFF", [[-20, 8], [4, 5], [40, 4], [38, 9], [18, 12], [-10, 10]]);
  shape("#23396C", [[10, 6], [-2, 24], [20, 9]]);
  g.fillStyle = WHITE;
  for (let i = 0; i < 40; i++) g.fillRect(-30 + ((i * 17) % 62), -10 + ((i * 7) % 14), 2, 1.5);
  for (let i = -24; i < 20; i += 9) g.fillRect(i, -11, 1, 13);
  g.fillStyle = INK; g.fillRect(34, -3, 3, 3); g.fillRect(40, 2, 4, 1);
  g.restore();
}
const tank: RoomMaker = (game) => {
  const keeper = { img: drawMio(), x: 246, y: 130 };
  let feeding = 0;
  const glass = moving(284, 82, (g, r, t) => {
    box(r, 0, 0, 284, 82, "#1B3E78");
    const bands = ["#46B4E8", "#369CDC", "#2B84CC", "#2370B8", "#1D5FA4"];
    bands.forEach((c, i) => r(3, 3 + i * 15, 278, i === 4 ? 16 : 15, c));
    for (let i = 0; i < 7; i++) { g.fillStyle = "rgba(255,255,255,.13)"; g.beginPath(); const x = 14 + i * 42 + Math.sin(t * 0.6 + i) * 8; g.moveTo(x, 3); g.lineTo(x + 8, 3); g.lineTo(x - 12, 76); g.lineTo(x - 30, 76); g.fill(); }
    r(3, 70, 278, 9, "#E8D3A8");
    for (let i = 0; i < 12; i++) { const x = 8 + i * 23; oval(g, x, 72, 5 + (i % 3) * 2, 4, i % 2 ? CORAL : WISTERIA); r(x - 1, 62 + (i % 4) * 2, 2, 10, i % 3 ? DEEP_PINK : GOLD); }
    // The great fish goes across and back. At feeding time it rises to the top.
    const p = (t * 0.05) % 2, way = p < 1 ? 1 : -1, x = 62 + (p < 1 ? p : 2 - p) * 160;
    g.save(); g.beginPath(); g.rect(3, 3, 278, 76); g.clip();
    whaleShark(g, x, feeding > 0 ? 24 : 38 + Math.sin(t * 0.7) * 3, way, 1.15, Math.sin(t * 2.4) * 4);
    for (let i = 0; i < 14; i++) { const w = i % 2 ? 1 : -1, fx = 8 + (((t * (9 + (i % 4) * 4) * w + i * 61) % 268) + 268) % 268; swim(g, fx, 10 + ((i * 17) % 56), ["#FFD98A", "#C6D8F8", CORAL, "#FFF3DC"][i % 4], w, i % 4 === 2 ? WHITE : ""); }
    if (feeding > 0) for (let i = 0; i < 24; i++) r(x + way * 40 - 12 + ((i * 7) % 26), 5 + ((i * 11 + t * 18) % 24), 2, 2, PINK);
    g.restore();
    for (const sx of [72, 142, 212]) r(sx, 3, 2, 76, "#1B3E78");
  });
  const jelly = moving(40, 50, (g, r, t) => {
    box(r, 0, 0, 40, 50, "#3A2C78"); r(3, 3, 34, 44, "#2A2060");
    for (const [x, y, c] of [[13, 16, PINK], [27, 28, LIGHT_BLUE], [15, 36, LILAC]] as const) { const yy = y + Math.sin(t * 1.4 + x) * 4; oval(g, x, yy, 6, 4, c); for (let i = -4; i <= 4; i += 4) r(x + i, yy + 2, 1, 7, c); }
  });
  const clown = moving(52, 40, (g, r, t) => {
    box(r, 0, 0, 52, 40, DARK_WOOD); r(3, 3, 46, 34, "#46B4E8"); r(3, 31, 46, 6, "#E8D3A8");
    for (let x = 8; x < 46; x += 5) r(x + Math.sin(t * 2 + x), 22 + (x % 3) * 2, 3, 10, DEEP_PINK);
    swim(g, 26 + Math.sin(t) * 12, 14, "#FF8A3C", Math.cos(t) > 0 ? 1 : -1, WHITE); swim(g, 26 - Math.sin(t * 0.8) * 10, 23, "#FF8A3C", Math.cos(t * 0.8) > 0 ? -1 : 1, WHITE);
  });
  const watch = () => ask(game, "すいそう", L("なにを みますか。", "nani o mimasu ka.", "What will you look at?"), [
    { l: L("じんべえざめ", "jinbeezame", "the whale shark"), t: L("とても おおきいです！", "totemo ookii desu!", "It is so big!") },
    { l: L("ちいさい さかな", "chiisai sakana", "the little fish"), t: L("たくさん およいで います。", "takusan oyoide imasu.", "Lots of them are swimming.") },
    { l: L("しろい てん", "shiroi ten", "the white dots"), t: L("せなかに しろい てんが あります。", "senaka ni shiroi ten ga arimasu.", "It has white spots on its back.") },
  ].map(({ l, t }) => reply(l, () => tell(game, "タマ", t))));
  const feed = () => {
    if (feeding > 0) return tell(game, "しいくいん", L("いま ごはんの じかんです。うえを みて ください。", "ima gohan no jikan desu. ue o mite kudasai.", "It is feeding time now. Look up."), keeper);
    ask(game, "しいくいん", L("じんべえざめの ごはんは なんだと おもいますか。", "jinbeezame no gohan wa nan da to omoimasu ka.", "What do you think a whale shark eats?"), [
      L("おおきい さかな", "ookii sakana", "big fish"), L("ちいさい えび", "chiisai ebi", "tiny shrimp"), L("パン", "pan", "bread"),
    ].map((l, i) => reply(l, () => {
      if (i !== 1) { game.chime("bad"); return tell(game, "しいくいん", L("ざんねん。もう いちど！", "zannen. mou ichido!", "Not quite. Try again!"), keeper); }
      feeding = 8; game.chime("good");
      tell(game, "しいくいん", L("せいかいです！ ちいさい いきものを たべます。みて ください。", "seikai desu! chiisai ikimono o tabemasu. mite kudasai.", "Correct! It eats tiny creatures. Watch."), keeper);
    })));
  };
  const stamp = () => {
    if (flag(game, "stamp", false)) return tell(game, "タマ", L("スタンプは もう おしました。", "sutanpu wa mou oshimashita.", "I have already stamped mine."));
    ask(game, "スタンプ", L("きねんの スタンプを おしますか。", "kinen no sutanpu o oshimasu ka.", "Stamp a keepsake card?"), [reply(L("おします", "oshimasu", "stamp it"), () => {
      remember(game, "stamp", true); gift(game, ware("くじらの スタンプ", "kujira no sutanpu", "a whale stamp card", 0, 16, 14, (g, r) => { box(r, 0, 0, 16, 14, CREAM); oval(g, 8, 7, 5, 3, SEA_DEEP); r(12, 4, 2, 4, SEA_DEEP); })); game.chime("good");
      tell(game, "タマ", L("ぽん！ きれいに おせました。", "pon! kirei ni osemashita.", "Stamp! It came out well."));
    })]);
  };
  const look = (name: string, ja: string, romaji: string, en: string) => () => tell(game, name, L(ja, romaji, en));
  return room("おおきい すいそう", "The great tank", 300, 210, "#1B3E78", ["#2F4E8C", "#2A4680"], {
    people: [keeper, actor("ken", 60, 130)],
    things: [
      onWall(glass.img, 150, 82), onWall(make(284, 6, (_, r) => { r(0, 0, 284, 3, STONE); r(0, 3, 284, 3, "#1B3E78"); }), 150, 88),
      stand(jelly.img, 30, 176, 14), stand(clown.img, 260, 188, 14),
      ...[112, 188].map((x) => stand(make(44, 16, (_, r) => { box(r, 0, 0, 44, 8, "#9DB9F2"); r(5, 8, 3, 8, INK); r(36, 8, 3, 8, INK); }), x, 154, 8)),
      stand(make(20, 24, (_, r) => { box(r, 0, 6, 20, 6, WOOD); r(8, 12, 4, 12, DARK_WOOD); box(r, 6, 0, 8, 6, TILE); }), 110, 196, 8),
    ],
    spots: [
      spot(120, 100, "Look", "すいそう", watch),
      spot(224, 134, "Talk", "しいくいん", feed, { reach: 12 }),
      spot(34, 192, "Look", "くらげ", look("タマ", "くらげが ゆっくり およいで います。", "kurage ga yukkuri oyoide imasu.", "Jellyfish drift slowly.")),
      spot(226, 188, "Look", "くまのみ", look("タマ", "オレンジと しろの さかなです。かわいい！", "orenji to shiro no sakana desu. kawaii!", "Orange and white fish. Cute!")),
      spot(86, 196, "Use", "スタンプ", stamp),
    ],
    update(dt) { glass.step(dt); jelly.step(dt); clown.step(dt); if (feeding > 0) feeding -= dt; },
  });
};

/* ── ふね の きっぷうりば ── */
const dock: RoomMaker = (game) => {
  const man = actor("tanaka", 76, 92);
  const ticket = () => flag(game, "boat", "");
  const buy = () => {
    if (ticket()) return tell(game, "かかりの ひと", L("きっぷは おもちですね。のりばへ どうぞ。", "kippu wa omochi desu ne. noriba e douzo.", "You have your ticket. Please go to the boarding door."), man);
    ask(game, "かかりの ひと", L("なんじの びんに なさいますか。ななひゃくえんです。", "nanji no bin ni nasaimasu ka. nanahyaku en desu.", "Which departure time? It is ¥700."), [["いちじ", "ichiji", "one o'clock"], ["にじ", "niji", "two o'clock"], ["さんじ", "sanji", "three o'clock"]].map(([ja, ro, en]) => reply(L(ja, ro, en), () => settle(game, "かかりの ひと", man, 700, () => {
      remember(game, "boat", ja); game.chime("good");
      tell(game, "かかりの ひと", L(`${ja}の びんの きっぷです。`, `${ro} no bin no kippu desu.`, `Your ticket for ${en}.`), man);
    }), { end: yen(700) })));
  };
  const board = () => {
    if (!ticket()) { game.chime("bad"); return tell(game, "かかりの ひと", L("きっぷを かって ください。", "kippu o katte kudasai.", "Please buy a ticket."), man); }
    remember(game, "boat", ""); game.chime("bell"); game.enter("isle2-ride");
  };
  return room("ふねの のりば", "Glass boat landing", 256, 188, "#CDEBFA", ["#C89A68", "#BC8D5C"], {
    people: [man],
    things: [
      onWall(label("きっぷ　700えん", 8), 76, 30), onWall(label("のりば →", 8), 198, 20),
      onWall(make(58, 40, (g, r) => { box(r, 0, 0, 58, 40, DARK_WOOD); r(3, 3, 52, 18, "#DCF2FF"); r(3, 21, 52, 16, SEA); r(14, 18, 28, 8, WHITE); r(14, 24, 28, 2, TILE); r(22, 12, 12, 6, CREAM); oval(g, 46, 9, 4, 4, GOLD); }), 198, 64),
      stand(counter(76, CREAM, TILE), 76, 118, 14), stand(register(), 56, 102, 1),
      stand(make(30, 30, (g, r) => { oval(g, 15, 15, 14, 14, INK); oval(g, 15, 15, 13, 13, WHITE); for (const [x, y] of [[12, 2], [12, 23], [2, 12], [23, 12]]) r(x, y, 6, 6, RED); oval(g, 15, 15, 7, 7, INK); oval(g, 15, 15, 6, 6, "#BC8D5C"); }), 228, 160, 8),
      stand(make(40, 18, (_, r) => { box(r, 0, 0, 40, 9, WOOD); r(4, 9, 3, 9, INK); r(33, 9, 3, 9, INK); }), 56, 164, 8),
    ],
    spots: [spot(76, 132, "Buy", "きっぷ", buy), spot(198, 80, "Go", "のりば", board)],
  });
};

/* ── ふね の うえ ── */
const SIGHTS = [
  { ja: "あおい さかな", romaji: "aoi sakana", en: "a blue fish", colour: "#4F7BD9" },
  { ja: "きいろい さかな", romaji: "kiiroi sakana", en: "a yellow fish", colour: GOLD },
  { ja: "あかい さかな", romaji: "akai sakana", en: "a red fish", colour: RED },
];
const ride: RoomMaker = (game) => {
  const captain = actor("fisher", 40, 96);
  let now = 0, left = 4, seen = 0, done = false;
  const floor = moving(160, 84, (g, r, t) => {
    box(r, 0, 0, 160, 84, DARK_WOOD); r(4, 4, 152, 76, SEA);
    for (let i = 0; i < 26; i++) r(6 + ((i * 41 - t * 12) % 146 + 146) % 146, 6 + ((i * 17) % 70), 7, 1, SEA_PALE);
    for (let i = 0; i < 9; i++) { const x = 8 + (((i * 47 - t * 18) % 144) + 144) % 144; oval(g, x, 70, 9, 6, i % 2 ? "#FF9C86" : "#B58BE0"); r(x - 2, 58 + (i % 3) * 3, 3, 12, i % 2 ? CORAL : DEEP_PINK); }
    // The fish to name swims in the middle, with two friends.
    const s = SIGHTS[now];
    g.save(); g.translate(80 + Math.sin(t) * 34, 36 + Math.sin(t * 2.3) * 6); g.scale(1.8, 1.8); swim(g, 0, 0, s.colour, Math.cos(t) > 0 ? 1 : -1); g.restore();
    swim(g, 80 + Math.sin(t - 0.6) * 46, 22, s.colour, Math.cos(t - 0.6) > 0 ? 1 : -1); swim(g, 80 + Math.sin(t - 1) * 40, 54, s.colour, Math.cos(t - 1) > 0 ? 1 : -1);
  });
  const look = () => {
    if (done) return tell(game, "せんちょう", L("まもなく みなとに つきます。", "mamonaku minato ni tsukimasu.", "We will soon arrive at the harbour."), captain);
    ask(game, "ガラスの まど", L("なにが みえますか。", "nani ga miemasu ka.", "What can you see?"), SIGHTS.map((s, i) => reply(L(s.ja, s.romaji, s.en), () => {
      if (i !== now) { game.chime("bad"); return tell(game, "せんちょう", L("よく みて ください。", "yoku mite kudasai.", "Look carefully."), captain); }
      game.chime("good"); seen++; now = (now + 1 + (seen % 2)) % 3;
      if (seen >= 3) { done = true; return tell(game, "せんちょう", L("ぜんぶ みえましたね！ よかったです。", "zenbu miemashita ne! yokatta desu.", "You saw them all! Wonderful."), captain); }
      tell(game, "せんちょう", L("そうです！ つぎの さかなを みて ください。", "sou desu! tsugi no sakana o mite kudasai.", "That's right! Now look at the next one."), captain);
    })));
  };
  const off = () => {
    if (!done && left > 0) return tell(game, "せんちょう", L("まだ うみの うえです。", "mada umi no ue desu.", "We are still out at sea. Look through the glass floor."), captain);
    game.chime("bell"); game.enter("isle2-boat");
  };
  const waves = moving(240, 44, (_, r, t) => {
    r(0, 0, 240, 22, "#DCF2FF"); r(0, 22, 240, 22, SEA);
    for (let i = 0; i < 22; i++) r((((i * 37 - t * 22) % 240) + 240) % 240, 25 + ((i * 11) % 17), 9, 1, WHITE);
    const x = 240 - ((t * 6) % 300); r(x, 18, 46, 5, STONE); r(x + 12, 10, 8, 8, TILE); r(x + 28, 6, 4, 12, WHITE);
    for (let x2 = 0; x2 < 240; x2 += 40) r(x2, 0, 3, 44, DARK_WOOD);
    r(0, 0, 240, 3, DARK_WOOD); r(0, 41, 240, 3, DARK_WOOD);
  });
  return room("ガラスの ふね", "Glass-bottomed boat", 240, 196, "#FFFFFF", ["#F4F0E8", "#E8E2D8"], {
    people: [captain], shut: true, start: { x: 120, y: 180 },
    things: [
      onWall(waves.img, 120, 50), { img: floor.img, x: 120, base: 166, block: [160, 80] },
      ...[18, 222].map((x) => stand(make(18, 50, (_, r) => { box(r, 0, 0, 18, 50, TILE); for (let y = 6; y < 48; y += 10) r(2, y, 14, 2, TILE_LIGHT); }), x, 170, 46)),
    ],
    spots: [spot(120, 177, "Look", "まど", look), spot(206, 100, "Go", "おりる", off)],
    update(dt) { floor.step(dt); waves.step(dt); if (left > 0) left -= dt; },
  });
};

/* ── かいがら こうぼう ── */
const SHELL_COLOURS = [
  { ja: "しろい", romaji: "shiroi", en: "white", colour: WHITE },
  { ja: "ピンクの", romaji: "pinku no", en: "pink", colour: PINK },
  { ja: "むらさきの", romaji: "murasaki no", en: "purple", colour: WISTERIA },
];
const necklace = (colour: string) => make(18, 16, (g, r) => {
  for (let i = 0; i < 9; i++) { const a = Math.PI * (i / 8), x = 9 - Math.cos(a) * 7, y = 2 + Math.sin(a) * 10; oval(g, x, y, 2.4, 2.4, INK); oval(g, x, y, 1.6, 1.6, i % 2 ? CREAM : colour); }
  r(8, 12, 2, 3, colour);
});
const shells: RoomMaker = (game) => {
  const maker = actor("painter", 52, 92);
  /** 0 pay, 1 choose shells, 2 make the hole, 3 thread, 4 tie. */
  let step = 0, pick = SHELL_COLOURS[0], beads = 0;
  const desk = () => {
    if (step) return tell(game, "せんせい", L("つくえで つづけて ください。", "tsukue de tsuzukete kudasai.", "Carry on at the work table."), maker);
    ask(game, "せんせい", L("かいがらの ネックレスを つくりますか。ろっぴゃくえんです。", "kaigara no nekkuresu o tsukurimasu ka. roppyaku en desu.", "Make a shell necklace? It is ¥600."), [reply(L("つくります", "tsukurimasu", "I will"), () => settle(game, "せんせい", maker, 600, () => {
      step = 1; tell(game, "せんせい", L("まず、はこから かいがらを えらんで ください。", "mazu, hako kara kaigara o erande kudasai.", "First, choose your shells from the box."), maker);
    }), { end: yen(600) })]);
  };
  const boxes = () => {
    if (step !== 1) return tell(game, "タマ", L("いろいろな かいがらが あります。", "iroiro na kaigara ga arimasu.", "All sorts of shells."));
    ask(game, "かいがら", L("どの いろに しますか。", "dono iro ni shimasu ka.", "Which colour?"), SHELL_COLOURS.map((c) => reply(L(`${c.ja} かいがら`, `${c.romaji} kaigara`, `${c.en} shells`), () => {
      pick = c; step = 2; game.chime("pickup"); tell(game, "せんせい", L("いいですね。つぎは つくえで あなを あけます。", "ii desu ne. tsugi wa tsukue de ana o akemasu.", "Lovely. Next, make holes at the table."), maker);
    })));
  };
  const table = () => {
    if (step < 2) return tell(game, "タマ", step ? L("さきに かいがらを えらびます。", "saki ni kaigara o erabimasu.", "First I choose the shells.") : L("つくえの うえに どうぐが あります。", "tsukue no ue ni dougu ga arimasu.", "Tools are laid out on the table."));
    if (step === 2) return ask(game, "あなを あける", L("どう しますか。", "dou shimasu ka.", "How do you do it?"), [
      reply(L("ゆっくり", "yukkuri", "slowly"), () => { step = 3; beads = 0; game.chime("good"); table(); }),
      reply(L("はやく", "hayaku", "quickly"), () => { game.chime("bad"); tell(game, "せんせい", L("われますよ。ゆっくり ゆっくり。", "waremasu yo. yukkuri yukkuri.", "It will crack. Slowly, slowly."), maker); }),
    ]);
    if (step === 3) return ask(game, "ひもに とおす", L("かいがらを ひもに とおします。", "kaigara o himo ni tooshimasu.", `Thread the shells. (${beads}/5)`), [reply(L("ひとつ とおす", "hitotsu toosu", "thread one"), () => { beads++; game.chime("pickup"); if (beads >= 5) step = 4; table(); }, { icon: necklace(pick.colour) })]);
    ask(game, "むすぶ", L("さいごに ひもを むすびます。", "saigo ni himo o musubimasu.", "Last, tie the string."), [reply(L("むすぶ", "musubu", "tie it"), () => {
      step = 0; game.chime("good");
      gift(game, ware(`${pick.ja} ネックレス`, `${pick.romaji} nekkuresu`, `a ${pick.en} shell necklace`, 600, 18, 16, (g) => g.drawImage(necklace(pick.colour), 0, 0)));
      tell(game, "せんせい", L("できました！ とても きれいです。", "dekimashita! totemo kirei desu.", "Done! It is very pretty."), maker);
    })]);
  };
  const boxArt = make(62, 30, (g, r) => { box(r, 0, 8, 62, 22, WOOD); for (let i = 0; i < 3; i++) { box(r, 3 + i * 19, 2, 18, 14, DARK_WOOD); for (let k = 0; k < 6; k++) { oval(g, 7 + i * 19 + (k % 3) * 5, 6 + (k > 2 ? 6 : 0), 3, 3, INK); oval(g, 7 + i * 19 + (k % 3) * 5, 6 + (k > 2 ? 6 : 0), 2, 2, SHELL_COLOURS[i].colour); } } });
  return room("かいがら こうぼう", "Shell workshop", 264, 192, "#FFE6EC", ["#D9B38A", "#CDA67C"], {
    people: [maker],
    things: [
      onWall(window_(56), 132, 44), onWall(label("かいがら こうぼう", 8), 132, 16),
      onWall(make(50, 30, (g, r) => { r(0, 2, 50, 2, DARK_WOOD); for (let i = 0; i < 5; i++) g.drawImage(necklace(SHELL_COLOURS[i % 3].colour), 1 + i * 8, 4); }), 218, 44),
      stand(counter(64, CREAM, "#4F7BD9"), 52, 118, 14), stand(boxArt, 214, 100, 16),
      stand(make(76, 30, (g, r) => { box(r, 0, 4, 76, 14, WOOD); r(5, 18, 4, 12, DARK_WOOD); r(67, 18, 4, 12, DARK_WOOD); r(12, 8, 14, 2, STONE); r(26, 7, 6, 4, TILE); for (let x = 40; x < 66; x += 6) { oval(g, x, 10, 2.5, 2.5, INK); oval(g, x, 10, 1.6, 1.6, PINK); } }), 184, 158, 18),
    ],
    spots: [spot(52, 132, "Talk", "せんせい", desk), spot(214, 114, "Take", "はこ", boxes), spot(184, 174, "Use", "つくえ", table)],
  });
};

/* ── とうだい ── */
const TENS: [string, string, number][] = [["じゅう", "juu", 10], ["にじゅう", "nijuu", 20], ["さんじゅう", "sanjuu", 30], ["よんじゅう", "yonjuu", 40], ["ごじゅう", "gojuu", 50]];
const SIDES = [["ひだり", "hidari", "left"], ["まえ", "mae", "straight ahead"], ["みぎ", "migi", "right"]];
const lighthouse: RoomMaker = (game) => {
  const keeper = { img: drawGen(), x: 196, y: 134 };
  let paid = false, step = 0, side = -1;
  const spout = Math.floor(Math.random() * 3);
  const view = moving(150, 78, (g, r, t) => {
    box(r, 0, 0, 150, 78, DARK_WOOD); r(3, 3, 144, 32, "#DCF2FF"); r(3, 35, 144, 40, SEA); r(3, 35, 144, 2, WHITE);
    for (let i = 0; i < 16; i++) r(6 + ((i * 29 + t * 6) % 136), 40 + ((i * 11) % 32), 7, 1, SEA_PALE);
    if (step < 5) {
      // Still downstairs: a stone wall with one little round window on the sea.
      r(3, 3, 144, 72, "#E4D5CA"); for (let y = 3, row = 0; y < 75; y += 9, row++) { r(3, y, 144, 1, "#C9BCC0"); for (let x = 9 + (row % 2) * 12; x < 144; x += 24) r(x, y, 1, Math.min(9, 75 - y), "#C9BCC0"); }
      oval(g, 75, 38, 22, 22, INK); oval(g, 75, 38, 20, 20, TILE); oval(g, 75, 38, 15, 15, "#DCF2FF"); r(61, 40, 29, 6, SEA); r(64, 46, 23, 4, SEA); r(69, 50, 13, 2, SEA); r(74, 23, 2, 30, DARK_WOOD); r(60, 37, 30, 2, DARK_WOOD);
      return;
    }
    if (side < 0) { oval(g, 30, 14, 12, 5, WHITE); oval(g, 108, 18, 15, 6, WHITE); r(60, 30, 20, 5, TILE); return; }
    if (side === spout) { const x = 75 + Math.sin(t * 0.7) * 10; oval(g, x, 56, 26, 9, "#2F4E8C"); r(x + 20, 46, 5, 8, "#2F4E8C"); r(x + 24, 43, 8, 4, "#2F4E8C"); const up = 6 + Math.sin(t * 4) * 3; r(x - 13, 47 - up, 3, up, WHITE); r(x - 17, 45 - up, 4, 3, WHITE); r(x - 10, 45 - up, 4, 3, WHITE); }
    else if (side === (spout + 1) % 3) { r(60, 50, 34, 8, COCOA); r(76, 30, 2, 20, INK); r(78, 32, 14, 16, WHITE); }
    else { oval(g, 75, 58, 32, 10, "#FFF6E4"); r(74, 40, 3, 18, DARK_WOOD); for (const [x, y] of [[66, 40], [84, 40], [75, 34]]) oval(g, x, y, 9, 4, CORAL); }
    r(3, 3, 144, 1, DARK_WOOD);
  });
  const beacon = moving(34, 40, (g, r, t) => {
    const w = Math.cos(t * 1.8) * 16; g.fillStyle = "rgba(255,217,138,.6)"; g.beginPath(); g.moveTo(17, 12); g.lineTo(17 + w, 3); g.lineTo(17 + w, 22); g.fill();
    box(r, 9, 2, 16, 5, TILE); box(r, 11, 6, 12, 14, GOLD); box(r, 7, 19, 20, 5, INK); box(r, 11, 23, 12, 17, STONE);
  });
  const ticket = () => {
    if (paid) return tell(game, "とうだいもり", L("かいだんを のぼって ください。", "kaidan o nobotte kudasai.", "Please climb the stairs."), keeper);
    ask(game, "とうだいもり", L("のぼりますか。さんびゃくえんです。", "noborimasu ka. sanbyaku en desu.", "Will you go up? It is ¥300."), [reply(L("のぼります", "noborimasu", "I will"), () => settle(game, "とうだいもり", keeper, 300, () => {
      paid = true; tell(game, "とうだいもり", L("かいだんは ごじゅうだんです。かぞえながら どうぞ。", "kaidan wa gojuu dan desu. kazoenagara douzo.", "There are fifty steps. Count as you go."), keeper);
    }), { end: yen(300) })]);
  };
  const stairs = () => {
    if (!paid) return tell(game, "とうだいもり", L("さきに こちらで おかねを はらって ください。", "saki ni kochira de okane o haratte kudasai.", "Please pay here first."), keeper);
    if (step >= 5) return tell(game, "タマ", L("うえに つきました。まどを みましょう。", "ue ni tsukimashita. mado o mimashou.", "I am at the top. Look out of the window."));
    ask(game, "かいだん", L("つぎは なんだんめですか。", "tsugi wa nandanme desu ka.", `Count in tens: which comes next? (${step * 10}/50)`), [2, 0, 4, 1, 3].map((i) => reply(L(TENS[i][0], TENS[i][1], `${TENS[i][2]}`), () => {
      if (i !== step) { game.chime("bad"); return tell(game, "タマ", L("ちがいました。もう いちど。", "chigaimashita. mou ichido.", "Wrong number. Again.")); }
      step++; game.chime("pickup"); game.speak(TENS[i][0]);
      if (step < 5) return stairs();
      tell(game, "タマ", L("ごじゅう！ うみが よく みえます。", "gojuu! umi ga yoku miemasu.", "Fifty! I can see the sea so well."));
    })));
  };
  const scope = () => {
    if (step < 5) return tell(game, "タマ", L("さきに かいだんを のぼります。", "saki ni kaidan o noborimasu.", "First I climb the stairs."));
    ask(game, "ぼうえんきょう", L("くじらを さがしましょう。どちらを みますか。", "kujira o sagashimashou. dochira o mimasu ka.", "Let's find a whale. Which way will you look?"), SIDES.map(([ja, ro, en], i) => reply(L(ja, ro, en), () => {
      side = i;
      if (i !== spout) { game.chime("pickup"); return tell(game, "タマ", i === (spout + 1) % 3 ? L("ふねが みえます。", "fune ga miemasu.", "I can see a boat.") : L("ちいさい しまが みえます。", "chiisai shima ga miemasu.", "I can see a little island.")); }
      game.chime("good");
      if (flag(game, "whale", false)) return tell(game, "タマ", L("くじらが いました！", "kujira ga imashita!", "There is the whale!"));
      remember(game, "whale", true); game.earn(300);
      tell(game, "とうだいもり", L("くじらです！ みつけた ひとに さんびゃくえん あげます。", "kujira desu! mitsuketa hito ni sanbyaku en agemasu.", "A whale! Here is ¥300 for spotting it."), keeper);
    })));
  };
  return room("くじらみさき とうだい", "Whale Cape Lighthouse", 248, 208, "#FFFFFF", ["#E4D5CA", "#D8C5B8"], {
    people: [keeper],
    things: [
      onWall(make(240, 8, (_, r) => r(0, 0, 240, 8, TILE)), 124, 8), onWall(view.img, 124, 90),
      stand(make(48, 74, (_, r) => { for (let i = 0; i < 8; i++) box(r, i * 3, 66 - i * 8, 28, 9, i % 2 ? STONE : "#A39699"); r(3, 0, 2, 60, INK); }), 34, 166, 28),
      stand(beacon.img, 218, 98, 8),
      stand(make(20, 32, (_, r) => { box(r, 2, 2, 16, 8, DARK_WOOD); r(0, 3, 4, 6, INK); r(9, 10, 2, 12, INK); r(5, 20, 2, 12, DARK_WOOD); r(13, 20, 2, 12, DARK_WOOD); }), 124, 120, 8),
      stand(counter(44, CREAM, TILE), 196, 160, 14),
    ],
    spots: [spot(196, 174, "Talk", "とうだいもり", ticket), spot(38, 180, "Use", "かいだん", stairs), spot(124, 132, "Look", "ぼうえんきょう", scope)],
    update(dt) { view.step(dt); beacon.step(dt); },
  });
};

export const capeRooms: Record<string, RoomMaker> = { "isle2-aquarium": lobby, "isle2-tank": tank, "isle2-boat": dock, "isle2-ride": ride, "isle2-shells": shells, "isle2-lighthouse": lighthouse };
