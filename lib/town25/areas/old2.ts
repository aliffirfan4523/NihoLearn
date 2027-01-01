/** The merchant side of the Old Capital: Goldstar Castle to the north and Harapeko food street to the south. All names are made up. */
import { lanes } from "../lanes";
import type { Area, World } from "./api";
import { BLUE, COCOA, CORAL, CREAM, DARK_CORAL, DARK_WISTERIA, DARK_WOOD, DEEP_PINK, GOLD, INK, LIGHT_BLUE, LILAC, PINK, RED, STONE, WHITE, WISTERIA, WOOD, art, type Draw } from "../rooms/api";
import { oval } from "../rooms/places-kit";
import { stoneLantern, streetLamp } from "@/lib/street/town-art";
import { vending, postbox } from "@/lib/street/scenery";
import * as A from "./old2-art";
import { castleRooms } from "./old2-castle";
import { foodRooms } from "./old2-food";

const X = 5600, MID = 5900;
/** The pond where the boats go. */
const POND = { x: 5736, y: 456, rx: 112, ry: 56 };
const CANAL = { top: 1208, bottom: 1272 };

/** Trodden earth or paving with specks in it. */
const specks = (r: Draw, x: number, y: number, w: number, h: number, base: string, a: string, b: string) => {
  r(x, y, w, h, base);
  for (let i = 0; i < (w * h) / 90; i++) r(x + ((i * 97) % (w - 2)), y + ((i * 41) % (h - 1)), 2, 1, i % 2 ? a : b);
};

function paintCastle(g: CanvasRenderingContext2D, r: Draw) {
  specks(r, X, 0, 600, 620, "#D6C6FB", "#C6B0F8", "#EEE5FF");
  // The moat, with stone sides, and the castle island inside it.
  r(5612, 16, 576, 218, "#6E6070"); r(5616, 20, 568, 210, BLUE); r(5616, 20, 568, 6, "#3D5FB0");
  for (let i = 0; i < 150; i++) r(5620 + ((i * 101) % 554), 26 + ((i * 37) % 200), 7, 1, i % 3 ? LIGHT_BLUE : "#3D5FB0");
  r(5656, 36, 488, 156, "#A39699");
  for (let x = 5660; x < 6140; x += 14) { r(x, 188, 1, 8, "#6E6070"); r(x + 7, 193, 1, 5, "#6E6070"); }
  r(5656, 196, 488, 2, INK);
  specks(r, 5660, 40, 480, 148, "#F0E6DE", "#D8C5B8", WHITE);
  specks(r, MID - 16, 140, 32, 48, "#C9B2A4", "#E4D5CA", "#A39699");
  // Carp and petals in the water.
  for (const [x, y, c] of [[5634, 100, CORAL], [5640, 122, WHITE], [6160, 90, GOLD], [6158, 150, CORAL], [5700, 212, GOLD], [6080, 216, WHITE]] as const) { r(x, y, 8, 4, c); r(x + 8, y + 1, 3, 2, c); }
  for (let i = 0; i < 70; i++) r(5618 + ((i * 53) % 560), 200 + ((i * 17) % 26), 2, 2, i % 2 ? PINK : WHITE);
  // The front bridge.
  r(MID - 22, 186, 44, 50, DARK_WOOD); for (let y = 188; y < 232; y += 6) r(MID - 18, y, 36, 5, WOOD);
  for (const x of [MID - 22, MID + 18]) { r(x, 186, 4, 50, RED); for (let y = 186; y < 234; y += 15) { r(x - 1, y, 6, 6, INK); r(x, y + 1, 4, 3, GOLD); } }
  // The park: paths, the boat pond and fallen petals.
  lanes(r, [[5626, 372, 262, 20], [5856, 390, 30, 190], [5626, 566, 262, 20]], { edge: "#D8C5B8", base: "#E4D5CA", light: "#F0E6DE", dark: "#D8C5B8", tuft: "#A98BEB" });
  lanes(r, [[5912, 360, 274, 20], [5912, 540, 274, 20], [6150, 380, 22, 160]], { edge: "#D8C5B8", base: "#E4D5CA", light: "#F0E6DE", dark: "#D8C5B8", tuft: "#A98BEB" });
  oval(g, POND.x, POND.y, POND.rx + 7, POND.ry + 7, "#6E6070"); oval(g, POND.x, POND.y, POND.rx + 3, POND.ry + 3, STONE); oval(g, POND.x, POND.y, POND.rx - 2, POND.ry - 2, BLUE); oval(g, POND.x + 10, POND.y + 8, POND.rx - 36, POND.ry - 22, "#3D5FB0");
  for (let i = 0; i < 40; i++) r(POND.x - 80 + ((i * 71) % 160), POND.y - 34 + ((i * 29) % 68), 6, 1, i % 2 ? LIGHT_BLUE : PINK);
  r(5660, 374, 26, 40, DARK_WOOD); for (let y = 376; y < 412; y += 6) r(5663, y, 20, 5, WOOD);
  for (let i = 0; i < 500; i++) { const x = X + 4 + ((i * 89) % 590), y = 262 + ((i * 43) % 354); if (((x - POND.x) / POND.rx) ** 2 + ((y - POND.y) / POND.ry) ** 2 > 1.2) r(x, y, 2, 2, i % 3 ? PINK : DEEP_PINK); }
}

function buildCastle(w: World) {
  const thing = (img: HTMLCanvasElement, x: number, base: number, bw = 0, bh = 0, fade = false) => w.add(img, x, base, bw ? [bw, bh] : undefined, fade);
  const flat = (img: HTMLCanvasElement, x: number, base: number) => w.add(img, x, base, undefined, false, true);
  const lantern = art(stoneLantern()), lamp = art(streetLamp());
  // The moat is open only over the bridge.
  w.block(X, 0, 6200, 40); w.block(X, 40, 5662, 192); w.block(6138, 40, 6200, 192);
  w.block(X, 190, MID - 20, 230); w.block(MID + 20, 190, 6200, 230);
  thing(A.castleKeep(), MID, 140, 148, 36, true);
  w.door(MID, 141, "こがねぼし じょう", { room: "old2-castle", title: "Goldstar Castle", romaji: "koganeboshi jou", note: "Buy a ticket, take off your shoes and climb to the top." });
  w.light(MID - 30, 118, 50); w.light(MID + 30, 118, 50); w.light(MID, 40, 36);
  for (const x of [5704, 6096]) { thing(A.turret(), x, 124, 56, 16, true); w.light(x, 104, 34); }
  for (const x of [5772, 6028]) thing(A.wallTop(72), x, 66, 72, 6);
  for (const [x, c] of [[5862, RED], [5940, DARK_WISTERIA]] as const) thing(A.banner(c), x, 166, 6, 4);
  for (const x of [5862, 5938]) { thing(lantern, x, 186, 8, 4); w.light(x, 177, 28); }
  for (const [x, y] of [[5680, 180], [5748, 168], [6050, 170], [6122, 182]]) w.tree("blossom", x, y);
  w.sign(6000, 180, "こがねぼし じょう", "Goldstar Castle. Please take off your shoes inside.");

  // The park: the boat pond, the tea house and the dress-up house.
  for (const [dy, half] of [[-52, 58], [-34, 92], [-14, 110], [14, 110], [34, 92], [52, 58]]) w.block(POND.x - half, POND.y + Math.min(dy, 0) - (dy > 0 ? 0 : 4), POND.x + half, POND.y + Math.max(dy, 0) + (dy > 0 ? 4 : 0));
  thing(A.boatHut(), 5722, 372, 68, 22, true);
  w.door(5722, 373, "おほり ぶね", { room: "old2-boat", title: "Moat boats", romaji: "ohori bune", note: "A boat ride round the castle moat." });
  w.light(5722, 356, 34);
  flat(A.boat(true), 5694, 462); flat(A.boat(false), 5776, 486); flat(A.boat(false), 5800, 440);
  w.sign(5786, 372, "おほり ぶね", "Moat boats. Wear a life jacket.");
  w.house({ style: "old", wall: "#FFF0E0", roof: "#AE98DC", shade: "#654F9C", light: "#C9B6EF", noren: DARK_CORAL, wide: 100, sign: "うめみ ぢゃや" }, 6010, 358,
    { room: "old2-tea", title: "Plum-view tea house", romaji: "umemi jaya", note: "Sit on a red bench with dumplings and tea." });
  for (const x of [5950, 6110]) { thing(A.redUmbrella(), x, 418, 6, 4, true); thing(A.redSeat(), x + 6, 428, 36, 8); }
  w.house({ style: "shop", wall: "#E4ECFA", roof: "#D9553A", shade: "#8F2F20", light: "#FF7F5C", noren: DARK_WISTERIA, wide: 96, sign: "へんしん かん" }, 6040, 538,
    { room: "old2-costume", title: "Dress-up house", romaji: "henshin kan", note: "Dress as a lord, a princess or a ninja for a photo." });
  for (const x of [5960, 6128]) thing(A.banner(x < 6000 ? CORAL : BLUE), x, 542, 6, 4);
  for (const [x, y] of [[5630, 300], [5820, 300], [5850, 340], [5628, 372], [5940, 300], [6170, 300], [6180, 420], [5940, 496]]) w.tree("blossom", x, y);
  for (const [x, y] of [[5640, 550], [5700, 610], [5760, 546], [5820, 612], [5960, 606], [6030, 590], [6100, 612], [6176, 576]]) w.tree(x % 40 ? "blossom" : "maple", x, y);
  for (const x of [5664, 5740, 5808]) thing(A.redSeat(), x, 566, 36, 8);
  for (const [x, y] of [[5874, 300], [5926, 300], [5874, 470], [5926, 470], [5874, 590], [5926, 590]]) { thing(lamp, x, y, 6, 4); w.light(x, y - 26, 44); }
  for (const [x, y] of [[5846, 392], [5636, 520], [6190, 530]]) { thing(lantern, x, y, 8, 4); w.light(x, y - 9, 28); }
  w.sign(5936, 280, "うめまる こうえん", "Umemaru Park: the castle is north, the food street is south.");

  w.folk({
    id: "old2-guide", name: "げんじいさん", voice: "70代の城の案内係のおじいさん。背筋の伸びた、ゆっくりで丁寧な低めの声。少し誇らしげ",
    draw: () => A.sprite({ hair: "#E4D5CA", top: DARK_WISTERIA, legs: COCOA, vest: GOLD, beard: true }), x: 5856, y: 170,
    lines: [
      ["ようこそ、こがねぼしじょうへ。ゆっくり みて ください。", "Youkoso, Koganeboshi-jou e. Yukkuri mite kudasai.", "Welcome to Goldstar Castle. Take your time."],
      ["やねの うえに きんの さかなが いますよ。", "Yane no ue ni kin no sakana ga imasu yo.", "There are golden fish on the roof."],
      ["なかでは、くつを ぬいで ください。", "Naka de wa, kutsu o nuide kudasai.", "Inside, please take off your shoes."],
    ],
  });
  w.folk({
    id: "old2-ninja", name: "こたろう", voice: "8歳くらいの男の子。高くて元気いっぱい、早口でいたずらっぽい声",
    draw: () => A.sprite({ hair: "#3A2C3C", top: "#4B4470", legs: "#3A2C3C", mask: true, small: true }), x: 5990, y: 566, walk: [5945, 6110],
    lines: [
      ["ぼく、にんじゃ！ みえへんやろ！", "Boku, ninja! Miehen yaro!", "I'm a ninja! You can't see me, can you!"],
      ["へんしんかんで にんじゃに なれるで。", "Henshinkan de ninja ni nareru de.", "You can become a ninja at the dress-up house."],
    ],
  });
  w.person("samurai", "Gatekeeper", 5936, 234, [["はしを わたって、どうぞ。", "Hashi o watatte, douzo.", "Please cross the bridge."]]);
  w.person("granny", "Park granny", 5690, 586, [["まあ、うめが きれいやねえ。", "Maa, ume ga kirei ya nee.", "My, the plum blossoms are lovely."]], [5640, 5850]);
  w.person("tourist", "Visitor", 6120, 462, [["おしろの しゃしん、とっちゃった。", "Oshiro no shashin, tocchatta.", "I got a picture of the castle."]], [5930, 6140]);
}

function paintStreet(g: CanvasRenderingContext2D, r: Draw) {
  specks(r, X, 620, 600, 700, "#E8D3C4", "#D8C0B4", "#F4E4D8");
  // Paving in front of the shops, in big warm squares.
  const paving = (x: number, y: number, w: number, h: number) => {
    r(x, y, w, h, "#D9BBA8");
    for (let j = 0; j < h; j += 12) for (let i = (j / 12) % 2 ? 0 : -10; i < w; i += 20) { const from = Math.max(0, i), to = Math.min(w, i + 19); if (to > from) r(x + from, y + j, to - from, Math.min(11, h - j), (i + j) % 3 ? "#E8CFBE" : "#F0DED0"); }
  };
  paving(X + 8, 782, 584, 34); paving(X + 8, 962, 584, 28); paving(X + 8, 1028, 584, 168);
  paving(MID - 40, 640, 80, 350);
  // Coloured light spilling from the signs.
  for (const [x, y, c] of [[5740, 972, CORAL], [6050, 972, GOLD], [5728, 794, LIGHT_BLUE], [6056, 796, WISTERIA]] as const) { g.globalAlpha = 0.35; oval(g, x, y, 56, 14, c); g.globalAlpha = 1; }
  // The canal, with the lights of the street in it.
  const { top, bottom } = CANAL;
  r(X, top - 6, 600, bottom - top + 12, "#857A80"); r(X, top, 600, bottom - top, "#3D5FB0"); r(X, top, 600, 5, "#2F4E9C");
  for (let i = 0; i < 260; i++) r(X + ((i * 101) % 590), top + 8 + ((i * 47) % (bottom - top - 14)), 7, 1, [CORAL, GOLD, PINK, LIGHT_BLUE, WHITE][i % 5]);
  for (let x = X + 6; x < 6200; x += 20) { r(x, top - 12, 4, 10, DARK_WOOD); } r(X, top - 11, 600, 3, RED);
  specks(r, X, bottom + 6, 600, 1320 - bottom - 6, "#D6C6FB", "#C6B0F8", "#EEE5FF");
}

function buildStreet(w: World) {
  const thing = (img: HTMLCanvasElement, x: number, base: number, bw = 0, bh = 0, fade = false) => w.add(img, x, base, bw ? [bw, bh] : undefined, fade);
  const flat = (img: HTMLCanvasElement, x: number, base: number) => w.add(img, x, base, undefined, false, true);
  const lamp = art(streetLamp());
  w.block(X, CANAL.top - 8, 6200, CANAL.bottom + 8);
  // The arch over the way in.
  w.add(A.streetArch(), MID, 690, undefined, true); w.block(MID - 40, 682, MID - 30, 690); w.block(MID + 30, 682, MID + 40, 690);
  w.light(MID, 644, 44);

  thing(A.kushiShop(), 5728, 780, 108, 30, true);
  w.door(5728, 781, "くしのすけ", { room: "old2-kushi", title: "Kushikatsu counter", romaji: "kushi no suke", note: "Fried skewers. Dip in the sauce only once." });
  thing(A.theatre(), 6062, 780, 140, 34, true);
  w.door(6062, 781, "わらいぼし げきじょう", { room: "old2-theatre", title: "Laughing Star Theatre", romaji: "waraiboshi gekijou", note: "Buy a ticket and see a two-person comedy act." });
  thing(A.takoyakiShop(), 5740, 962, 124, 34, true);
  w.door(5740, 963, "たこぽん", { room: "old2-tako", title: "Takopon takoyaki", romaji: "tako pon", note: "Buy takoyaki, turn your own, or work at the counter." });
  thing(A.okonomiShop(), 6056, 962, 116, 32, true);
  w.door(6056, 963, "じゅうじゅうや", { room: "old2-okono", title: "Okonomiyaki house", romaji: "juujuu ya", note: "Cook your own on the hot plate." });
  w.light(5728, 764, 46); w.light(6062, 750, 70); w.light(5740, 946, 52); w.light(6056, 946, 46);

  // South of the road: the big signs, and a stall or two.
  thing(A.pufferShop(), 5668, 1146, 92, 28, true); thing(A.gyozaShop(), 5800, 1146, 92, 28, true);
  thing(A.crabShop(), 6010, 1146, 104, 28, true);
  for (const [x, ja, note] of [[5732, "ふぐ ぷくや", "Blowfish restaurant. Look at that lantern of a fish!"], [6076, "かに かにまる", "Crab house. The big crab is the sign."]] as const) w.sign(x, 1160, ja, note);
  for (const x of [5668, 5800, 6010]) w.light(x, 1130, 40);
  for (const [x, c, t] of [[5820, RED, "たこやき"], [5848, BLUE, "くしかつ"], [5952, DARK_CORAL, "わらい"], [6180, DARK_WISTERIA, "ぎょうざ"]] as const) { thing(A.nobori(c, t), x, x === 5952 ? 812 : 975, 6, 4); }
  for (const [x, y] of [[5656, 838], [5820, 838], [5990, 838], [6138, 838], [5668, 1054], [6010, 1052], [5800, 1180], [6140, 1180]]) { flat(A.lanternString(84), x, y - 4); w.light(x, y - 20, 40); }
  for (const x of [5622, 5866, 5934, 6178]) for (const y of [720, 894, 1100]) { thing(A.chochin(x % 4 < 2 ? RED : CORAL), x, y, 6, 4); w.light(x, y - 22, 28); }
  thing(art(vending()), 6120, 1130, 16, 9); thing(art(vending()), 6140, 1130, 16, 9); w.light(6130, 1116, 30);
  thing(art(postbox()), 5622, 812, 10, 6);
  for (const x of [5720, 5850, 5952, 6090]) thing(A.redSeat(), x, 1188, 36, 8);
  for (const x of [5640, 5780, 5920, 6060, 6172]) { thing(lamp, x, 1196, 6, 4); w.light(x, 1170, 40); }
  for (const x of [5626, 5700, 5900, 6120, 6178]) w.tree("ginkgo", x, 1300);
  for (const x of [5660, 5860, 6040]) w.tree("wisteria", x, 1306);
  for (const [x, y] of [[5624, 650], [5700, 660], [5790, 652], [5990, 656], [6090, 648], [6176, 660]]) w.tree(x % 4 ? "maple" : "blossom", x, y);
  flat(A.boat(true), 5744, 1256); flat(A.boat(false), 6090, 1252);
  w.sign(5936, 712, "はらぺこ どおり", "Harapeko Street: eat until you drop.");

  w.folk({
    id: "old2-auntie", name: "とみこさん", voice: "60代のたこ焼き屋のおばちゃん。大きくてよく通る少しがらがら声。早口で世話好き、関西ふうの言い方",
    draw: () => A.sprite({ hair: "#7657B8", top: "#F5B85A", legs: COCOA, apron: RED, bun: true }), x: 5796, y: 978,
    lines: [
      ["まいど！ あつあつの たこやき、どうや？", "Maido! Atsuatsu no takoyaki, dou ya?", "Hello there! How about some piping hot takoyaki?"],
      ["あついから、ふうふうして たべてや。", "Atsui kara, fuufuu shite tabete ya.", "It's hot, so blow on it before you eat."],
      ["おおきに！ また きてや。", "Ookini! Mata kite ya.", "Thank you! Come again."],
    ],
  });
  w.folk({
    id: "old2-comic", name: "ぽんすけ", voice: "20代の若手芸人の男性。高めでとにかく明るい、よくしゃべる弾んだ声。大げさな言い方",
    draw: () => A.sprite({ hair: "#C97F1E", top: LIGHT_BLUE, legs: "#4B4470", spikes: true, bow: RED }), x: 6004, y: 800, walk: [5950, 6150],
    lines: [
      ["いらっしゃい、いらっしゃい！ おもろいで！", "Irasshai, irasshai! Omoroi de!", "Come in, come in! It's really funny!"],
      ["ふとんが ふっとんだ！ ……わらってや！", "Futon ga futtonda! ...Waratte ya!", "The futon flew off! ...Come on, laugh!"],
      ["きょうの まんざい、みて いかへん？", "Kyou no manzai, mite ikahen?", "Won't you watch today's comedy act?"],
    ],
  });
  w.person("chef", "Cook", 5700, 800, [["くしかつは にどづけ きんしやで。", "Kushikatsu wa nidozuke kinshi ya de.", "No double dipping with kushikatsu."]]);
  w.person("student", "Student", 5760, 1042, [["うわ、ぜんぶ めっちゃ うまそうやん！", "Uwa, zenbu meccha umasou yan!", "Ooh, it all looks so good!"]], [5630, 5870]);
  w.person("tourist", "Traveller", 6080, 1040, [["あの かに、おおきいですね！", "Ano kani, ookii desu ne!", "That crab is big!"]], [5940, 6170]);
  w.person("runner", "Office worker", 5900, 860, [["あー、おなか すいた。", "Aa, onaka suita.", "Ahh, I'm starving."]]);
}

export const areas: Area[] = [
  {
    name: "Goldstar Castle", ja: "こがねぼし じょう", box: [5600, 0, 6200, 620], go: { x: 5900, y: 300 },
    letter: { kana: "と", x: 5966, y: 70 },
    paint: paintCastle, build: buildCastle, rooms: castleRooms,
  },
  {
    name: "Harapeko Street", ja: "はらぺこ どおり", box: [5600, 620, 6200, 1320], go: { x: 5900, y: 1008 },
    letter: { kana: "た", x: 6046, y: 1084 },
    paint: paintStreet, build: buildStreet, rooms: foodRooms,
  },
];
