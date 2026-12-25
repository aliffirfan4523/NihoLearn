/** Coral Isles, the western column: an old village with red roofs to the north and a white beach to the south. All names are made up. */
import type { Area, World } from "./api";
import { BLUE, CORAL, GOLD, PINK, RED, WHITE, type Draw } from "../rooms/api";
import { oval } from "../rooms/places-kit";
import { catArt } from "./east3-art";
import {
  banyanArt, beachCafe, bigLion, buffaloArt, caneArt, cartArt, coralWall, crabArt, diveShop, flagPole, genzou, glassBoatArt, hibiscusArt, jarArt, juiceStall,
  kaita, lampPost, netRack, palmArt, redGate, redHouse, riku, sabaniArt, shellArt, shiori, starfishArt, stonePost, ticketHut, umbrellaTable, umeko, windowRock,
  FOAM, SAND, SAND_DARK, SEA, SEA_DEEP, SEA_LIGHT, CORAL_STONE, CORAL_SHADE,
} from "./isle1-art";
import { villageRooms } from "./isle1-village";
import { beachRooms } from "./isle1-beach";

const X = 6200;
/** The north shore of the village, the south shore of the beach, and the pier. */
const NORTH = 56, SHORE = 1156;
const PIER = { x0: X + 280, x1: X + 320, end: 1262 };

const sandy = (r: Draw, y0: number, y1: number) => {
  r(X, y0, 600, y1 - y0, SAND);
  for (let i = 0; i < (y1 - y0) * 3; i++) r(X + ((i * 97) % 597), y0 + ((i * 41) % (y1 - y0 - 2)), 2, 1, i % 3 ? SAND_DARK : WHITE);
};
/** A path of crushed coral. */
const lane = (r: Draw, x: number, y: number, w: number, h: number) => {
  r(x, y, w, h, "#FFF8EA");
  for (let i = 0; i < (w * h) / 30; i++) r(x + ((i * 37) % (w - 2)), y + ((i * 23) % (h - 2)), 2, 2, i % 3 ? CORAL_STONE : "#FFFFFF");
};
const water = (r: Draw, x: number, y: number, w: number, h: number) => {
  r(x, y, w, h, SEA);
  for (let i = 0; i < (w * h) / 500; i++) r(x + ((i * 101) % (w - 8)), y + ((i * 47) % (h - 1)), 7, 1, i % 3 ? SEA_LIGHT : FOAM);
};

function paintVillage(g: CanvasRenderingContext2D, r: Draw) {
  sandy(r, 0, 620);
  // The sea beyond the village.
  water(r, X, 0, 600, NORTH - 10); r(X, 0, 600, 14, SEA_DEEP);
  for (let x = X; x < X + 600; x += 24) { oval(g, x + 12, NORTH - 10, 15, 6, SEA_LIGHT); oval(g, x + 12, NORTH - 7, 15, 5, FOAM); }
  r(X, NORTH - 6, 600, 8, SAND);
  // Lanes to every door.
  lane(r, X + 60, 196, 190, 16); lane(r, X + 374, 196, 60, 16); for (const x of [76, 190, 404]) lane(r, X + x - 10, 186, 20, 50);
  lane(r, X + 74, 258, 22, 100); lane(r, X + 40, 340, 250, 18);
  lane(r, X + 314, 392, 260, 18); lane(r, X + 40, 560, 250, 16); lane(r, X + 314, 560, 260, 16); lane(r, X + 150, 358, 20, 204);
  // The village square round the great tree.
  oval(g, X + 420, 372, 82, 44, CORAL_SHADE); oval(g, X + 420, 370, 80, 42, "#FFF8EA");
  // The shallow pool where the buffalo cools off.
  oval(g, X + 232, 318, 40, 17, SAND_DARK); oval(g, X + 232, 317, 36, 14, SEA_LIGHT); r(X + 214, 314, 20, 1, FOAM); r(X + 236, 323, 16, 1, FOAM);
  // Earth for the sugar cane.
  r(X + 476, 70, 116, 150, "#D9AE72"); for (let y = 84; y < 218; y += 26) r(X + 476, y, 116, 3, "#A87F56");
  // Petals dropped by the hibiscus.
  for (let i = 0; i < 90; i++) r(X + 20 + ((i * 83) % 560), 430 + ((i * 29) % 180), 2, 2, i % 3 ? RED : PINK);
}

function paintBeach(g: CanvasRenderingContext2D, r: Draw) {
  sandy(r, 620, 1320);
  // Grass-free garden earth and the lanes of the fishing corner.
  lane(r, X + 40, 900, 246, 18); lane(r, X + 314, 900, 250, 18); lane(r, X + 110, 900, 22, 90); lane(r, X + 434, 900, 22, 90);
  lane(r, X + 110, 1026, 22, 90); lane(r, X + 434, 1026, 22, 90); lane(r, X + 289, 1026, 22, 130);
  lane(r, X + 40, 700, 246, 14); lane(r, X + 314, 700, 250, 14);
  // Wet sand, foam and the sea, turquoise near the shore and blue further out.
  r(X, SHORE - 12, 600, 12, SAND_DARK);
  water(r, X, SHORE, 600, 1320 - SHORE); r(X, 1240, 600, 80, SEA_DEEP);
  for (let x = X; x < X + 600; x += 26) { oval(g, x + 13, SHORE, 16, 5, FOAM); oval(g, x + 13, SHORE + 4, 15, 4, SEA_LIGHT); }
  for (let i = 0; i < 160; i++) r(X + ((i * 101) % 590), 1244 + ((i * 47) % 70), 8, 1, SEA);
  // Coral under the water.
  for (const [x, y, c] of [[60, 1210, CORAL], [86, 1224, PINK], [190, 1262, "#A98BEB"], [380, 1270, CORAL], [404, 1284, GOLD], [540, 1216, PINK]] as const) { oval(g, X + x, y, 14, 7, SEA_DEEP); oval(g, X + x - 3, y - 2, 7, 4, c); oval(g, X + x + 6, y + 1, 5, 3, c); }
  // The pier.
  r(PIER.x0, SHORE - 14, 40, PIER.end - SHORE + 14, "#7A4B3A");
  for (let y = SHORE - 14; y < PIER.end - 4; y += 7) { r(PIER.x0 + 3, y, 34, 6, "#C08A5A"); r(PIER.x0 + 3, y, 34, 1, "#D9A875"); }
  for (const x of [PIER.x0, PIER.x0 + 34]) for (let y = SHORE; y <= PIER.end; y += 30) r(x, y, 6, 8, "#4B2A20");
  r(X + 260, 1252, 80, 18, "#C08A5A"); r(X + 260, 1270, 80, 4, "#7A4B3A");
}

function buildVillage(w: World) {
  const thing = (img: HTMLCanvasElement, x: number, base: number, bw = 0, bh = 0, fade = false) => w.add(img, X + x, base, bw ? [bw, bh] : undefined, fade);
  const flat = (img: HTMLCanvasElement, x: number, base: number) => w.add(img, X + x, base, undefined, false, true);
  w.block(X, 0, X + 600, NORTH);
  flat(sabaniArt(CORAL), 150, 40); flat(sabaniArt(GOLD), 420, 36);
  /** A run of coral wall with a solid foot. */
  const fence = (x: number, y: number, wide: number) => thing(coralWall(wide), x + wide / 2, y, wide, 7);
  const light = (x: number, y: number) => { thing(lampPost(), x, y, 6, 4); w.light(X + x, y - 30, 40); };

  // The sanshin teacher's house and the red-roofed house.
  thing(redHouse(100), 76, 186, 84, 30, true);
  w.door(X + 76, 187, "さんしんの いえ", { room: "isle1-sanshin", title: "Sanshin teacher's house", romaji: "sanshin no ie", note: "Lessons on the three-string lute." });
  thing(redHouse(96, "#FFF3DC"), 190, 186, 80, 30, true);
  w.door(X + 190, 187, "あかがわらの いえ", { room: "isle1-house", title: "The red-roofed house", romaji: "akagawara no ie", note: "An old house you can visit." });
  w.light(X + 76, 172, 36); w.light(X + 190, 172, 36);
  fence(10, 222, 52); fence(96, 222, 74); fence(208, 222, 44);
  for (const x of [20, 133, 240]) thing(hibiscusArt(), x, 208, 22, 6);
  thing(palmArt(), 18, 140, 10, 6, true); thing(palmArt(true), 134, 128, 10, 6, true); thing(palmArt(), 246, 134, 10, 6, true); thing(jarArt(), 130, 180, 12, 6);
  // The juice stand by the cane field.
  thing(juiceStall(), 404, 186, 60, 20, true);
  w.door(X + 404, 187, "シークヮーサー ジュース", { room: "isle1-juice", title: "Juice stand", romaji: "shiikwaasaa juusu", note: "Sour island juice, and part-time work." });
  w.light(X + 404, 170, 34);
  for (const y of [112, 144, 176, 210]) for (let x = 492; x < 590; x += 26) thing(caneArt(), x, y + (x % 3), 22, 6, true);
  thing(palmArt(true), 352, 130, 10, 6, true); thing(palmArt(), 446, 116, 10, 6, true); thing(stonePost(), 362, 188, 12, 6);
  fence(330, 222, 40); fence(440, 222, 30);
  w.sign(X + 350, 226, "しおかぜ むら", "Shiokaze Village: please walk quietly.");
  for (const x of [262, 338]) light(x, 232);

  // The buffalo cart stop.
  thing(redHouse(88, "#E8DDD0", false), 85, 340, 72, 26, true);
  w.door(X + 85, 341, "すいぎゅうしゃ のりば", { room: "isle1-cart", title: "Buffalo cart stop", romaji: "suigyuusha noriba", note: "Ride a cart through the shallow sea." });
  w.light(X + 85, 326, 34);
  thing(cartArt(), 186, 318, 52, 14, true); thing(buffaloArt(-1), 246, 334, 36, 10);
  thing(palmArt(), 24, 320, 10, 6, true); fence(10, 372, 50); fence(104, 372, 42); fence(176, 372, 90);
  w.sign(X + 134, 362, "すいぎゅうしゃ", "Cart rides: buy a ticket at the stop.");

  // The square: the great tree, benches and the red gate.
  thing(banyanArt(), 420, 372, 60, 22, true);
  thing(redGate(), 530, 516, undefined, undefined, true);
  w.block(X + 484, 504, X + 498, 516); w.block(X + 508, 504, X + 522, 516); w.block(X + 538, 504, X + 552, 516); w.block(X + 562, 504, X + 576, 516);
  thing(stonePost(), 362, 392, 12, 6); thing(stonePost(), 482, 392, 12, 6);
  w.sign(X + 360, 414, "がじゅまる の ひろば", "The square of the great banyan tree.");
  light(334, 330); light(520, 340); light(334, 446);
  thing(bigLion(), 468, 524, 32, 12); thing(bigLion(), 592, 524, 14, 10);
  w.sign(X + 444, 540, "あかい もん", "The red gate. Two lions watch over it.");
  thing(flagPole(), 560, 342, 6, 4);

  // Village homes behind coral walls.
  for (const [x, y, c] of [[70, 500, "#F3DCC0"], [220, 496, "#FFF3DC"], [386, 508, "#E8DDD0"]] as const) { thing(redHouse(92, c), x, y, 78, 28, true); w.light(X + x, y - 14, 30); }
  for (const [x, wide] of [[10, 110], [170, 108], [326, 112]]) fence(x, 546, wide);
  for (const x of [30, 120, 180, 270, 340, 440]) thing(hibiscusArt(x % 4 ? RED : CORAL), x, 534, 22, 6);
  for (const [x, y] of [[20, 470], [142, 452], [292, 470], [452, 470], [584, 420], [20, 610], [140, 606], [262, 612], [470, 604], [580, 596]]) thing(palmArt(x % 20 === 0), x, y, 10, 6, true);
  for (const [x, y] of [[128, 504], [276, 530], [330, 520]]) thing(jarArt(), x, y, 12, 6);
  for (const x of [60, 200, 380, 540]) fence(x - 26, 602, 52);
  thing(catArt("mike", true), 116, 546, 10, 4); thing(catArt("shiro"), 300, 392, 10, 4);

  w.folk({
    id: "isle1-genzou", name: "げんぞう せんせい", voice: "70代の男性。三線の先生。低くてかすれた声で、とてもゆっくり、穏やかに話す", draw: genzou, x: X + 122, y: 210,
    lines: [
      ["さんしんの おとは、こころが しずかに なりますよ。", "Sanshin no oto wa, kokoro ga shizuka ni narimasu yo.", "The sound of the sanshin calms your heart."],
      ["よかったら、うちで おけいこを しませんか。", "Yokattara, uchi de okeiko o shimasen ka.", "If you like, why not take a lesson at my house?"],
    ],
  });
  w.folk({
    id: "isle1-umeko", name: "うめこ", voice: "60代の女性。ジュース屋のおかみ。張りのある高めの声で、早口で明るくてきぱき話す", draw: umeko, x: X + 440, y: 206,
    lines: [
      ["いらっしゃい！ つめたい ジュースは いかが？", "Irasshai! Tsumetai juusu wa ikaga?", "Welcome! How about a cold juice?"],
      ["きょうは あついから、たくさん のんでね。", "Kyou wa atsui kara, takusan nonde ne.", "It's hot today, so drink plenty."],
    ],
  });
  w.folk({
    id: "isle1-kaita", name: "かいた", voice: "20代の男性。牛車の御者。日焼けした元気な若者で、明るく太めの声、のんびりした調子", draw: kaita, x: X + 150, y: 350, walk: [X + 110, X + 270],
    lines: [
      ["すいぎゅうしゃに のりませんか。ゆっくりで たのしいですよ。", "Suigyuusha ni norimasen ka. Yukkuri de tanoshii desu yo.", "Won't you ride the buffalo cart? It's slow and fun."],
      ["はなこ、きょうも がんばろうな。", "Hanako, kyou mo ganbarou na.", "Let's give it our all today too, Hanako."],
    ],
  });
  w.person("tourist", "Traveller", X + 380, 420, [["うわあ、でっかい き！", "Uwaa, dekkai ki!", "Whoa, what a huge tree!"]], [X + 345, X + 500]);
}

function buildBeach(w: World) {
  const thing = (img: HTMLCanvasElement, x: number, base: number, bw = 0, bh = 0, fade = false) => w.add(img, X + x, base, bw ? [bw, bh] : undefined, fade);
  const flat = (img: HTMLCanvasElement, x: number, base: number) => w.add(img, X + x, base, undefined, false, true);
  const light = (x: number, y: number) => { thing(lampPost(), x, y, 6, 4); w.light(X + x, y - 30, 40); };
  // The sea: only the pier goes out into it.
  w.block(X, SHORE + 4, PIER.x0 + 4, 1320); w.block(PIER.x1 - 4, SHORE + 4, X + 600, 1320); w.block(PIER.x0, PIER.end + 6, PIER.x1, 1320);

  // Fishing homes and drying nets.
  for (const [x, y, c] of [[72, 692, "#E4ECFA"], [216, 688, "#FFF3DC"], [384, 692, "#F3DCC0"], [528, 688, "#FFF0E0"]] as const) { thing(redHouse(92, c), x, y, 78, 28, true); w.light(X + x, y - 14, 30); }
  for (const x of [144, 300, 456]) thing(coralWall(46), x, 694, 46, 7);
  for (const x of [22, 160, 280, 330, 460, 578]) thing(hibiscusArt(x % 4 ? RED : CORAL), x, 728, 22, 6);
  for (const [x, y] of [[60, 776], [132, 790], [530, 770]]) thing(netRack(), x, y, 42, 5);
  thing(sabaniArt(BLUE), 222, 770, 48, 10); thing(sabaniArt(WHITE), 366, 760, 48, 10); thing(jarArt(), 440, 758, 12, 6); thing(jarArt(), 458, 764, 12, 6);
  for (const [x, y] of [[20, 760], [260, 830], [340, 840], [580, 800], [250, 966], [360, 968], [26, 880], [576, 956]]) thing(palmArt(x % 20 === 0), x, y, 10, 6, true);
  thing(catArt("tora"), 190, 800, 10, 4); thing(catArt("kuro", true), 410, 788, 10, 4);

  // The diving shop and the boat ticket office.
  thing(diveShop(), 120, 890, 102, 30, true);
  w.door(X + 120, 891, "ダイビング ショップ", { room: "isle1-dive", title: "Diving and snorkel shop", romaji: "daibingu shoppu", note: "Sign in, take your gear and swim over the reef." });
  w.light(X + 120, 868, 44);
  thing(ticketHut(), 452, 890, 52, 24, true);
  w.door(X + 452, 891, "ふねの きっぷうりば", { room: "isle1-boat", title: "Glass boat tickets", romaji: "fune no kippu uriba", note: "Tickets for the boat with a glass floor." });
  w.light(X + 452, 870, 38);
  thing(flagPole(), 196, 888, 6, 4); thing(netRack(), 532, 884, 42, 5); thing(sabaniArt(CORAL), 46, 944, 48, 10); thing(sabaniArt(GOLD), 544, 946, 48, 10);
  thing(umbrellaTable(BLUE), 204, 956, 26, 8); thing(hibiscusArt(), 380, 888, 22, 6);
  for (const x of [262, 338]) { light(x, 978); light(x, 862); }
  w.sign(X + 330, 920, "しろすな はま", "White Sand Beach: the sea is just across the road.");

  // The beach cafe, its parasols and the sand.
  thing(beachCafe(), 444, 1106, 118, 28, true);
  w.door(X + 472, 1107, "はまべの カフェ", { room: "isle1-cafe", title: "The beach cafe", romaji: "hamabe no kafe", note: "Island noodles and shaved ice." });
  w.light(X + 444, 1086, 56);
  for (const [x, y, c] of [[550, 1086, RED], [356, 1104, GOLD], [562, 1136, BLUE]] as const) thing(umbrellaTable(c), x, y, 26, 8, true);
  for (const [x, y, c] of [[60, 1080, CORAL], [160, 1112, BLUE], [230, 1076, GOLD]] as const) thing(umbrellaTable(c), x, y, 26, 8, true);
  for (const [x, y] of [[20, 1110], [198, 1064], [364, 1064], [584, 1060]]) thing(palmArt(x % 20 === 0), x, y, 10, 6, true);
  for (const [x, y] of [[36, 1140], [184, 1134], [372, 1138], [530, 1064]]) flat(shellArt(), x, y);
  for (const [x, y] of [[96, 1136], [262, 1104], [520, 1150]]) flat(starfishArt(), x, y);
  flat(crabArt(), 224, 1140); flat(crabArt(), 346, 1144);
  thing(sabaniArt(WHITE), 76, 1052, 48, 10); thing(jarArt(), 388, 1110, 12, 6);
  for (const x of [262, 338]) light(x, 1064);

  // Boats and the window rock.
  flat(glassBoatArt(), 374, 1234); flat(sabaniArt(CORAL), 244, 1204); flat(sabaniArt(BLUE), 228, 1260); flat(sabaniArt(GOLD), 140, 1190); flat(sabaniArt(WHITE), 470, 1186);
  flat(windowRock(), 84, 1290); flat(windowRock(), 540, 1300);
  w.sign(X + 268, 1146, "ふなつきば", "The pier. Glass boat tickets are at the office by the road.");

  w.folk({
    id: "isle1-shiori", name: "しおり", voice: "30代の女性。ダイビングの先生。少し低めのハスキーな声で、はきはきと力強く話す", draw: shiori, x: X + 172, y: 906,
    lines: [
      ["うみの なかは すごく きれいですよ。", "Umi no naka wa sugoku kirei desu yo.", "It's really beautiful under the sea."],
      ["およぐ まえに、ちゃんと たいそうを しましょう。", "Oyogu mae ni, chanto taisou o shimashou.", "Let's warm up properly before swimming."],
    ],
  });
  w.folk({
    id: "isle1-riku", name: "りく", voice: "7歳の男の子。高くて元気いっぱいの子どもの声。はしゃいで大きな声で話す", draw: riku, x: X + 130, y: 1100, walk: [X + 100, X + 240],
    lines: [
      ["ねえ みてみて！ かい ひろった！", "Nee mite mite! Kai hirotta!", "Hey, look, look! I found a shell!"],
      ["ぼくね、さかな だーいすき！", "Boku ne, sakana daaisuki!", "I looove fish!"],
    ],
  });
  w.person("fisher", "Island fisher", X + 300, 1240, [["きょうは いい てんきだねえ。", "Kyou wa ii tenki da nee.", "Nice day today, huh."]]);
  w.person("student", "Student", X + 380, 940, [["グラスボート、のって みたいな。", "Gurasu bouto, notte mitai na.", "I'd love to try the glass boat."]], [X + 340, X + 560]);
}

export const areas: Area[] = [
  {
    name: "Shiokaze Village", ja: "しおかぜ むら", box: [X, 0, X + 600, 620], go: { x: X + 300, y: 420 },
    letter: { kana: "ろ", x: X + 452, y: 330 },
    paint: paintVillage, build: buildVillage, rooms: villageRooms,
  },
  {
    name: "White Sand Beach", ja: "しろすな はま", box: [X, 620, X + 600, 1320], go: { x: X + 300, y: 1008 },
    letter: { kana: "ち", x: X + 532, y: 1118 },
    paint: paintBeach, build: buildBeach, rooms: beachRooms,
  },
];
