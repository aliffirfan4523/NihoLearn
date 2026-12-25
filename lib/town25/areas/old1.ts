/**
 * Old Capital, first column. Above: こうようやま, a temple with a wide wooden stage on a hill and a golden pavilion on a
 * pond. Below: はなあかり こうじ, a lane of wooden townhouses with lanterns, a five-floored tower and a little river.
 */
import { streetLamp, stoneLantern } from "@/lib/street/town-art";
import { art, BLUE, CORAL, DARK_CORAL, DARK_WOOD, GOLD, INK, LIGHT_BLUE, STONE, WHITE, WOOD, type Draw } from "../rooms/api";
import type { Area, World } from "./api";
import { basin, bench, bridgeRail, buckets, burner, gate, hall, maiko, monk, pagoda, paperLamp, pavilion, puller, rail, rickshaw, rock, schoolgirl, teaSeat, townhouse } from "./old1-art";
import { templeRooms } from "./old1-temple";
import { laneRooms } from "./old1-lane";

const X = 5000;
/** Where the pond lies, and the two dry strips across it (the island and the bridge): [x0, y0, x1, y1]. */
const POND = { x: X + 462, y: 424, rx: 130, ry: 136 };
const ISLAND = [X + 408, 404, X + 516, 446], BRIDGE = [X + 448, 446, X + 476, 576];
const CANAL = { top: 1196, bottom: 1240 };
const BRIDGES = [150, 440];

function lamp(w: World, x: number, y: number) { w.add(art(streetLamp()), x, y, [6, 4]); w.light(x, y - 26, 46); }
function lantern(w: World, x: number, y: number) { w.add(art(stoneLantern()), x, y, [8, 4]); w.light(x, y - 9, 30); }
function glow(w: World, x: number, y: number) { w.add(paperLamp(), x, y, [6, 4]); w.light(x, y - 20, 30); }

/** Small flecks scattered the same way every time. */
function scatter(r: Draw, x: number, y: number, wide: number, high: number, count: number, colours: string[], size = 2, seed = 7) {
  for (let i = 0, n = seed; i < count; i++) {
    n = (n * 16807) % 2147483647; const px = x + (n % (wide - size));
    n = (n * 16807) % 2147483647; r(px, y + (n % (high - size)), size, size - (i % 2), colours[i % colours.length]);
  }
}
const LEAVES = [CORAL, DARK_CORAL, "#D63A4F", GOLD];
/** A stone-flagged way. */
function flags(r: Draw, x: number, y: number, wide: number, high: number) {
  r(x, y, wide, high, "#A89DB0");
  for (let j = 0; j * 9 < high; j++) for (let i = (j % 2) * -9; i < wide; i += 18) r(x + Math.max(0, i), y + j * 9 + 1, Math.min(17, wide - Math.max(0, i), i < 0 ? 8 : 17), Math.min(8, high - j * 9 - 1), (i + j) % 4 ? "#C9BEDD" : "#BDB0CC");
}

const kouyou: Area = {
  name: "Maple Hill",
  ja: "こうようやま",
  box: [X, 0, X + 600, 620],
  go: { x: X + 300, y: 247 },
  letter: { kana: "て", x: X + 14, y: 596 },
  paint(g, r) {
    r(X, 0, 600, 620, "#EAD3BC");
    scatter(r, X, 0, 600, 620, 1400, ["#DBC0A8", "#F6E4D0"]);
    // Red and orange hills along the top.
    for (let x = 0, i = 0; x < 600; x += 26, i++) { g.fillStyle = ["#C9503F", "#E8744F", "#B83A48", "#F0A040"][i % 4]; g.beginPath(); g.ellipse(X + x + 8, 34 + (i % 3) * 9, 24, 30, 0, 0, Math.PI * 2); g.fill(); }
    r(X, 0, 600, 22, "#A8404A"); scatter(r, X, 0, 600, 64, 420, ["#FFB938", "#FF7F5C", "#8F2F3A"], 3, 11);
    // A garden of raked gravel above the road.
    r(X + 196, 80, 176, 80, INK); r(X + 198, 82, 172, 76, "#F1ECF6");
    for (let y = 86; y < 156; y += 5) r(X + 200, y, 168, 1, "#C9BEDD");
    for (const [x, y, rx] of [[232, 112, 24], [322, 132, 30]]) for (const k of [1, 1.35, 1.7]) { g.strokeStyle = "#B8ADB0"; g.lineWidth = 1; g.beginPath(); g.ellipse(X + x, y, rx * k, rx * 0.4 * k, 0, 0, Math.PI * 2); g.stroke(); }
    // The temple's hill: earth terraces held by stone.
    r(X, 264, 282, 272, "#C79A7E"); scatter(r, X, 264, 282, 272, 500, ["#B4866C", "#D9AE90"], 2, 5);
    scatter(r, X, 264, 282, 272, 160, LEAVES, 3, 13);
    // Level ground in front of the hall, then the wide wooden stage.
    r(X + 26, 360, 256, 24, "#D8C5B8");
    r(X + 28, 382, 254, 70, INK);
    for (let y = 384, i = 0; y < 450; y += 8, i++) { r(X + 30, y, 250, 7, i % 2 ? "#C08A5A" : "#CB9866"); for (let x = X + 40 + (i % 3) * 22; x < X + 276; x += 66) r(x, y, 1, 7, "#7A4B3A"); }
    // What holds the stage up.
    r(X + 30, 450, 222, 74, "#6B4640");
    scatter(r, X + 30, 450, 222, 74, 110, ["#8F2F3A", "#C9503F", "#B87030"], 4, 17);
    for (let x = 36; x < 250; x += 30) { r(X + x, 450, 9, 76, INK); r(X + x + 1, 450, 7, 75, "#9B6248"); r(X + x + 2, 450, 2, 75, "#C08A5A"); r(X + x - 2, 522, 13, 5, "#857A80"); }
    for (const y of [470, 498]) { r(X + 30, y, 222, 5, INK); r(X + 31, y + 1, 220, 3, "#9B6248"); }
    // Stone steps down from the stage.
    for (let y = 450, i = 0; y < 532; y += 8, i++) { r(X + 253, y, 28, 8, INK); r(X + 254, y + 1, 26, 5, i % 2 ? "#D9D0E8" : "#C9BEDD"); r(X + 254, y + 6, 26, 1, "#8D70D6"); }
    for (const x of [6, 14, 22]) for (let y = 380; y < 520; y += 12) r(X + x - (y % 24 ? 0 : 3), y, 9, 9, y % 36 ? "#A89DB0" : "#C9BEDD");
    flags(r, X + 26, 546, 260, 28); flags(r, X + 254, 530, 28, 18); flags(r, X + 314, 576, 286, 24);
    // The pond.
    const oval = (grow: number, c: string) => { g.fillStyle = c; g.beginPath(); g.ellipse(POND.x, POND.y, POND.rx + grow, POND.ry + grow, 0, 0, Math.PI * 2); g.fill(); };
    oval(9, "#857A80"); oval(7, "#C9BEDD"); oval(1, INK); oval(0, "#4F7BD9"); oval(-24, "#5A86E0");
    for (let i = 0; i < 52; i++) r(POND.x - 108 + (i * 71) % 208, POND.y - 100 + (i * 37) % 200, 8, 1, LIGHT_BLUE);
    // The gold shining back from the water.
    for (let y = 450, i = 0; y < 520; y += 4, i++) { const half = 40 - i * 1.6; r(X + 462 - half + (i % 2) * 4, y, half * 2, 2, i % 3 ? "#E8B040" : "#FFD98A"); }
    scatter(r, X + 366, 330, 190, 190, 34, LEAVES, 3, 23);
    // Carp.
    for (const [x, y, c] of [[374, 420, "#FF7F5C"], [394, 486, "#FFF3DC"], [536, 470, "#D63A4F"], [548, 372, "#FFB938"], [412, 340, "#FF7F5C"]] as const) { r(X + x, y, 10, 4, c); r(X + x - 3, y - 1, 3, 6, c); r(X + x + 8, y + 1, 1, 1, INK); }
    // Lotus-like floating leaves turned autumn red.
    for (const [x, y] of [[362, 462], [371, 472], [552, 430], [534, 512], [388, 372]]) { g.fillStyle = "#C9503F"; g.beginPath(); g.ellipse(X + x, y, 7, 4, 0, 0, Math.PI * 2); g.fill(); r(X + x, y - 1, 6, 1, "#F0A040"); }
    // The island and the bridge to it.
    const [ix0, iy0, ix1, iy1] = ISLAND;
    r(ix0 - 2, iy0 - 2, ix1 - ix0 + 4, iy1 - iy0 + 10, INK); r(ix0, iy0, ix1 - ix0, iy1 - iy0, "#D9D0E8"); r(ix0, iy1, ix1 - ix0, 6, "#857A80");
    for (let x = ix0 + 8; x < ix1; x += 16) r(x, iy1, 1, 6, INK);
    const [bx0, by0, bx1, by1] = BRIDGE;
    r(bx0 - 2, by0, bx1 - bx0 + 4, by1 - by0, INK);
    for (let y = by0; y < by1 - 2; y += 7) { r(bx0, y, bx1 - bx0, 6, "#C08A5A"); r(bx0, y, bx1 - bx0, 1, "#D9A875"); }
  },
  build(w) {
    // The hill, the hall and the stage edge.
    w.block(X, 264, X + 30, 534);
    w.block(X + 30, 264, X + 248, 384);
    w.block(X + 30, 452, X + 252, 524);
    w.add(hall(), X + 136, 384, undefined, true);
    w.door(X + 136, 388, "くれないでら", { room: "old1_hondo", title: "Temple main hall", romaji: "Kurenaidera", note: "Wash your hands, offer a coin and pray." });
    w.light(X + 136, 350, 60);
    w.add(rail(224), X + 141, 455, undefined, false, true);
    w.add(burner(), X + 210, 418, [20, 10]);
    lantern(w, X + 42, 396); lantern(w, X + 238, 396);
    w.sign(X + 58, 440, "くれないの ぶたい", "The wide wooden stage. From here you can look out over the maples.");
    w.add(gate(), X + 160, 604, undefined, true);
    w.block(X + 122, 596, X + 134, 604); w.block(X + 188, 596, X + 200, 604);
    w.add(basin(), X + 66, 544, [36, 12]);
    lantern(w, X + 110, 604); lantern(w, X + 214, 604);
    w.tree("maple", X + 40, 610); w.tree("maple", X + 250, 610); w.tree("ginkgo", X + 16, 556); w.tree("maple", X + 14, 370); w.tree("maple", X + 18, 316);
    // The golden pavilion on its pond: everything but the island and bridge is water.
    for (let y = POND.y - POND.ry; y < POND.y + POND.ry; y += 6) {
      const t = (y + 3 - POND.y) / POND.ry, half = POND.rx * Math.sqrt(Math.max(0, 1 - t * t));
      let from = POND.x - half;
      const to = POND.x + half;
      for (const [x0, y0, x1, y1] of [ISLAND, BRIDGE]) if (y + 3 >= y0 && y + 3 < y1) { if (x0 > from) w.block(from, y, Math.min(x0, to), y + 6); from = x1; }
      if (to > from) w.block(from, y, to, y + 6);
    }
    w.add(pavilion(), X + 462, 418, [104, 14], true);
    w.door(X + 462, 420, "こがねの やかた", { room: "old1_kinden", title: "Golden pavilion", romaji: "kogane no yakata", note: "Buy a ticket and look at the golden pavilion from across its pond." });
    w.light(X + 462, 370, 80);
    w.add(bridgeRail(100), X + 447, 546); w.add(bridgeRail(100), X + 477, 546);
    lantern(w, X + 430, 590); lantern(w, X + 494, 590);
    for (const [x, y, k] of [[336, 300, "maple"], [588, 302, "maple"], [344, 560, "maple"], [584, 558, "ginkgo"], [588, 420, "maple"], [326, 420, "ginkgo"], [372, 288, "ginkgo"], [552, 290, "maple"]] as const) w.tree(k, X + x, y);
    w.add(rock(22), X + 368, 566, [20, 8]); w.add(rock(16), X + 560, 576, [14, 6]);
    w.add(bench(), X + 384, 612, [32, 8]); w.add(bench(), X + 540, 612, [32, 8]);
    w.sign(X + 500, 572, "こがねの いけ", "The golden pavilion stands on the pond. Cross the bridge to its door.");
    // Above the road: the office, the copying hall and the gravel garden.
    w.house({ style: "old", wall: "#FFF0E0", roof: "#5C5478", shade: "#3B3454", light: "#8279A0", noren: DARK_CORAL, wide: 108, sign: "じゅよじょ" }, X + 100, 224,
      { room: "old1_shuin", title: "Stamp and charm office", romaji: "juyojo", note: "Charms, a stamp book and the temple's stamp." });
    w.house({ style: "old", wall: "#F3DCC0", roof: "#5C5478", shade: "#3B3454", light: "#8279A0", noren: "#4B4470", wide: 122, sign: "しゃきょうどう" }, X + 458, 224,
      { room: "old1_shakyo", title: "Copying hall", romaji: "shakyoudou", note: "Grind ink and copy characters with a brush." });
    w.add(rock(30), X + 232, 116, [26, 10]); w.add(rock(40), X + 322, 138, [36, 12]); w.add(rock(14), X + 340, 126);
    w.block(X + 196, 80, X + 372, 160);
    for (const x of [22, 70, 118, 166, 402, 450, 498, 546, 586]) w.tree(x % 96 < 48 ? "maple" : "ginkgo", X + x, 108 + (x % 5) * 6);
    lantern(w, X + 184, 172); lantern(w, X + 384, 172);
    lantern(w, X + 182, 228); lamp(w, X + 366, 228); lantern(w, X + 544, 228); w.tree("maple", X + 24, 220); w.tree("maple", X + 582, 214);
    w.sign(X + 230, 228, "こうようやま", "Maple Hill: a temple with a wooden stage, and a golden pavilion on a pond.");
    w.folk({
      id: "old1_monk", name: "Monk Jouen", x: X + 92, y: 424,
      voice: "70代の老僧の男性。とても低くゆっくりした、腹に響く穏やかな声。一語ずつ間をおいて話す",
      draw: monk,
      lines: [["ようこそ、おいでやす。", "Youkoso, oideyasu.", "Welcome, we are glad you came."], ["もみじが きれいに なりましたなあ。", "Momiji ga kirei ni narimashita naa.", "The maples have turned beautiful."], ["ゆっくり あるいて おくれやす。", "Yukkuri aruite okureyasu.", "Please take your time walking."]],
    });
    w.folk({
      id: "old1_sora", name: "Schoolgirl Sora", x: X + 350, y: 602, walk: [X + 326, X + 420],
      voice: "12歳の修学旅行中の女の子。とても高くて早口、わくわくして語尾が跳ねる元気な子どもの声",
      draw: schoolgirl,
      lines: [["わあ、きんいろ！ すごい！", "Waa, kin-iro! Sugoi!", "Wow, it's golden! Amazing!"], ["しゅうがくりょこうで きたんです！", "Shuugaku ryokou de kitan desu!", "We're here on a school trip!"], ["しゃしん、とって もらえますか？", "Shashin, totte moraemasu ka?", "Could you take our picture?"]],
    });
    w.person("tourist", "Visitor", X + 172, 428, [["うわあ、たかいですねえ。", "Uwaa, takai desu nee.", "Wow, it's so high up."]]);
    w.person("painter", "Painter", X + 566, 606, [["いけの え、かいてるんです。", "Ike no e, kaiterun desu.", "I'm painting the pond."]]);
    w.person("granny", "Old woman", X + 160, 562, [["かいだん、きを つけて おのぼりやす。", "Kaidan, ki o tsukete onoboriyasu.", "Careful going up the steps, dear."]], [X + 40, X + 250]);
  },
  rooms: templeRooms,
};

const hanaakari: Area = {
  name: "Lantern Lane",
  ja: "はなあかり こうじ",
  box: [X, 620, X + 600, 1320],
  go: { x: X + 300, y: 1008 },
  letter: { kana: "ゆ", x: X + 586, y: 1286 },
  paint(g, r) {
    r(X, 620, 600, 700, "#E3CBB8");
    scatter(r, X, 620, 600, 700, 1300, ["#D3B7A4", "#F1DECB"], 2, 31);
    flags(r, X, 748, 600, 38); flags(r, X, 898, 600, 34); flags(r, X, 1122, 600, 40);
    flags(r, X + 270, 640, 60, 350); flags(r, X + 270, 1026, 60, 160);
    scatter(r, X, 624, 600, 560, 260, LEAVES, 3, 41);
    // The little river, its stone banks and two red bridges.
    r(X, CANAL.top - 6, 600, 6, "#857A80"); r(X, CANAL.top, 600, CANAL.bottom - CANAL.top, BLUE); r(X, CANAL.top, 600, 6, "#3D5FB0"); r(X, CANAL.bottom, 600, 6, "#857A80");
    for (let x = X; x < X + 600; x += 16) { r(x, CANAL.top - 6, 1, 6, INK); r(x + 8, CANAL.bottom, 1, 6, INK); }
    for (let i = 0; i < 70; i++) r(X + (i * 89) % 590, CANAL.top + 10 + (i * 13) % 28, 7, 1, LIGHT_BLUE);
    scatter(r, X, CANAL.top + 8, 600, 30, 46, LEAVES, 3, 3);
    for (const b of BRIDGES) {
      r(X + b - 21, CANAL.top - 10, 42, CANAL.bottom - CANAL.top + 20, INK);
      for (let y = CANAL.top - 9; y < CANAL.bottom + 9; y += 6) { r(X + b - 18, y, 36, 5, WOOD); r(X + b - 18, y, 36, 1, "#D9A875"); }
      r(X + b - 21, CANAL.top - 10, 4, CANAL.bottom - CANAL.top + 20, "#D63A4F"); r(X + b + 17, CANAL.top - 10, 4, CANAL.bottom - CANAL.top + 20, "#D63A4F");
    }
    // Strings of lanterns across the lane.
    for (const y of [662, 812]) {
      for (const [a, b] of [[18, 262], [340, 582]]) {
        g.strokeStyle = INK; g.lineWidth = 1; g.beginPath(); g.moveTo(X + a, y); g.quadraticCurveTo(X + (a + b) / 2, y + 12, X + b, y); g.stroke();
        for (let i = 1; i < 8; i++) { const t = i / 8, x = X + a + (b - a) * t, yy = y + 24 * t * (1 - t); r(x - 3, yy, 7, 9, INK); r(x - 2, yy + 1, 5, 7, i % 2 ? CORAL : "#FFE0A8"); r(x - 2, yy + 4, 5, 1, DARK_CORAL); r(x, yy + 9, 1, 2, GOLD); }
      }
    }
  },
  build(w) {
    let from = X;
    for (const b of BRIDGES) { w.block(from, CANAL.top, X + b - 15, CANAL.bottom); from = X + b + 15; }
    w.block(from, CANAL.top, X + 600, CANAL.bottom);
    const home = (x: number, base: number, wide: number, v: number) => { w.add(townhouse(wide, v), X + x, base, [wide - 8, 24], true); w.light(X + x, base - 14, 26); };
    // The first lane.
    w.house({ style: "old", wall: "#FFE6EC", roof: "#5C5478", shade: "#3B3454", light: "#8279A0", noren: "#D63A4F", wide: 112, sign: "きものや" }, X + 66, 744,
      { room: "old1_kimono", title: "Kimono rental", romaji: "kimonoya", note: "Choose a kimono and walk the town in it." });
    w.house({ style: "old", wall: "#FFF3DC", roof: "#5C5478", shade: "#3B3454", light: "#8279A0", noren: "#C97F1E", wide: 108, sign: "わがし" }, X + 208, 744,
      { room: "old1_wagashi", title: "Japanese sweet shop", romaji: "wagashi", note: "Buy sweets, learn to make them, or work for pay." });
    home(362, 744, 76, 0); home(440, 744, 76, 1); home(522, 744, 84, 2); home(590, 744, 48, 3);
    for (const x of [134, 262, 340, 482]) glow(w, X + x, 748);
    // The second lane.
    w.add(townhouse(62, 3), X + 34, 894, [56, 24], true);
    w.house({ style: "old", wall: "#F3DCC0", roof: "#5C5478", shade: "#3B3454", light: "#8279A0", noren: "#4B4470", wide: 112, sign: "ちゃしつ" }, X + 124, 894,
      { room: "old1_chashitsu", title: "Tea ceremony house", romaji: "chashitsu", note: "Take off your shoes and drink matcha the careful way." });
    home(226, 894, 76, 1);
    w.house({ style: "old", wall: "#FFE6D0", roof: "#5C5478", shade: "#3B3454", light: "#8279A0", noren: "#D63A4F", wide: 140, sign: "おどりば" }, X + 408, 894,
      { room: "old1_odori", title: "Dance hall", romaji: "odoriba", note: "Buy a ticket, find your seat and watch a dance." });
    w.add(pagoda(), X + 544, 926, [56, 24], true);
    w.light(X + 544, 820, 60); w.light(X + 544, 900, 40);
    for (const x of [188, 264, 338, 486]) glow(w, X + x, 898);
    w.sign(X + 586, 938, "ごじゅうのとう", "A tower with five floors. You can see it from all over the lane.");
    // The yard above the road.
    w.add(rickshaw(), X + 60, 972, [34, 10]); w.add(teaSeat(), X + 180, 974, [48, 12], true); w.add(buckets(), X + 238, 966, [28, 10]);
    w.add(bench(), X + 372, 972, [32, 8]); w.add(teaSeat(), X + 452, 974, [48, 12], true); w.add(rickshaw(), X + 540, 972, [34, 10]);
    w.tree("maple", X + 120, 970); w.tree("maple", X + 340, 966); w.tree("maple", X + 590, 970);
    for (const x of [20, 258, 342, 510]) lantern(w, X + x, 980);
    // Below the road.
    home(40, 1118, 72, 2); home(118, 1118, 76, 0); home(206, 1118, 84, 1); home(380, 1118, 84, 3); home(470, 1118, 76, 2); home(556, 1118, 80, 0);
    for (const x of [78, 162, 258, 340, 426, 514]) glow(w, X + x, 1122);
    w.add(teaSeat(), X + 70, 1186, [48, 10], true); w.add(rickshaw(), X + 232, 1184, [34, 10]); w.add(bench(), X + 340, 1184, [32, 8]); w.add(buckets(), X + 556, 1182, [28, 10]);
    w.tree("maple", X + 20, 1186); w.tree("maple", X + 530, 1184);
    for (const [x, kind] of [[30, "maple"], [86, "blossom"], [214, "maple"], [286, "ginkgo"], [362, "maple"], [512, "wisteria"], [566, "maple"]] as const) w.tree(kind, X + x, 1282 + (x % 3) * 8);
    for (const x of [60, 254, 330, 478]) lantern(w, X + x, 1272);
    w.add(bench(), X + 190, 1280, [32, 8]); w.add(bench(), X + 400, 1280, [32, 8]);
    w.sign(X + 340, 958, "はなあかり こうじ", "Lantern Lane: old wooden townhouses. Walk quietly, people live here.");
    w.folk({
      id: "old1_maiko", name: "Maiko Chiyoka", x: X + 138, y: 776, walk: [X + 40, X + 260],
      voice: "18歳の舞妓の女性。鈴のように澄んだ細い声で、とてもゆっくり、やわらかく上品に語尾をのばす",
      draw: maiko,
      lines: [["おおきに。ええ おてんきどすなあ。", "Ookini. Ee otenki dosu naa.", "Thank you. Lovely weather, isn't it?"], ["きょうは おどりの おけいこどす。", "Kyou wa odori no okeiko dosu.", "Today I have dance practice."], ["また おいでやす。", "Mata oideyasu.", "Please come again."]],
    });
    w.folk({
      id: "old1_riki", name: "Riki the puller", x: X + 98, y: 972,
      voice: "25歳の人力車を引く男性。日に焼けた体育会系で、大きくて張りのある威勢のいい声、早口で明るい",
      draw: puller,
      lines: [["おきゃくさん、のって いかはりませんか！", "Okyakusan, notte ikaharimasen ka!", "Care for a ride?"], ["この まちの みちは ぜんぶ しってますえ。", "Kono machi no michi wa zenbu shittemasu e.", "I know every street in this town."], ["とうは あっちです！", "Tou wa acchi desu!", "The tower is that way!"]],
    });
    w.person("miko", "Passer-by", X + 420, 916, [["おどり、きれいですよ。", "Odori, kirei desu yo.", "The dancing's lovely."]], [X + 340, X + 480]);
    w.person("tourist", "Visitor", X + 420, 778, [["きものの ひと、おおいですね。", "Kimono no hito, ooi desu ne.", "Lots of people in kimono, huh."]], [X + 350, X + 560]);
    w.person("granny", "Neighbour", X + 160, 1146, [["よるは ちょうちんが ついて、ほんまに きれいどすえ。", "Yoru wa chouchin ga tsuite, honma ni kirei dosu e.", "At night the lanterns come on. So pretty."]], [X + 90, X + 250]);
    w.person("samurai", "Guide", X + 470, 1148, [["この かわ、あさいんですよ。", "Kono kawa, asain desu yo.", "This river's shallow, you know."]], [X + 360, X + 570]);
  },
  rooms: laneRooms,
};

export const areas: Area[] = [kouyou, hanaakari];
