/** Coral Isles, east side: the Shiosai market street to the north and Whale Cape to the south. All names are made up. */
import type { Area, World } from "./api";
import { COCOA, CORAL, DARK_WOOD, DEEP_PINK, GOLD, PINK, WHITE, WOOD, art, type Draw } from "../rooms/api";
import { oval } from "../rooms/places-kit";
import { streetLamp, parasol } from "@/lib/street/town-art";
import { vending, postbox } from "@/lib/street/scenery";
import { aquarium, arch, bench, boat, capeLighthouse, drawFumi, drawGen, drawKai, drawMio, drawNagi, flags, hibiscus, home, marketGate, marketWing, post, rock, stall, whaleStatue } from "./isle2-art";
import { SAND, SAND_DOT, SEA, SEA_DEEP, SEA_PALE, TILE, TILE_DARK, TILE_LIGHT } from "./isle2-kit";
import { topRooms } from "./isle2-rooms-top";
import { capeRooms } from "./isle2-rooms-cape";

const X = 6800;
const SHORE = 1192;
const PIER = { x0: 6874, x1: 6910, end: 1270 };
/** The point of land that the lighthouse stands on. */
const CAPE = { x0: 7206, end: 1276 };

function sand(r: Draw, y0: number, y1: number) {
  r(X, y0, 600, y1 - y0, SAND);
  for (let i = 0; i < (y1 - y0) * 4; i++) r(X + ((i * 193) % 598), y0 + ((i * 89 + (i >> 3)) % (y1 - y0 - 1)), 2, 1, i % 3 ? SAND_DOT : WHITE);
}
/** A lane of pale coral stone. */
function lane(r: Draw, x: number, y: number, w: number, h: number) {
  r(x, y - 1, w, h + 2, "#E4BFA8"); r(x, y, w, h, "#F6DFCB");
  for (let row = 0; row < h; row += 10) for (let i = (row / 10) % 2 ? 9 : 0; i < w - 4; i += 18) { r(x + i, y + row, 1, Math.min(9, h - row), "#E4BFA8"); r(x + i, y + row, Math.min(17, w - i), 1, "#FFEEDD"); }
}
/** Small things lying on the sand: shells, starfish and flowers. */
function scatter(r: Draw, x0: number, y0: number, w: number, h: number, many: number) {
  for (let i = 0; i < many; i++) {
    const x = x0 + ((i * 131 + 17) % w), y = y0 + ((i * 71 + (i >> 2) * 13) % h), k = i % 5;
    if (k === 0) { r(x, y, 5, 3, PINK); r(x + 1, y - 1, 3, 1, PINK); r(x + 2, y, 1, 3, DEEP_PINK); }
    else if (k === 1) { r(x + 2, y - 2, 1, 6, CORAL); r(x, y, 5, 1, CORAL); r(x, y + 3, 1, 1, CORAL); r(x + 4, y + 3, 1, 1, CORAL); }
    else { r(x, y, 3, 3, k === 2 ? CORAL : k === 3 ? "#A98BEB" : GOLD); r(x + 1, y + 1, 1, 1, WHITE); r(x + 1, y + 3, 1, 2, "#8D70D6"); }
  }
}

function paintMarket(r: Draw) {
  sand(r, 0, 620);
  // The sea behind the market, with its white edge.
  r(X, 0, 600, 34, SEA); r(X, 0, 600, 14, SEA_DEEP); for (let x = X + 4; x < X + 590; x += 23) r(x, 16 + (x % 11), 10, 1, SEA_PALE);
  r(X, 34, 600, 4, WHITE); r(X, 38, 600, 3, SAND_DOT);
  // The market floor.
  lane(r, X + 8, 122, 584, 108);
  lane(r, X, 392, 600, 36);
  lane(r, X, 556, 600, 34);
  lane(r, X + 286, 258, 28, 8);
  scatter(r, X + 8, 268, 270, 30, 14); scatter(r, X + 322, 268, 270, 30, 14); scatter(r, X + 8, 446, 270, 70, 30); scatter(r, X + 322, 446, 270, 70, 30); scatter(r, X + 8, 598, 580, 20, 18);
}

function paintCape(g: CanvasRenderingContext2D, r: Draw) {
  sand(r, 620, 1320);
  // The square before the aquarium.
  lane(r, X + 12, 902, 270, 84); lane(r, X + 130, 902, 30, 84);
  lane(r, X + 316, 832, 276, 34); lane(r, X + 316, 866, 30, 122);
  scatter(r, X + 8, 640, 270, 100, 30); scatter(r, X + 322, 640, 270, 110, 34); scatter(r, X + 322, 890, 270, 90, 26); scatter(r, X + 8, 1040, 590, 140, 60);
  // The sea.
  r(X, SHORE - 6, 600, 6, "#E8CFA8"); r(X, SHORE, 600, 1320 - SHORE, SEA);
  r(X, SHORE, 600, 4, WHITE); r(X, SHORE + 4, 600, 6, SEA_PALE); r(X, 1262, 600, 58, SEA_DEEP);
  for (let i = 0; i < 150; i++) r(X + ((i * 97) % 590), SHORE + 14 + ((i * 37) % 108), 8, 1, i % 4 ? SEA_PALE : WHITE);
  // Coral under the water.
  for (let i = 0; i < 46; i++) oval(g, X + 8 + ((i * 89) % 380), SHORE + 24 + ((i * 29) % 90), 7, 4, i % 3 ? "rgba(255,127,92,.55)" : "rgba(169,139,235,.6)");
  // The cape: rock with a sandy top.
  g.fillStyle = "#A39699"; g.beginPath(); g.moveTo(CAPE.x0 - 14, SHORE - 6); g.lineTo(CAPE.x0 - 2, CAPE.end + 10); g.lineTo(X + 600, CAPE.end + 14); g.lineTo(X + 600, SHORE - 6); g.closePath(); g.fill();
  r(CAPE.x0, SHORE - 6, X + 600 - CAPE.x0, CAPE.end - SHORE + 6, "#EFE2D0");
  for (let x = CAPE.x0 + 4; x < X + 590; x += 13) r(x, CAPE.end + 1, 2, 8, "#857A80");
  r(CAPE.x0, CAPE.end - 2, X + 600 - CAPE.x0, 3, "#C9BCC0"); r(CAPE.x0 - 8, CAPE.end + 11, 210, 3, WHITE);
  lane(r, X + 476, 1196, 28, 60); lane(r, X + 476, 1028, 28, 170);
  // The pier.
  r(PIER.x0, SHORE - 30, PIER.x1 - PIER.x0, PIER.end - SHORE + 30, DARK_WOOD);
  for (let y = SHORE - 29; y < PIER.end - 4; y += 7) { r(PIER.x0 + 2, y, PIER.x1 - PIER.x0 - 4, 6, WOOD); r(PIER.x0 + 2, y, PIER.x1 - PIER.x0 - 4, 1, "#D9A875"); }
  r(PIER.x0, PIER.end - 3, PIER.x1 - PIER.x0, 5, COCOA);
}

function buildMarket(w: World) {
  const thing = (img: HTMLCanvasElement, x: number, base: number, bw = 0, bh = 0, fade = false) => w.add(img, x, base, bw ? [bw, bh] : undefined, fade);
  // The covered market: a wing on each side of its gate.
  thing(marketWing(236), 6926, 124, 232, 30, true); thing(marketWing(236), 7274, 124, 232, 30, true);
  thing(marketGate(), 7100, 138, 96, 30, true);
  w.door(7100, 139, "しおさい いちば", { room: "isle2-market", title: "Shiosai Market", romaji: "shiosai ichiba", note: "Buy seafood and have it cooked." });
  for (const x of [6840, 6930, 7010, 7190, 7270, 7360]) w.light(x, 100, 34);
  for (const [x, y] of [[6822, 168], [6962, 148], [7236, 148], [7376, 172]]) thing(stall(2), x, y, 46, 10, true);
  w.sign(7048, 226, "いちば", "The covered market. Seafood, fruit and food.");

  // The street of food and souvenirs.
  const shop = (sign: string, x: number, wide: number, noren: string, room: string, title: string, romaji: string, note: string) =>
    w.house({ style: "shop", wall: "#FFF6E4", roof: TILE, shade: TILE_DARK, light: TILE_LIGHT, noren, sign, wide }, x, 388, { room, title, romaji, note });
  shop("ぶたそば", 6868, 108, "#8F2F20", "isle2-noodle", "Pork noodle shop", "butasoba", "Buy a ticket, then eat.");
  shop("まるあげ", 6996, 96, "#C97F1E", "isle2-dough", "Fried dough balls", "maruage", "Fried while you wait.");
  shop("あおい アイス", 7192, 108, "#2378C4", "isle2-ice", "Blue ice cream", "aoi aisu", "Choose your cone and flavours.");
  shop("おみやげ", 7326, 116, "#7657B8", "isle2-gifts", "Namine souvenirs", "omiyage", "Keepsakes from the islands.");
  thing(arch(), 7100, 336, 0, 0, true); w.block(7072, 329, 7080, 336); w.block(7121, 329, 7129, 336); w.light(7076, 302, 30); w.light(7125, 302, 30);
  const lamp = art(streetLamp());
  for (const x of [6812, 6936, 7058, 7142, 7262, 7388]) { thing(lamp, x, 434, 6, 4); w.light(x, 408, 40); }
  for (const [x, y] of [[6950, 556], [7250, 556]]) thing(flags(110), x, y - 4, 0, 0, true);
  for (const [x, y, k] of [[6946, 530, 0], [7020, 548, 1], [7176, 530, 1], [7248, 548, 0]]) thing(stall(k), x, y, 46, 12, true);
  for (const x of [6852, 7336]) thing(home(), x, 550, 62, 28, true);
  for (const [x, y] of [[6838, 436], [6972, 446], [7232, 446], [7372, 450]]) thing(bench(), x, y + 10, 30, 7);
  for (const [x, y] of [[6806, 300], [7054, 380], [7146, 380], [6904, 552], [7388, 552], [7130, 548], [7062, 550]]) thing(hibiscus(), x, y, 22, 8);
  thing(art(vending()), 7288, 180, 16, 9); w.light(7288, 166, 24);
  thing(art(postbox()), 7128, 232, 10, 6);
  for (const [x, y] of [[6830, 600], [6990, 612], [7210, 608], [7366, 606]]) w.tree(x % 4 ? "maple" : "blossom", x, y);

  w.folk({ id: "isle2-fumi", name: "ふみおばさん", voice: "60代の市場で魚を売るおばさん。大きくてしゃがれた、威勢のいい声。早口で笑いながら話す", draw: drawFumi, x: 6880, y: 182, lines: [
    ["いらっしゃい！ きょうの さかなは おいしいよ。", "Irasshai! Kyou no sakana wa oishii yo.", "Welcome! Today's fish is good."],
    ["あら、かわいい ねこだね。さかなは まだ だめだよ。", "Ara, kawaii neko da ne. Sakana wa mada dame da yo.", "Oh, what a cute cat. No fish for you yet."],
    ["かった さかなは おくで りょうりしましょうねー。", "Katta sakana wa oku de ryouri shimashou nee.", "I'll cook what you buy, just inside."],
  ] });
  w.folk({ id: "isle2-kai", name: "かいくん", voice: "19歳の屋台を手伝う青年。明るくて少し低めの若い声。語尾をのばす、のんびりした人なつっこい話し方", draw: drawKai, x: 6980, y: 414, walk: [6880, 7060], lines: [
    ["まるあげ、あげたてだよー。", "Maruage, agetate da yoo.", "Dough balls, fresh from the oil!"],
    ["ぼくは くろざとうが いちばん すきさー。", "Boku wa kurozatou ga ichiban suki saa.", "I like the brown sugar ones best."],
    ["あついから、きを つけてね。", "Atsui kara, ki o tsukete ne.", "They're hot, so be careful."],
  ] });
  w.person("tourist", "Tourist", 7220, 414, [["あおい アイス、きれい！", "Aoi aisu, kirei!", "Blue ice cream, so pretty!"]], [7150, 7370]);
  w.person("granny", "Island granny", 7190, 206, [["いい てんきで よかったさー。", "Ii tenki de yokatta saa.", "Lucky we got good weather."]], [7150, 7340]);
  w.person("linh", "Linh", 6900, 574, [["おみやげ、なにが いいかな？", "Omiyage, nani ga ii kana?", "What should I get as a souvenir?"]], [6880, 7060]);
}

function buildCape(w: World) {
  const thing = (img: HTMLCanvasElement, x: number, base: number, bw = 0, bh = 0, fade = false) => w.add(img, x, base, bw ? [bw, bh] : undefined, fade);
  // The sea, open only along the pier and the cape.
  w.block(X, SHORE + 4, PIER.x0 + 2, 1320); w.block(PIER.x0, PIER.end, PIER.x1, 1320); w.block(PIER.x1 - 2, SHORE + 4, CAPE.x0, 1320); w.block(CAPE.x0, CAPE.end - 4, X + 600, 1320);

  thing(aquarium(), 6942, 900, 204, 42, true);
  w.door(6942, 901, "すいぞくかん", { room: "isle2-aquarium", title: "Whale Cape Aquarium", romaji: "suizokukan", note: "A whale shark lives here." });
  for (const x of [6860, 7024]) w.light(x, 884, 46);
  thing(whaleStatue(), 7040, 966, 40, 12, true);
  w.sign(6832, 968, "くじらみさき", "Whale Cape. Aquarium, glass boat and lighthouse.");

  w.house({ style: "tiled", wall: "#FFF6E4", roof: TILE, shade: TILE_DARK, light: TILE_LIGHT, noren: DEEP_PINK, sign: "かいがら こうぼう", wide: 112 }, 7196, 830,
    { room: "isle2-shells", title: "Shell workshop", romaji: "kaigara koubou", note: "Make a shell necklace." });
  thing(home(), 7340, 828, 62, 28, true);
  thing(home(), 7176, 960, 62, 28, true); thing(home(), 7300, 952, 62, 28, true);
  thing(stall(0), 7372, 912, 40, 12, true);

  w.house({ style: "hut", wall: "#CDEBFA", roof: TILE, shade: TILE_DARK, light: TILE_LIGHT, noren: "#2378C4", sign: "ふね のりば", wide: 104 }, 6888, 1134,
    { room: "isle2-boat", title: "Glass boat landing", romaji: "fune noriba", note: "Boats with a window in the floor." });
  thing(boat("#D63A4F"), 6944, 1258); thing(boat("#2378C4"), 7030, 1232); thing(boat("#FFB938"), 6836, 1286);
  for (const y of [1210, 1250]) { thing(post(), PIER.x0 + 3, y); thing(post(), PIER.x1 - 3, y); w.light(PIER.x0 + 3, y - 14, 26); }
  for (const [x, y] of [[6990, 1110], [7060, 1160], [7150, 1104], [7360, 1100]]) { thing(art(parasol()), x, y, 6, 4, true); thing(bench(), x + 2, y + 24, 30, 7); }

  thing(capeLighthouse(), 7332, 1244, 30, 16, true);
  w.door(7332, 1245, "とうだい", { room: "isle2-lighthouse", title: "Whale Cape Lighthouse", romaji: "toudai", note: "Fifty steps up, and a view of the sea." });
  w.light(7332, 1142, 90);
  // A white rail round the cape.
  for (let x = CAPE.x0 + 6; x < X + 590; x += 20) thing(post(), x, CAPE.end - 2);
  for (const [x, y] of [[7218, 1206], [7388, 1196], [7126, 1192], [6816, 1190], [7190, 1194]]) thing(rock(), x, y, 28, 8);
  w.sign(7262, 1060, "とうだい", "The lighthouse, at the end of the cape.");

  const lamp = art(streetLamp());
  for (const [x, y] of [[6826, 1048], [6978, 988], [7072, 1060], [7142, 988], [7262, 988], [7372, 1048], [7072, 880], [7130, 700], [7072, 660]]) { thing(lamp, x, y, 6, 4); w.light(x, y - 26, 42); }
  for (const [x, y] of [[6818, 730], [7062, 720], [7134, 760], [7388, 760], [7060, 920], [6822, 920], [7240, 1180], [7000, 1062], [7230, 1056]]) thing(hibiscus(), x, y, 22, 8);
  for (const [x, y] of [[6830, 690], [6900, 668], [6990, 684], [7170, 668], [7240, 700], [7316, 664], [7376, 706], [7196, 1090], [7388, 1040]]) w.tree(x % 3 ? "maple" : "blossom", x, y);
  thing(flags(100), 7210, 682, 0, 0, true);
  thing(art(vending()), 7056, 870, 16, 9); w.light(7056, 856, 24);

  w.folk({ id: "isle2-mio", name: "しいくいんの みお", voice: "20代半ばの水族館の飼育員の女性。澄んだ静かな声。ゆっくり丁寧に、生き物への愛情をこめて話す", draw: drawMio, x: 6990, y: 940, walk: [6850, 7020], lines: [
    ["じんべえざめは とても やさしい さかなです。", "Jinbeezame wa totemo yasashii sakana desu.", "The whale shark is a very gentle fish."],
    ["ごはんの じかんも みて くださいね。", "Gohan no jikan mo mite kudasai ne.", "Please watch at feeding time too."],
  ] });
  w.folk({ id: "isle2-gen", name: "げんじい", voice: "70代後半の灯台守のおじいさん。とても低くて深い声。間をあけて、ぽつりぽつりと話す", draw: drawGen, x: 7276, y: 1232, lines: [
    ["うみを みて ごらん。くじらが くる ことも あるよ。", "Umi o mite goran. Kujira ga kuru koto mo aru yo.", "Look at the sea. Sometimes a whale comes."],
    ["よるは、この ひかりが ふねを まもるんだ。", "Yoru wa, kono hikari ga fune o mamorun da.", "At night this light keeps the boats safe."],
    ["まあ、ゆんたく して いきなさい。", "Maa, yuntaku shite ikinasai.", "Well, stay and have a chat."],
  ] });
  w.folk({ id: "isle2-nagi", name: "なぎちゃん", voice: "7歳の島の女の子。高くて小さい子どもの声。はずむように元気に、少し舌足らずに話す", draw: drawNagi, x: 7040, y: 1078, walk: [6960, 7180], lines: [
    ["ねえねえ、かいがら ひろった！", "Nee nee, kaigara hirotta!", "Hey, hey, I found a shell!"],
    ["わたしね、くじら だいすきなの！", "Watashi ne, kujira daisuki na no!", "I really love whales!"],
    ["ふねの したに さかなが いるさー。", "Fune no shita ni sakana ga iru saa.", "There are fish under the boat, you know."],
  ] });
  w.person("ken", "Ken", 7230, 884, [["みて、ネックレス つくったんだ。", "Mite, nekkuresu tsukuttan da.", "Look, I made a necklace."]], [7150, 7370]);
}

export const areas: Area[] = [
  {
    name: "Shiosai Market", ja: "しおさい いちば", box: [X, 0, X + 600, 620], go: { x: 7100, y: 247 }, letter: { kana: "し", x: 6852, y: 514 },
    paint: (_, r) => paintMarket(r), build: buildMarket, rooms: topRooms,
  },
  {
    name: "Whale Cape", ja: "くじら みさき", box: [X, 620, X + 600, 1320], go: { x: 7100, y: 1008 }, letter: { kana: "く", x: 6856, y: 848 },
    paint: paintCape, build: buildCape, rooms: capeRooms,
  },
];
