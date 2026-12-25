/** Snow Country, east column: the flower and dairy hill above, the ski and hot spring village below. */
import { INK, STONE, WHITE, WOOD, make, type Draw } from "../rooms/api";
import type { Area, World } from "./api";
import { oval, start, steam } from "./east2-art";
import {
  DEEP, SHADE, SNOW, bale, barn, bench, bigSign, cabin, chair, cheeseHouse, cow, fence, genArt, iceShop, koharuArt, lamp, lanternString,
  liftTower, loadWords, milkCans, pine, rinArt, skier, skis, snowman, sumireArt, tetsuArt,
} from "./snow2-art";
import { rooms as farm } from "./snow2-farm";
import { rooms as village } from "./snow2-village";

const X0 = 4400;

/* ── Ground ── */
function snow(g: CanvasRenderingContext2D, r: Draw, y: number, h: number, seed: number) {
  r(X0, y, 600, h, SNOW);
  let n = seed;
  const rand = () => (n = (n * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 70; i++) oval(g, X0 + 20 + rand() * 560, y + 10 + rand() * (h - 20), 10 + rand() * 22, 3 + rand() * 6, "#E8EEFD");
  for (let i = 0; i < 1500; i++) r(X0 + (rand() * 598 | 0), y + (rand() * (h - 2) | 0), 2, 1, rand() > 0.6 ? DEEP : rand() > 0.5 ? SHADE : WHITE);
  return rand;
}
/** A path of trodden snow. */
function trail(r: Draw, rand: () => number, x: number, y: number, w: number, h: number) {
  r(x, y, w, h, SHADE);
  for (let i = 0; i < (w * h) / 60; i++) r(x + (rand() * (w - 3) | 0), y + (rand() * (h - 2) | 0), 3, 2, rand() > 0.5 ? DEEP : "#E8EEFD");
}
/** Rows of flowers coming through the snow. */
function rows(g: CanvasRenderingContext2D, r: Draw, rand: () => number, x: number, y: number, w: number, colours: [string, string][]) {
  colours.forEach(([petal, dark], j) => {
    const at = y + j * 16;
    r(x - 3, at + 7, w + 6, 6, "#C9B8D8");
    for (let i = x; i < x + w - 4; i += 6) {
      const lift = rand() * 3 | 0;
      r(i + 2, at + 4, 1, 6, "#7A5A78");
      r(i, at + lift, 5, 6, dark); r(i + 1, at + lift - 1, 3, 5, petal); r(i + 2, at + lift - 2, 1, 2, WHITE);
    }
  });
  for (let i = 0; i < colours.length * 2; i++) oval(g, x + 10 + rand() * (w - 20), y + 8 + rand() * (colours.length * 16 - 12), 9 + rand() * 12, 3 + rand() * 3, SNOW);
}
const LAV: [string, string] = ["#A98BEB", "#7657B8"], ROSE: [string, string] = ["#FFC2CF", "#F291A8"], SUN: [string, string] = ["#FFD98A", "#C97F1E"], FIRE: [string, string] = ["#FF9A80", "#D9553A"];

/* ── Top: the flower and dairy hill ── */
function paintHill(g: CanvasRenderingContext2D, r: Draw) {
  const rand = snow(g, r, 0, 620, 41);
  // Mountains along the top, and soft hills.
  r(X0, 0, 600, 44, "#B4C6EE");
  for (const [cx, h, w] of [[60, 56, 100], [190, 40, 90], [330, 60, 120], [470, 44, 90], [570, 54, 80]]) {
    for (let y = 0; y < h; y++) { const half = Math.min((y * w) / h, cx, 600 - cx); r(X0 + cx - half, y + 6, half * 2, 1, y < h * 0.35 ? WHITE : y % 11 < 3 ? "#8FA6DC" : "#A2B6E8"); }
  }
  for (const [cx, y, rx] of [[90, 74, 120], [300, 80, 150], [500, 72, 130]]) { oval(g, X0 + Math.min(Math.max(cx, rx), 600 - rx), y, rx, 24, SHADE); oval(g, X0 + Math.min(Math.max(cx, rx), 600 - rx), y + 4, rx - 4, 22, SNOW); }
  rows(g, r, rand, X0 + 140, 108, 134, [LAV, LAV, ROSE, LAV, SUN, LAV]);
  rows(g, r, rand, X0 + 18, 380, 250, [LAV, LAV, ROSE, SUN, LAV, LAV, FIRE, ROSE, LAV, LAV, SUN]);
  trail(r, rand, X0 + 8, 216, 580, 18);
  trail(r, rand, X0 + 8, 340, 278, 30);
  trail(r, rand, X0 + 314, 340, 272, 30);
  trail(r, rand, X0 + 270, 370, 16, 200);
  trail(r, rand, X0 + 314, 370, 16, 200);
  trail(r, rand, X0 + 8, 564, 584, 22);
  // The cows' yard: trodden and strewn with straw.
  r(X0 + 344, 390, 232, 164, "#E8E0EC");
  for (let i = 0; i < 260; i++) r(X0 + 348 + (rand() * 220 | 0), 394 + (rand() * 156 | 0), 4, 1, rand() > 0.5 ? "#E8C468" : "#C9B2A4");
}
function buildHill(w: World) {
  const at = (img: HTMLCanvasElement, x: number, y: number, block?: [number, number], fade?: boolean) => w.add(img, X0 + x, y, block, fade);
  const door = (x: number, y: number, ja: string, room: string, title: string, romaji: string, note: string) => w.door(X0 + x, y, ja, { room: `snow2-${room}`, title, romaji, note });
  const trees: [number, number, number][] = [[20, 84, 1], [52, 96, 1.2], [104, 80, 0.9], [284, 96, 1], [308, 84, 0.8], [588, 96, 1.1], [24, 364, 1], [146, 312, 1.2], [172, 334, 0.9], [216, 318, 1], [246, 336, 1.1], [352, 322, 1], [384, 334, 0.8], [588, 330, 1], [18, 610, 1.2], [70, 604, 1], [118, 614, 0.9], [240, 610, 1], [360, 608, 1.1], [420, 600, 0.9], [540, 612, 1.2], [580, 600, 1]];
  for (const [x, y, s] of trees) at(pine(s), x, y, [10, 6], true);

  // The dairy barn, the landmark of the hill.
  at(barn(), 444, 206, [168, 40], true); door(424, 206, "まきば の うしごや", "barn", "Dairy barn", "makiba no ushigoya", "Help with the cows and earn pocket money."); w.light(X0 + 424, 190, 46);
  at(milkCans(), 334, 208, [22, 8]); at(bale(), 560, 208, [18, 8]); at(bale(), 578, 214, [18, 8]); at(bale(), 569, 198);
  at(cow(), 560, 150, [28, 10]); at(cow(true, true), 334, 140, [22, 8]);
  at(cabin(92, 40, 36, "はなの いえ", { roofColour: "#7657B8", chimney: true }), 80, 208, [92, 30], true); door(80, 208, "はなの いえ", "flower", "Flower house", "hana no ie", "Dried lavender, scent bags and souvenirs."); w.light(X0 + 80, 192, 40);
  at(bigSign("ゆきはな の おか"), 204, 214, [90, 6]);
  w.sign(X0 + 262, 228, "はなばたけ", "Flower fields. Lavender and other flowers stand in rows, with snow on top.");

  at(iceShop(), 88, 340, [106, 30], true); door(88, 340, "アイス の みせ", "ice", "Ice cream shop", "aisu no mise", "Soft ice cream made with the farm's milk."); w.light(X0 + 88, 326, 44);
  at(cheeseHouse(), 492, 340, [110, 30], true); door(492, 340, "チーズ こうぼう", "cheese", "Cheese workshop", "chiizu koubou", "Make a cheese, step by step."); w.light(X0 + 492, 326, 44);
  at(bench(), 190, 360, [26, 7]); at(bench(), 410, 360, [26, 7]); at(snowman(), 250, 362, [14, 8]); at(milkCans(), 562, 352, [22, 8]);

  // The yard: a fence all round, cows inside.
  w.block(X0 + 340, 386, X0 + 580, 556);
  for (const x of [404, 516]) { at(fence(128), x, 394); at(fence(128), x, 560); }
  for (let y = 420; y < 560; y += 26) for (const x of [342, 578]) at(make(7, 24, (_, r) => { r(0, 3, 7, 21, INK); r(1, 4, 5, 19, WOOD); r(0, 0, 7, 5, SNOW); }), x, y);
  for (const [x, y, flip, calf] of [[388, 436, 0, 0], [476, 424, 1, 0], [534, 470, 1, 0], [414, 500, 0, 0], [500, 532, 0, 1], [368, 540, 1, 1]]) at(cow(!!flip, !!calf), x, y);
  at(bale(), 452, 470); at(bale(), 552, 540); at(milkCans(), 366, 410);
  w.sign(X0 + 330, 470, "うし", "Cows. Please do not give them food.");

  for (const [x, y] of [[262, 214], [336, 232], [270, 340], [330, 340], [22, 362], [270, 476], [330, 560], [270, 584], [576, 584]]) { at(lamp(), x, y, [6, 4]); w.light(X0 + x, y - 26, 40); }

  w.folk({ id: "snow2-gen", name: "Gen", x: X0 + 356, y: 226, draw: genArt, voice: "70代の酪農家のおじいさん。とても低くて太い、しゃがれた声。ゆっくり、ぶっきらぼうだけど温かい話し方", lines: [
    ["おはよう。うしは もう おきて いるよ。", "Ohayou. Ushi wa mou okite iru yo.", "Morning. The cows are already up."],
    ["さむい ひの ぎゅうにゅうは なまら うまいぞ。", "Samui hi no gyuunyuu wa namara umai zo.", "Milk is good on a cold day."],
    ["うしごやで てつだって くれないか。", "Ushigoya de tetsudatte kurenai ka.", "Won't you help me in the barn?"],
  ] });
  w.folk({ id: "snow2-sumire", name: "Sumire", x: X0 + 126, y: 370, walk: [X0 + 30, X0 + 260], draw: sumireArt, voice: "60代の花畑の女性。高めで細く、上品でとてもゆったりした声。語尾をやわらかくのばす", lines: [
    ["なつは ここが むらさきに なるんですよ。", "Natsu wa koko ga murasaki ni narun desu yo.", "In summer this turns all purple."],
    ["ラベンダー、いい においっしょ。", "Rabendaa, ii nioi ssho.", "Lavender smells nice, doesn't it?"],
  ] });
  w.person("nami", "Visitor", X0 + 150, 362, [["ふゆの アイスも おいしいよね。", "Fuyu no aisu mo oishii yo ne.", "Ice cream's good in winter too, right?"]]);
  w.person("linh", "Linh", X0 + 450, 366, [["この チーズ、おいしいね！", "Kono chiizu, oishii ne!", "This cheese is good!"]], [X0 + 340, X0 + 560]);
  w.person("mei", "Mei", X0 + 180, 576, [["うし、いっぱい いるねえ。", "Ushi, ippai iru nee.", "Look at all the cows."]], [X0 + 40, X0 + 560]);
}

/* ── Bottom: the ski and hot spring village ── */
const SKI = { x0: 16, x1: 262, y0: 640, y1: 832 };
function paintVillage(g: CanvasRenderingContext2D, r: Draw) {
  const rand = snow(g, r, 620, 700, 97);
  // The ski slope: a white shoulder of mountain with tracks and flags.
  const s = SKI;
  for (let y = s.y0; y < s.y1; y++) {
    const half = 46 + ((y - s.y0) / (s.y1 - s.y0)) * 77, mid = X0 + (s.x0 + s.x1) / 2;
    r(mid - half - 3, y, half * 2 + 6, 1, "#8FA6DC"); r(mid - half, y, half * 2, 1, WHITE); r(mid + half * 0.55, y, half * 0.45, 1, SHADE);
  }
  for (const [cx, amp, wave] of [[92, 22, 26], [158, 28, 31]]) for (let y = s.y0 + 6; y < s.y1; y += 2) { const x = X0 + cx + Math.sin(y / wave) * amp; r(x - 4, y, 2, 2, DEEP); r(x + 3, y, 2, 2, DEEP); }
  for (let y = 668; y < 820; y += 34) for (const [x, c] of [[62, "#D63A4F"], [204, "#4F7BD9"]] as const) { const lean = (832 - y) * 0.12; r(X0 + x + (x < 100 ? lean : -lean), y, 2, 12, INK); r(X0 + x + 2 + (x < 100 ? lean : -lean), y, 7, 5, c); }
  trail(r, rand, X0 + 8, 898, 584, 40);
  trail(r, rand, X0 + 314, 786, 250, 22);
  trail(r, rand, X0 + 314, 956, 272, 26);
  // The ramen alley: warm stones under the lanterns.
  r(X0 + 6, 1112, 588, 46, "#C9B2A4");
  for (let y = 1112, row = 0; y < 1158; y += 9, row++) for (let x = X0 + 6 - (row % 2) * 8; x < X0 + 592; x += 17) { const a = Math.max(x, X0 + 6); r(a, y, Math.min(x + 16, X0 + 594) - a, Math.min(8, 1158 - y), rand() > 0.5 ? "#E4D5CA" : "#D8C5B8"); }
  trail(r, rand, X0 + 286, 1026, 28, 86);
  trail(r, rand, X0 + 286, 1158, 28, 154);
  trail(r, rand, X0 + 8, 1292, 584, 20);
}
function buildVillage(w: World) {
  const at = (img: HTMLCanvasElement, x: number, y: number, block?: [number, number], fade?: boolean) => w.add(img, X0 + x, y, block, fade);
  const flat = (img: HTMLCanvasElement, x: number, y: number) => w.add(img, X0 + x, y, undefined, false, true);
  const door = (x: number, y: number, ja: string, room: string, title: string, romaji: string, note: string) => w.door(X0 + x, y, ja, { room: `snow2-${room}`, title, romaji, note });
  const light = (x: number, y: number, r: number) => w.light(X0 + x, y, r);
  for (const [x, y, s] of [[12, 700, 1], [20, 752, 1.2], [8, 808, 1], [262, 690, 1.1], [276, 736, 0.9], [330, 660, 1.2], [364, 648, 0.9], [470, 664, 1], [504, 650, 1.3], [586, 672, 1.1], [584, 752, 1], [336, 762, 0.8], [506, 778, 1], [584, 980, 0.9], [336, 870, 1.1], [368, 882, 0.8]]) at(pine(s), x, y, [10, 6], true);

  // The slope and its lift.
  w.block(X0 + SKI.x0 + 26, SKI.y0 - 10, X0 + SKI.x1 - 26, SKI.y1 - 4);
  flat(make(150, 190, (_, r) => { for (let i = 0; i < 188; i++) r(Math.round(i * 0.72), 188 - i, 2, 1, INK); }), 190, 834);
  for (const [x, y] of [[132, 812], [186, 744], [236, 676]]) at(liftTower(), x, y);
  for (const [x, y, c] of [[152, 800, "#D63A4F"], [176, 768, "#4F7BD9"], [206, 728, "#F291A8"], [228, 698, "#7657B8"]] as const) flat(chair(c), x, y);
  for (const [x, y, c] of [[104, 700, "#D63A4F"], [78, 760, "#4F7BD9"], [156, 790, "#FFB938"], [120, 828, "#7657B8"]] as const) flat(skier(c), x, y);
  at(cabin(84, 34, 30, "レンタル", { roofColour: "#D9553A" }), 72, 896, [84, 28], true); door(72, 896, "スキー レンタル", "rental", "Ski rental", "sukii rentaru", "Rent skis or a snowboard."); light(72, 880, 40);
  at(cabin(96, 40, 34, "リフト", { roofColour: "#4F7BD9" }), 200, 896, [96, 28], true); door(200, 896, "リフトの のりば", "lift", "Ski lift station", "rifuto no noriba", "Buy a lift ticket and ride up the mountain."); light(200, 880, 46);
  at(skis(), 136, 902, [22, 6]);
  w.sign(X0 + 264, 892, "ゲレンデ", "Gerende, the ski slope. Ride the lift up and ski down.");

  // The log lodge and the hot spring.
  at(cabin(128, 52, 46, "ロッジ", { chimney: true }), 420, 764, [128, 34], true); door(420, 764, "ゆきみ ロッジ", "lodge", "Snow view lodge", "yukimi rojji", "A log lodge with a fireplace. You can stay the night."); light(420, 748, 56);
  flat(steam(24, 40, 7), 472, 690);
  at(cabin(104, 38, 36, "ゆ", { curtain: "#4F7BD9", roofColour: "#4B2A20" }), 520, 896, [104, 30], true); door(520, 896, "ゆきの ゆ", "yu", "Hot spring bath", "yuki no yu", "Wash, soak, then drink cold milk."); light(520, 880, 50);
  for (const [x, y, k] of [[476, 846, 1], [566, 838, 2], [522, 812, 3]]) flat(steam(36, 50, k), x, y);
  // An open footbath in a ring of rocks.
  w.block(X0 + 374, 918, X0 + 456, 952);
  flat(make(92, 46, (g) => { oval(g, 46, 23, 45, 22, INK); oval(g, 46, 23, 43, 20, STONE); oval(g, 46, 24, 34, 14, "#9DD4F2"); for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.28; oval(g, 46 + Math.cos(a) * 39, 22 + Math.sin(a) * 17, 7, 4, i % 2 ? SNOW : STONE); } }), 415, 958);
  flat(steam(70, 40, 4), 415, 946); light(415, 936, 44);
  at(snowman(), 240, 964, [14, 8]); at(snowman(), 262, 970, [14, 8]); at(bench(), 100, 958, [26, 7]); at(bench(), 500, 952, [26, 7]); at(skis(), 30, 966, [22, 6]);
  for (const [x, y] of [[24, 918], [150, 984], [270, 940], [330, 940], [470, 986], [570, 930]]) { at(lamp(), x, y, [6, 4]); light(x, y - 26, 42); }

  // The ramen alley, below the road.
  at(cabin(70, 30, 24, "ぎょうざ", { curtain: "#D63A4F", roofColour: "#9B5A3C" }), 46, 1108, [70, 28], true);
  at(cabin(116, 38, 30, "みそラーメン", { curtain: "#D63A4F", roofColour: "#D9553A", chimney: true }), 150, 1110, [116, 30], true); door(150, 1110, "みそラーメン てつ", "ramen", "Tetsu miso ramen", "miso raamen Tetsu", "Buy a ticket from the machine, then give it at the counter.");
  at(cabin(58, 30, 22, "おでん", { curtain: "#4B2A20" }), 244, 1106, [58, 28], true);
  at(cabin(84, 32, 26, "ラーメン", { curtain: "#4F7BD9", roofColour: "#4B2A20" }), 372, 1108, [84, 28], true);
  at(cabin(76, 30, 24, "やきとり", { curtain: "#7657B8", roofColour: "#9B5A3C" }), 464, 1106, [76, 28], true);
  at(cabin(70, 30, 24, "みそや", { curtain: "#D63A4F", roofColour: "#D9553A" }), 548, 1108, [70, 28], true);
  for (const x of [46, 150, 244, 372, 464, 548]) light(x, 1094, 36);
  for (const [x, y, k] of [[196, 1078, 8], [408, 1072, 9], [78, 1076, 10]]) flat(steam(24, 36, k), x, y);
  for (const x of [150, 450]) { flat(lanternString(264), x, 1158); light(x - 70, 1116, 40); light(x, 1120, 40); light(x + 70, 1116, 40); }
  for (const x of [18, 282, 318, 582]) w.block(X0 + x - 2, 1152, X0 + x + 2, 1158);

  // Log cabins at the foot of the village.
  for (const [x, c] of [[76, "#D9553A"], [208, "#4F7BD9"], [396, "#7657B8"], [524, "#4B2A20"]] as const) { at(cabin(96, 36, 36, "", { roofColour: c, chimney: true }), x, 1286, [96, 30], true); light(x - 26, 1270, 30); light(x + 26, 1270, 30); }
  for (const [x, y, s] of [[20, 1212, 1], [142, 1204, 1.2], [272, 1246, 0.9], [330, 1220, 1.1], [462, 1206, 0.9], [584, 1224, 1.2]]) at(pine(s), x, y, [10, 6], true);
  at(snowman(), 140, 1292, [14, 8]); at(snowman(), 462, 1296, [14, 8]); at(bale(), 276, 1288, [18, 8]);
  for (const x of [270, 330]) { at(lamp(), x, 1190, [6, 4]); light(x, 1164, 42); }
  w.sign(X0 + 332, 1062, "ラーメン よこちょう", "Ramen alley. Small shops stand side by side. Miso ramen is warm on a cold night.");

  w.folk({ id: "snow2-rin", name: "Rin", x: X0 + 168, y: 924, draw: rinArt, voice: "20代後半の女性スキーインストラクター。低めで澄んだ、きびきびしてかっこいい声。はっきり短く話す", lines: [
    ["こんにちは。スキーは はじめてですか。", "Konnichiwa. Sukii wa hajimete desu ka.", "Hello. Is it your first time skiing?"],
    ["まえを みて、ゆっくり すべりましょう。", "Mae o mite, yukkuri suberimashou.", "Look ahead and let's ski slowly."],
    ["リフトから おりる とき、きを つけて。", "Rifuto kara oriru toki, ki o tsukete.", "Be careful when you get off the lift."],
  ] });
  w.folk({ id: "snow2-koharu", name: "Koharu", x: X0 + 90, y: 926, walk: [X0 + 30, X0 + 260], draw: koharuArt, voice: "7歳の元気な女の子。とても高くて弾んだ子どもの声。早口で楽しそう", lines: [
    ["ねえねえ、いっしょに すべるべ！", "Nee nee, issho ni suberu be!", "Hey, hey, let's ski together!"],
    ["この ゆきだるま、わたしが つくったんだよ！", "Kono yukidaruma, watashi ga tsukuttan da yo!", "I made this snowman!"],
  ] });
  w.folk({ id: "snow2-tetsu", name: "Tetsu", x: X0 + 196, y: 1134, draw: tetsuArt, voice: "30代の体格のいいラーメン屋の男性。大きくて威勢のいい、少し鼻にかかった声。勢いよく話す", lines: [
    ["へい、いらっしゃい！ みそラーメン、なまら あついよ！", "Hei, irasshai! Miso raamen, namara atsui yo!", "Hey, welcome! Hot miso ramen!"],
    ["スープは あさから つくって いるんだ。", "Suupu wa asa kara tsukutte irun da.", "I have been making the soup since morning."],
    ["さむい ひは ラーメンに かぎるね！", "Samui hi wa raamen ni kagiru ne!", "On a cold day nothing beats ramen!"],
  ] });
  w.person("matsuda", "Old man", X0 + 486, 924, [["ふろあがりは やっぱり ぎゅうにゅうだべ。", "Furoagari wa yappari gyuunyuu da be.", "Nothing like milk after a bath."]]);
  w.person("monk", "Bather", X0 + 348, 934, [["あー、あし あったかい。", "Aa, ashi attakai.", "Ahh, my feet are so warm."]]);
  w.person("yui", "Yui", X0 + 344, 1138, [["どの みせに する？", "Dono mise ni suru?", "Which place shall we pick?"]], [X0 + 30, X0 + 570]);
  w.person("fujita", "Skier", X0 + 420, 814, [["ロッジの だんろ、いいですよ。", "Rojji no danro, ii desu yo.", "The fireplace at the lodge is lovely."]], [X0 + 340, X0 + 560]);
}

export const areas: Area[] = [
  {
    name: "Snowflower Hill", ja: "ゆきはな の おか", box: [X0, 0, X0 + 600, 620], go: { x: X0 + 300, y: 247 },
    letter: { kana: "き", x: X0 + 556, y: 366 },
    paint: paintHill, build: buildHill, rooms: farm,
  },
  {
    name: "Ski Spa Village", ja: "ゆきみ おんせん むら", box: [X0, 620, X0 + 600, 1320], go: { x: X0 + 300, y: 1008 },
    letter: { kana: "み", x: X0 + 146, y: 1246 },
    paint: paintVillage, build: (w) => { buildVillage(w); loadWords(); start(); }, rooms: village,
  },
];
