/**
 * Snow Country, first column (x 3800 to 4400). Above: しらゆき こうえん, a park holding its winter festival.
 * Below: ともしび みなと, an old canal port of brick warehouses and gas lamps. All names are made up.
 */
import { BLUE, CORAL, GOLD, INK, STONE, WHITE, type RoomMaker } from "../rooms/api";
import type { Area, Line, World } from "./api";
import { BRICK, DARK_BRICK, FOLK_LOOKS, ICE, SHADE, SNOW, barrels, bareTree, bench, boat, crates, fishStall, garland, gasLamp, iceCastle, iceLamp, iceWork, snowCat, snowHouse, snowPine, snowman, steamClock, tent, warehouse } from "./snow1-art";
import { festivalRooms } from "./snow1-rooms";
import { portRooms } from "./snow1-port";

const X = 3800;
type Paint = Area["paint"];

/** Lumpy snow all over, with drifts and footprints. The same every time. */
function snowfield(g: CanvasRenderingContext2D, r: Parameters<Paint>[1], y0: number, h: number, base: string) {
  r(X, y0, 600, h, base);
  let n = y0 + 11;
  const roll = (m: number) => (n = (n * 16807) % 2147483647) % m;
  g.save(); g.beginPath(); g.rect(X, y0, 600, h); g.clip();
  for (let i = 0; i < h / 5; i++) {
    const x = X + roll(600), y = y0 + roll(h), rx = 10 + roll(30);
    for (const [c, up] of [[SHADE, 0], [SNOW, -3]] as const) { g.fillStyle = c; g.beginPath(); g.ellipse(x, y + up, rx, rx / 4, 0, 0, Math.PI * 2); g.fill(); }
  }
  for (let i = 0; i < h * 2; i++) r(X + roll(598), y0 + roll(h), 2, 1, i % 3 ? "#FFFFFF" : "#C3D4F0");
  g.restore();
}
/** A trodden way through the snow. */
function trail(r: Parameters<Paint>[1], x: number, y: number, w: number, h: number) {
  r(x, y, w, h, "#D3E0F4");
  for (let j = y + 3, i = 0; j < y + h - 4; j += 9, i++) for (let k = x + 4 + (i % 2) * 6; k < x + w - 5; k += 14) r(k, j, 4, 3, "#B9CCEA");
}

const put = (w: World, img: HTMLCanvasElement, x: number, y: number, deep = 8, fade = false) => w.add(img, X + x, y, [Math.max(6, img.width - 8), deep], fade);
const pine = (w: World, x: number, y: number, tall?: number) => w.add(snowPine(tall), X + x, y, [10, 5], true);
const bare = (w: World, x: number, y: number) => w.add(bareTree(), X + x, y, [8, 5], true);
const candle = (w: World, x: number, y: number) => { w.add(iceLamp(), X + x, y, [10, 4]); w.light(X + x, y - 8, 28); };
const gas = (w: World, x: number, y: number) => { w.add(gasLamp(), X + x, y, [6, 4]); w.light(X + x, y - 34, 48); };
/** A building with a door in the middle of its foot. */
function building(w: World, img: HTMLCanvasElement, x: number, base: number, ja: string, room: string, title: string, romaji: string, note: string) {
  w.add(img, X + x, base, [img.width - 8, 28], true);
  w.door(X + x, base, ja, { room, title, romaji, note });
  w.light(X + x, base - 16, 40);
}
function who(w: World, id: string, look: keyof typeof FOLK_LOOKS, name: string, voice: string, x: number, y: number, lines: Line[], walk?: [number, number]) {
  w.folk({ id: `snow1_${id}`, name, voice, draw: FOLK_LOOKS[look], x: X + x, y, lines, walk: walk && [X + walk[0], X + walk[1]] });
}

/* ── しらゆき こうえん ── */
const festival: Area = {
  name: "Snow Festival Park",
  ja: "しらゆき こうえん",
  box: [X, 0, X + 600, 620],
  go: { x: X + 300, y: 247 },
  letter: { kana: "ゆ", x: X + 34, y: 300 },
  paint(g, r) {
    snowfield(g, r, 0, 620, "#E6EFFB");
    // Far mountains along the top.
    for (const [x, wide, tall] of [[0, 200, 70], [130, 240, 92], [320, 170, 60], [430, 170, 80]]) {
      for (let y = 0; y < tall; y++) { const half = (wide / 2) * ((y + 1) / tall), mid = x + wide / 2; r(X + Math.max(0, mid - half), 92 - tall + y, Math.min(mid + half, 600) - Math.max(0, mid - half), 1, y < tall / 3 ? "#FFFFFF" : "#AFC2EA"); }
    }
    r(X, 92, 600, 5, "#C3D4F0");
    // The frozen skating pond.
    g.fillStyle = INK; g.beginPath(); g.ellipse(X + 150, 122, 92, 22, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = ICE; g.beginPath(); g.ellipse(X + 150, 122, 90, 20, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = WHITE; g.beginPath(); g.ellipse(X + 130, 122, 40, 9, 0, 0, Math.PI * 2); g.ellipse(X + 182, 118, 30, 8, 0.2, 0, Math.PI * 2); g.stroke();
    // Ways trodden to the doors and through the festival.
    trail(r, X + 10, 224, 580, 12); trail(r, X + 286, 260, 28, 360); trail(r, X + 20, 446, 560, 26); trail(r, X + 326, 546, 262, 24); trail(r, X + 20, 586, 250, 20);
    // A round square of packed snow before the ice castle.
    g.fillStyle = "#CFE0F6"; g.beginPath(); g.ellipse(X + 142, 430, 122, 34, 0, 0, Math.PI * 2); g.fill();
  },
  build(w) {
    building(w, snowHouse(100, "#C98A5C", "#D9553A", "#D63A4F", "らーめん"), 66, 224, "ラーメンや", "snow1_ramen", "Ramen shop", "raamen ya", "Buy a ticket at the machine, then hand it in.");
    building(w, tent(78, "#D63A4F", "おでん"), 196, 224, "おでんの テント", "snow1_oden", "Oden tent", "oden no tento", "Fill a plate from the pot, pay and eat.");
    building(w, snowHouse(92, "#B9825A", "#4F7BD9", "#4F7BD9", "そり かしだし"), 430, 224, "そり かしだし", "snow1_sled", "Sled rental", "sori kashidashi", "Rent a sled, ride the hill, bring it back.");
    building(w, snowHouse(92, "#A8704E", "#7657B8", "#7657B8", "こおりの こや"), 542, 224, "こおりの こや", "snow1_ice", "Ice carving hut", "koori no koya", "A paid job: carve what the master asks for.");
    for (const x of [130, 362]) candle(w, x, 228);
    // Behind the houses.
    for (const [x, y] of [[16, 150], [44, 134], [262, 128], [290, 150], [344, 120], [380, 138], [420, 122], [470, 134], [520, 120], [560, 140], [588, 126]]) pine(w, x, y, 40 + (x % 3) * 8);
    bare(w, 318, 132); bare(w, 448, 146); bare(w, 62, 164);
    w.add(snowman(GOLD), X + 250, 160, [18, 6]);
    w.sign(X + 358, 280, "ゆきまつりの あんない", "Shirayuki Snow Festival: ice castle on the left, food stalls on the right. Watch your step.");
    // The ice castle: the landmark.
    w.add(iceCastle(), X + 142, 414, [178, 40], true);
    for (const x of [50, 142, 232]) w.light(X + x, 380, 58);
    w.sign(X + 248, 440, "こおりの おしろ", "The ice castle. The people of the town build it new every winter.");
    for (const x of [42, 92, 192, 242]) candle(w, x, 432);
    w.add(garland(150), X + 188, 516, undefined, true); w.block(X + 113, 511, X + 119, 516); w.block(X + 257, 511, X + 263, 516);
    // Ice works on show.
    [0, 1, 2].forEach((k) => put(w, iceWork(k), 70 + k * 74, 562, 10));
    w.sign(X + 260, 566, "こおりの さくひん", "Ice works: a swan, a fish and a bear.");
    // The great snow cat.
    w.add(snowCat(), X + 456, 420, [70, 26], true);
    w.light(X + 456, 380, 60);
    w.sign(X + 510, 428, "おおきな ゆきねこ", "A giant snow cat. Its scarf alone is longer than a bus.");
    for (const x of [400, 514]) candle(w, x, 418);
    put(w, snowman(), 362, 388, 6); put(w, snowman(BLUE), 560, 392, 6); put(w, snowman("#7657B8"), 546, 412, 6);
    // The row of hot food stalls.
    for (const [x, colour, name] of [[372, "#F5B85A", "やきいも"], [456, "#4F7BD9", "あまざけ"], [540, "#D9553A", "とうもろこし"]] as const) { w.add(tent(72, colour, name), X + x, 536, [66, 22], true); w.light(X + x, 512, 36); }
    w.sign(X + 330, 540, "やたい", "Hot stalls: roast sweet potato, warm sweet rice drink and grilled corn.");
    w.add(garland(220), X + 456, 478, undefined, true); w.block(X + 346, 473, X + 352, 478); w.block(X + 562, 473, X + 568, 478);
    for (const x of [370, 448]) put(w, bench(), x, 602, 6);
    put(w, crates(), 544, 604, 10);
    // Edges of the park.
    for (const [x, y] of [[18, 360], [20, 520], [584, 300], [586, 470], [24, 612], [588, 606]]) pine(w, x, y);
    for (const [x, y] of [[250, 320], [350, 330], [566, 340], [264, 600], [330, 612]]) bare(w, x, y);
    for (const y of [330, 470, 598]) { candle(w, 274, y); candle(w, 326, y); }
    w.person("host-mountain", "Skater", X + 150, 156, [["スケート、めっちゃ たのしい！", "Sukeeto, meccha tanoshii!", "Skating's super fun!"]], [X + 90, X + 220]);
    w.person("tourist", "Visitor", X + 190, 456, [["こおりの おしろ、すごくない？", "Koori no oshiro, sugokunai?", "Isn't the ice castle amazing?"]], [X + 40, X + 260]);
    who(w, "guide", "guide", "あんないの はるな", "20代前半の元気な女性の会場案内係。高めの明るい声で、はきはきと早口ぎみに呼びかける", 340, 292, [
      ["ようこそ、ゆきまつりへ！", "Youkoso, yuki matsuri e!", "Welcome to the snow festival!"],
      ["こおりの おしろは あちらです。", "Koori no oshiro wa achira desu.", "The ice castle is over there."],
      ["すべりやすいですから、きを つけて くださいね。", "Suberiyasui desu kara, ki o tsukete kudasai ne.", "It's slippery, so please be careful."],
    ]);
    who(w, "kota", "boy", "こうた", "7歳の興奮した男の子。とても高い声で、息をはずませて大きな声で話す", 420, 458, [
      ["みて！ ねこ、なまら でっかい！", "Mite! Neko, namara dekkai!", "Look! That cat's huge!"],
      ["ぼく、そり だーいすき！", "Boku, sori daaisuki!", "I looove sledding!"],
    ], [360, 540]);
    who(w, "carver", "carver", "こおりしの れん", "30代の無口でまじめな男性の氷彫刻家。低めで静かな声、ゆっくり短く区切って話す", 252, 540, [
      ["こおりは すぐ とけちゃうんですよ。", "Koori wa sugu tokechaun desu yo.", "Ice melts in no time, you know."],
      ["よるが いちばん きれいですよ。", "Yoru ga ichiban kirei desu yo.", "It is most beautiful at night."],
      ["ちょっと こや、てつだって くれない？", "Chotto koya, tetsudatte kurenai?", "Could you give me a hand at the hut?"],
    ]);
  },
  rooms: festivalRooms as Record<string, RoomMaker>,
};

/* ── ともしび みなと ── */
const CANAL = { top: 1112, bottom: 1176 };
const BRIDGES = [150, 450];
const port: Area = {
  name: "Lamp Canal Town",
  ja: "ともしび みなと",
  box: [X, 620, X + 600, 1320],
  go: { x: X + 300, y: 1008 },
  letter: { kana: "よ", x: X + 576, y: 1296 },
  paint(g, r) {
    snowfield(g, r, 620, 700, "#E2EBFA");
    // Cobbled streets, swept clear.
    const cobbles = (y: number, h: number) => {
      r(X, y, 600, h, "#A99FB0");
      for (let j = y + 1, row = 0; j < y + h - 4; j += 8, row++) for (let x = X + (row % 2) * 7; x < X + 590; x += 14) r(x, j, 12, 6, (x + j) % 3 ? "#C4BAC6" : "#B6ACBC");
      r(X, y - 3, 600, 4, SNOW); r(X, y + h - 1, 600, 4, SNOW);
    };
    cobbles(806, 40); cobbles(966, 22); cobbles(1032, 74);
    r(X + 272, 640, 56, 350, "#B6ACBC");
    for (let y = 644; y < 984; y += 10) { r(X + 274, y, 12, 8, "#C4BAC6"); r(X + 314, y + 4, 12, 8, "#C4BAC6"); }
    // The canal between stone quays.
    r(X, CANAL.top - 8, 600, 8, "#75645C"); r(X, CANAL.top, 600, CANAL.bottom - CANAL.top, "#3D5FB0"); r(X, CANAL.top + 10, 600, CANAL.bottom - CANAL.top - 10, BLUE); r(X, CANAL.bottom, 600, 8, "#75645C");
    for (let x = X; x < X + 600; x += 18) { r(x, CANAL.top - 8, 1, 8, INK); r(x + 9, CANAL.bottom, 1, 8, INK); }
    for (let i = 0; i < 90; i++) r(X + (i * 89) % 590, CANAL.top + 12 + (i * 17) % 46, 8, 1, i % 5 ? "#9DB9F2" : "#FFD98A");
    for (const [x, y, s] of [[40, 1130, 9], [236, 1160, 6], [344, 1126, 7], [560, 1158, 10]]) { g.fillStyle = SNOW; g.beginPath(); g.ellipse(X + x, y, s, s / 2.4, 0, 0, Math.PI * 2); g.fill(); }
    // Stone bridges.
    for (const b of BRIDGES) {
      r(X + b - 23, CANAL.top - 12, 46, CANAL.bottom - CANAL.top + 24, INK);
      r(X + b - 22, CANAL.top - 11, 44, CANAL.bottom - CANAL.top + 22, STONE);
      for (let y = CANAL.top - 9; y < CANAL.bottom + 8; y += 8) r(X + b - 15, y, 30, 6, "#D8D0DA");
      for (const side of [-22, 16]) { r(X + b + side, CANAL.top - 11, 6, CANAL.bottom - CANAL.top + 22, BRICK); for (let y = CANAL.top - 8; y < CANAL.bottom + 8; y += 8) r(X + b + side, y, 6, 1, DARK_BRICK); r(X + b + side, CANAL.top - 11, 2, CANAL.bottom - CANAL.top + 22, SNOW); }
    }
    r(X + 10, 1246, 580, 24, "#A99FB0"); for (let x = X + 12; x < X + 584; x += 14) r(x, 1250, 12, 16, "#C4BAC6");
  },
  build(w) {
    let from = X;
    for (const b of BRIDGES) { w.block(from, CANAL.top, X + b - 15, CANAL.bottom); from = X + b + 15; }
    w.block(from, CANAL.top, X + 600, CANAL.bottom);
    const store = (x: number, base: number, wide: number, tall: number, sign = "") => w.add(warehouse(wide, tall, sign), X + x, base, [wide - 8, 28], true);
    // The back row of warehouses, and the street in front of them.
    store(46, 800, 88, 84, "そうこ 一"); store(140, 800, 92, 92); store(232, 796, 68, 78); store(372, 798, 80, 86); store(462, 800, 92, 96, "こめ"); store(556, 800, 84, 80, "そうこ 二");
    for (const x of [14, 100, 190, 262, 340, 420, 510, 586]) gas(w, x, 846);
    // The square with the steam clock.
    w.add(steamClock(), X + 362, 920, [34, 12], true);
    w.light(X + 362, 850, 56);
    w.sign(X + 398, 924, "ゆげどけい", "A steam clock. It lets out a puff of steam to tell the hour.");
    w.add(bench(), X + 440, 916, [28, 6]); w.add(bench(), X + 220, 916, [28, 6]);
    w.add(barrels(), X + 40, 898, [42, 12]); w.add(crates(), X + 92, 896, [36, 12]); w.add(crates(), X + 560, 904, [36, 12]);
    bare(w, 150, 920); bare(w, 510, 922); pine(w, 20, 960); pine(w, 586, 958);
    // The shops, facing the long road.
    building(w, warehouse(104, 86, "ガラス こうぼう", true), 64, 972, "ガラスの みせ", "snow1_glass", "Glass shop", "garasu no mise", "Glass things, and glass blowing.");
    building(w, warehouse(100, 92, "オルゴール", true), 200, 972, "オルゴールの みせ", "snow1_orgel", "Music box shop", "orugooru no mise", "Listen, then make your own music box.");
    building(w, warehouse(136, 90, "かいさん いちば", true), 412, 972, "かいさん いちば", "snow1_market", "Seafood market", "kaisan ichiba", "Crabs, scallops and fish from the morning boats.");
    building(w, snowHouse(96, "#C98A5C", "#4F7BD9", "#4F7BD9", "かいせんどん"), 540, 972, "かいせんどんの みせ", "snow1_don", "Seafood bowl shop", "kaisendon no mise", "Choose your own toppings.");
    for (const x of [134, 262, 336, 488]) gas(w, x, 978);
    // The quay below the road.
    for (const x of [24, 108, 200, 250, 350, 400, 500, 576]) gas(w, x, 1100);
    w.add(fishStall(), X + 368, 1076, [56, 14], true); w.add(fishStall(), X + 540, 1076, [56, 14], true);
    w.add(barrels(), X + 62, 1072, [42, 12]); w.add(crates(), X + 232, 1070, [36, 12]); w.add(bench(), X + 108, 1080, [28, 6]); w.add(bench(), X + 500, 1090, [28, 6]);
    w.add(snowman(CORAL), X + 190, 1060, [18, 6]);
    // Boats on the canal.
    w.add(boat(), X + 300, 1172, undefined, false, true);
    w.add(boat("#4F7BD9"), X + 60, 1168, undefined, false, true);
    w.add(boat("#7657B8"), X + 546, 1170, undefined, false, true);
    // The far bank.
    for (const [x, wide, tall] of [[44, 80, 70], [226, 90, 68], [318, 86, 74], [528, 84, 68]]) w.add(warehouse(wide, tall), X + x, 1242, [wide - 8, 26], true);
    for (const x of [108, 190, 386, 480]) gas(w, x, 1248);
    for (const x of [16, 92, 150, 210, 276, 350, 430, 500]) pine(w, x, 1310 - (x % 3) * 5, 40);
    w.add(crates(), X + 580, 1244, [30, 10]); w.add(barrels(), X + 124, 1228, [42, 12]);
    w.sign(X + 334, 1052, "ともしび みなと", "Lamp Harbour: boats once brought goods up this canal to the brick warehouses.");
    w.sign(X + 180, 1204, "うんが", "The canal. The gas lamps along it are lit in the evening.");
    who(w, "gen", "fisher", "りょうしの げんさん", "70代の無骨な漁師のおじいさん。低くしわがれた太い声で、ぶっきらぼうにゆっくり話す", 100, 1046, [
      ["うう、きょうは しばれるなあ。", "Uu, kyou wa shibareru naa.", "Brr, it's freezing today."],
      ["あさの さかなは なまら うまいぞ。", "Asa no sakana wa namara umai zo.", "Morning fish is good, I tell you."],
      ["いちばに いって みな。", "Ichiba ni itte mina.", "Go and see the market."],
    ], [60, 180]);
    who(w, "lamp", "lamp", "ランプがかりの ふみ", "50代の穏やかな女性の点灯係。落ち着いた低めの声で、ささやくように丁寧に話す", 372, 1040, [
      ["もうすぐ あかりを つけますよ。", "Mousugu akari o tsukemasu yo.", "I'll be lighting the lamps soon."],
      ["しばれる よるは しずかですねえ。", "Shibareru yoru wa shizuka desu nee.", "Freezing nights are so quiet."],
    ], [340, 520]);
    w.person("painter", "Painter", X + 250, 828, [["この れんがの いろ、すきだなあ。", "Kono renga no iro, suki da naa.", "I love the colour of these bricks."]]);
    w.person("tourist", "Traveller", X + 420, 830, [["オルゴール、かっちゃった。", "Orugooru, kacchatta.", "I went and bought a music box."]], [X + 330, X + 560]);
    w.person("fisher", "Boatman", X + 250, 1262, [["ふね、のるべ？", "Fune, noru be?", "Going on the boat?"]], [X + 200, X + 420]);
  },
  rooms: portRooms,
};

export const areas: Area[] = [festival, port];
