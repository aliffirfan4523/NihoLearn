/** Rooms on the beach: the diving shop and the reef, the beach cafe, the boat ticket office and the glass boat. */
import { BLUE, COCOA, CORAL, CREAM, DARK_CORAL, DARK_WOOD, DEEP_PINK, GOLD, INK, LIGHT_BLUE, PINK, RED, WHITE, WISTERIA, WOOD, actor, label, make, type Room, type RoomMaker, type Thing } from "../rooms/api";
import { ask, benchArt, box, counterArt, flat, inOrder, on, oval, reply, spot, tableArt, thing, windowArt, type Line } from "../rooms/places-kit";
import { flag, paid, person, remember, say, yen } from "./isle1-kit";
import { captain, coralArt, crabArt, hibiscusArt, palmArt, suitsArt, tanksArt, umbrellaTable, riku, shellArt, sabaniArt, shiori, starfishArt, SAND, SEA, SEA_DEEP, SEA_LIGHT } from "./isle1-art";
import { ride } from "./isle1-ride";

/* ── ダイビング ショップ ── */
const PRICE = 1500;
type Gear = "mask" | "pipe" | "fins" | "vest";
const GEAR: Record<Gear, Line> = {
  mask: ["マスク", "masuku", "a mask"], pipe: ["シュノーケル", "shunookeru", "a snorkel"],
  fins: ["フィン", "fin", "flippers"], vest: ["ライフジャケット", "raifu jaketto", "a life jacket"],
};
const READY: Line[] = [
  ["たいそうを する", "taisou o suru", "warm up"],
  ["ライフジャケットを きる", "raifu jaketto o kiru", "put on the life jacket"],
  ["マスクを つける", "masuku o tsukeru", "put on the mask"],
  ["フィンを はく", "fin o haku", "put on the flippers"],
  ["ゆっくり うみに はいる", "yukkuri umi ni hairu", "get into the sea slowly"],
];
const gearArt: Record<Gear, () => HTMLCanvasElement> = {
  mask: () => make(34, 30, (_, r) => { box(r, 0, 26, 34, 4, DARK_WOOD); for (const y of [3, 15]) { box(r, 4, y, 26, 10, CORAL); box(r, 6, y + 2, 10, 6, SEA_LIGHT); box(r, 18, y + 2, 10, 6, SEA_LIGHT); } }),
  pipe: () => make(34, 34, (_, r) => { box(r, 0, 30, 34, 4, DARK_WOOD); for (let x = 5; x < 30; x += 9) { box(r, x, 2, 4, 28, GOLD); box(r, x, 26, 8, 5, COCOA); r(x + 1, 4, 2, 4, RED); } }),
  fins: () => make(40, 34, (g, r) => { box(r, 0, 30, 40, 4, DARK_WOOD); for (const [x, c] of [[8, BLUE], [20, RED], [32, "#7657B8"]] as const) { oval(g, x, 11, 6, 11, INK); oval(g, x, 11, 5, 10, c); box(r, x - 3, 19, 7, 11, COCOA); r(x, 3, 1, 12, WHITE); } }),
  vest: () => make(52, 34, (_, r) => { box(r, 0, 0, 52, 4, DARK_WOOD); for (let x = 3; x < 46; x += 17) { box(r, x, 6, 14, 24, "#FF9A3C"); r(x + 6, 6, 2, 24, INK); r(x + 2, 15, 10, 2, WHITE); r(x + 2, 22, 10, 2, WHITE); } }),
};
const dive: RoomMaker = (game) => {
  const guide = person(shiori, 76, 92);
  const paidUp = () => flag(game, "diving", false), taken = () => flag<Gear[]>(game, "gear", []), wet = () => flag(game, "wet", false);
  const tellGuide = (line: Line) => say(game, "しおり", line, guide);
  const signUp = () => {
    if (paidUp()) return tellGuide(["マスクと シュノーケルと フィンと ライフジャケットを とって ください。", "Masuku to shunookeru to fin to raifu jaketto o totte kudasai.", "Take a mask, snorkel, flippers and a life jacket."]);
    ask(game, "うけつけ", ["シュノーケルは せんごひゃくえんです。あしの サイズは おいくつですか。", "Shunookeru wa sen gohyaku en desu. Ashi no saizu wa oikutsu desu ka.", "Snorkelling is ¥1,500. What is your foot size?"], (["にじゅうに", "にじゅうよん", "にじゅうろく"]).map((n, i) => ({ ...reply([`${n}センチ`, `${["nijuuni", "nijuuyon", "nijuuroku"][i]} senchi`, `${22 + i * 2} cm`], () => {
      if (!paid(game, PRICE)) return;
      remember(game, "diving", true); remember(game, "gear", []);
      tellGuide(["はい。どうぐを よっつ とって ください。", "Hai. Dougu o yottsu totte kudasai.", "Right. Please take four pieces of gear."]);
    }), end: yen(PRICE) })));
  };
  const take = (g: Gear) => () => {
    if (!paidUp()) return tellGuide(["さきに うけつけを して ください。", "Saki ni uketsuke o shite kudasai.", "Please sign in first."]);
    if (!taken().includes(g)) { remember(game, "gear", [...taken(), g]); game.chime("pickup"); }
    say(game, "タマ", [`${GEAR[g][0]}を とりました。`, `${GEAR[g][1]} o torimashita.`, `I took ${GEAR[g][2]}. (${taken().length}/4)`]);
  };
  function goOut() {
    if (!paidUp() || taken().length < 4) return tellGuide(["まだ じゅんびが できて いません。", "Mada junbi ga dekite imasen.", "You are not ready yet: sign in and take all four things."]);
    inOrder(game, "じゅんび", READY, () => ask(game, "ハンドサイン", ["おやゆびを うえに する サインは、なんですか。", "Oyayubi o ue ni suru sain wa, nan desu ka.", "Under water, what does a thumbs-up mean?"], ([
      ["うえに あがる", "ue ni agaru", "go up"], ["いいですね", "ii desu ne", "that's great"], ["おなかが すいた", "onaka ga suita", "I'm hungry"],
    ] as Line[]).map((a, i) => reply(a, () => {
      if (i) { game.chime("bad"); return tellGuide(["ちがいます。「うえに あがる」です。もういちど。", "Chigaimasu. 'Ue ni agaru' desu. Mou ichido.", "No. Under water it means 'go up'. Try again."]); }
      remember(game, "diving", false); game.closeMenu(); game.enter("isle1-reef");
    }))));
  }
  const room: Room = {
    ja: "ダイビング ショップ", name: "Diving and snorkel shop", w: 296, h: 200, floor: ["#E4ECFA", "#D6E2F6"], wall: LIGHT_BLUE,
    people: [guide],
    things: [
      flat(label("ダイビング ショップ しろなみ", 9, WHITE), 148, 20), flat(windowArt(44, 30), 36, 48),
      flat(gearArt.mask(), 132, 56), flat(gearArt.pipe(), 172, 56), flat(gearArt.fins(), 216, 56), flat(gearArt.vest(), 266, 52),
      thing(counterArt(68, SEA_DEEP), 76, 112, [68, 14]), on(label("うけつけ", 7), 92, 98, 112),
      thing(make(40, 24, (_, r) => { box(r, 0, 4, 40, 20, "#9A93B0"); r(3, 7, 34, 6, SEA_LIGHT); r(8, 9, 6, 1, WHITE); box(r, 32, 0, 5, 8, COCOA); }), 264, 140, [40, 14]),
      thing(benchArt(48, BLUE), 56, 170, [48, 8]), thing(suitsArt(), 148, 134, [60, 8]), thing(tanksArt(), 260, 186, [44, 10]),
      flat(make(52, 30, (_, r) => { box(r, 0, 0, 52, 30, SEA_DEEP); r(3, 3, 46, 1, WHITE); r(3, 26, 46, 1, WHITE); for (let x = 8; x < 44; x += 12) r(x, 14, 8, 2, SEA_LIGHT); }), 202, 190), thing(palmArt(), 22, 130, [10, 8]), thing(shellArt(), 228, 190),
    ],
    spots: [
      spot(76, 126, "Talk", "うけつけ", signUp),
      spot(132, 70, "Take", "マスク", take("mask")), spot(172, 70, "Take", "シュノーケル", take("pipe")),
      spot(216, 70, "Take", "フィン", take("fins")), spot(266, 70, "Take", "ジャケット", take("vest")),
      spot(202, 176, "Go", "うみへ", goOut),
      spot(264, 154, "Use", "あらう", () => {
        if (!wet()) return say(game, "タマ", ["うみから かえったら、どうぐを あらいます。", "Umi kara kaettara, dougu o araimasu.", "After the sea, we wash the gear here."]);
        remember(game, "wet", false); remember(game, "gear", []); game.chime("good"); game.earn(200);
        tellGuide(["ありがとう！ きれいに なりました。おれいに にひゃくえん どうぞ。", "Arigatou! Kirei ni narimashita. Orei ni nihyaku en douzo.", "Thank you, it's all clean. Here is ¥200 for your help."]);
      }),
    ],
  };
  return room;
};

/* ── さんごの うみ ── */
const fishArt = (body: string, stripe: string) => make(22, 14, (g, r) => { oval(g, 13, 7, 9, 6, INK); oval(g, 13, 7, 8, 5, body); r(10, 2, 3, 10, stripe); r(17, 5, 2, 2, INK); r(0, 2, 4, 10, INK); r(1, 3, 3, 8, body); });
const turtleArt = () => make(36, 24, (g, r) => { for (const [x, y] of [[9, 5], [9, 19], [24, 4], [24, 20]]) { oval(g, x, y, 5, 3, INK); oval(g, x, y, 4, 2, "#C9A06E"); } oval(g, 16, 12, 13, 9, INK); oval(g, 16, 12, 12, 8, "#9B5A3C"); for (const [x, y] of [[11, 9], [18, 8], [14, 14], [21, 13]]) r(x, y, 4, 3, "#C9855A"); oval(g, 31, 12, 5, 4, INK); oval(g, 31, 12, 4, 3, "#C9A06E"); r(32, 10, 1, 2, INK); });
const SEEN: Record<string, Line> = {
  fish: ["オレンジと しろの さかなです。かわいい！", "Orenji to shiro no sakana desu. Kawaii!", "An orange and white fish. Cute!"],
  turtle: ["うみがめです！ ゆっくり およいで います。", "Umigame desu! Yukkuri oyoide imasu.", "A sea turtle! It is swimming slowly."],
  coral: ["さんごは いきものです。さわらないで ください。", "Sango wa ikimono desu. Sawaranaide kudasai.", "Coral is a living thing. Please don't touch."],
  star: ["あおい うみに、あかい ひとでが います。", "Aoi umi ni, akai hitode ga imasu.", "A red starfish in the blue sea."],
};
const reef: RoomMaker = (game) => {
  const met = new Set<string>();
  const look = (id: string) => () => { met.add(id); game.chime("pickup"); say(game, "タマ", SEEN[id]); };
  const swim: [Thing, number, number][] = [
    [thing(fishArt("#FF7F5C", WHITE), 70, 100), 70, 26], [thing(fishArt(GOLD, "#4B4470"), 180, 84), 180, 40],
    [thing(fishArt(WISTERIA, PINK), 130, 160), 130, 50], [thing(turtleArt(), 204, 134), 204, 24],
  ];
  let t = 0;
  const room: Room = {
    ja: "さんごの うみ", name: "Over the coral reef", w: 280, h: 204, floor: [SEA, "#3FBCE4"], wall: SEA_LIGHT, shut: true, start: { x: 140, y: 182 },
    people: [],
    things: [
      flat(make(272, 52, (_, r) => { for (let x = 4; x < 260; x += 24) { r(x, 6 + (x % 7), 16, 2, WHITE); r(x + 10, 24 + (x % 5), 12, 1, WHITE); } r(0, 46, 272, 6, SEA); }), 140, 56),
      flat(make(272, 40, (_, r) => { r(0, 10, 272, 30, SAND); for (let i = 0; i < 120; i++) r((i * 47) % 268, 10 + ((i * 17) % 28), 2, 1, "#E9CF9C"); }), 140, 200),
      thing(coralArt(CORAL), 36, 130, [30, 8]), thing(coralArt(DEEP_PINK), 62, 142, [30, 8]), thing(coralArt(WISTERIA), 248, 108, [30, 8]), thing(coralArt(GOLD), 246, 188, [30, 8]), thing(coralArt(CORAL), 24, 190, [30, 8]),
      thing(starfishArt(), 96, 190), thing(shellArt(), 188, 192), thing(crabArt(), 214, 184),
      ...swim.map(([f]) => f),
    ],
    spots: [
      spot(70, 112, "Look", "さかな", look("fish")), spot(204, 148, "Look", "うみがめ", look("turtle")),
      spot(50, 156, "Look", "さんご", look("coral")), spot(100, 182, "Look", "ひとで", look("star")),
      spot(140, 68, "Go", "あがる", () => {
        if (met.size < 2) return say(game, "しおり", ["もう すこし みて みましょう。", "Mou sukoshi mite mimashou.", "Let's look around a little more."]);
        remember(game, "wet", true); game.enter("isle1-dive");
        say(game, "しおり", ["おかえりなさい。どうぐを あらって ください。", "Okaerinasai. Dougu o aratte kudasai.", "Welcome back. Please wash your gear."]);
      }),
    ],
    update(dt) {
      t += dt;
      swim.forEach(([f, home, far], i) => { f.x = home + Math.sin(t * (0.5 + i * 0.13) + i) * far; });
    },
  };
  return room;
};

/* ── はまべの カフェ ── */
const DISHES: { line: Line; price: number; art: () => HTMLCanvasElement }[] = [
  { line: ["しまそば", "shima soba", "island noodles"], price: 700, art: () => make(22, 16, (g, r) => { oval(g, 11, 9, 11, 7, INK); oval(g, 11, 8, 9.5, 5.5, "#E8C9A0"); for (let x = 5; x < 17; x += 3) r(x, 6 + (x % 2), 2, 5, "#FFF0A0"); r(8, 5, 6, 3, "#9B5A3C"); r(14, 7, 3, 2, PINK); }) },
  { line: ["かきごおり", "kakigoori", "shaved ice"], price: 400, art: () => make(16, 20, (g, r) => { oval(g, 8, 8, 7, 7, INK); oval(g, 8, 8, 6, 6, WHITE); oval(g, 8, 5, 5, 3, CORAL); box(r, 2, 11, 12, 6, LIGHT_BLUE); r(5, 17, 6, 3, INK); }) },
  { line: ["マンゴー ジュース", "mangoo juusu", "mango juice"], price: 350, art: () => make(10, 16, (_, r) => { box(r, 0, 3, 10, 13, "#FFB938"); r(2, 5, 6, 2, "#FFD98A"); r(6, 0, 1, 7, RED); }) },
];
const cafe: RoomMaker = (game) => {
  const waiter = actor("singer", 92, 92);
  let order: number[] = [], served = false, eaten = false;
  const total = () => order.reduce((sum, i) => sum + DISHES[i].price, 0);
  const staff = (line: Line) => say(game, "てんいん", line, waiter);
  function choose() {
    ask(game, "メニュー", ["ごちゅうもんは おきまりですか。", "Gochuumon wa okimari desu ka.", order.length ? `So far: ${order.map((i) => DISHES[i].line[2]).join(", ")}` : "What would you like?"], [
      ...DISHES.map((d, i) => ({ ...reply(d.line, () => {
        if (total() + d.price > game.save.yen) { game.chime("bad"); return staff(["おかねが たりないかも しれません。", "Okane ga tarinai kamo shiremasen.", "You may not have enough money. The juice stand has part-time work."]); }
        order.push(i); game.chime("pickup"); choose();
      }), end: yen(d.price), disabled: order.length >= 3 })),
      { ...reply(["いじょうです", "ijou desu", "that's all"], serve), disabled: !order.length },
    ]);
  }
  function serve() {
    served = true;
    order.forEach((i, n) => room.things.push(on(DISHES[i].art(), 170 + n * 20, 128, 144)));
    staff(["おまたせしました。ごゆっくり どうぞ。", "Omatase shimashita. Goyukkuri douzo.", "Thank you for waiting. Please take your time."]);
  }
  const sit = () => {
    if (!served) return choose();
    if (eaten) return say(game, "タマ", ["おなかが いっぱいです。レジへ いきましょう。", "Onaka ga ippai desu. Reji e ikimashou.", "I'm full. Let's go to the till."]);
    ask(game, "テーブル", ["たべる まえに、なんと いいますか。", "Taberu mae ni, nan to iimasu ka.", "What do you say before eating?"], ([["いただきます", "itadakimasu", "said before eating"], ["ごちそうさま", "gochisousama", "said after eating"]] as Line[]).map((l, i) => reply(l, () => {
      if (i) { game.chime("bad"); return say(game, "タマ", ["それは たべた あとです。", "Sore wa tabeta ato desu.", "That one is for after the meal."]); }
      eaten = true; room.things.splice(room.things.length - order.length); game.chime("good");
      say(game, "タマ", ["いただきます！ ……ごちそうさまでした。", "Itadakimasu! ... Gochisousama deshita.", "Let's eat! ... That was a lovely meal."]);
    })));
  };
  const pay = () => {
    if (!served) return staff(["おせきで ごちゅうもんを おうかがいします。", "Oseki de gochuumon o oukagai shimasu.", "I'll take your order at the table. Please sit down."]);
    ask(game, "レジ", [`おかいけい、${total()}えんに なります。`, `Okaikei, ${total()} en ni narimasu.`, `That comes to ${yen(total())}.`], [
      reply(["おかいけい、おねがいします", "okaikei, onegai shimasu", "The bill, please"], () => {
        if (!paid(game, total())) return;
        room.things.splice(room.things.length - (eaten ? 0 : order.length));
        order = []; served = false; eaten = false;
        staff(["ありがとうございました。また おこし ください。", "Arigatou gozaimashita. Mata okoshi kudasai.", "Thank you. Please come again."]);
      }, yen(total())),
    ]);
  };
  const room: Room = {
    ja: "はまべの カフェ", name: "The beach cafe", w: 296, h: 200, floor: [WOOD, "#B98254"], wall: CREAM,
    people: [waiter],
    things: [
      flat(make(100, 36, (_, r) => { box(r, 0, 0, 100, 36, DARK_WOOD); r(3, 3, 94, 14, "#BFE8FA"); r(3, 17, 94, 12, SEA); r(3, 29, 94, 4, SAND); r(14, 6, 16, 3, WHITE); r(70, 9, 12, 3, WHITE); r(49, 3, 2, 30, DARK_WOOD); }), 214, 46),
      flat(label("メニュー: そば ¥700  こおり ¥400  ジュース ¥350", 7), 88, 26),
      thing(counterArt(80, DARK_CORAL), 76, 112, [80, 14]), on(label("レジ", 7), 52, 98, 112), on(DISHES[2].art(), 100, 98, 112),
      thing(tableArt(68, 22), 190, 144, [68, 14]), thing(benchArt(56, CORAL), 190, 122, [56, 6]),
      thing(umbrellaTable(BLUE), 64, 168, [28, 10]), thing(umbrellaTable(CORAL), 244, 186, [28, 8]), flat(shellArt(), 110, 186), thing(palmArt(), 274, 118, [10, 8]), thing(hibiscusArt(CORAL), 24, 188, [26, 10]),
    ],
    spots: [
      spot(190, 158, "Sit", "テーブル", sit),
      spot(58, 126, "Pay", "レジ", pay),
      spot(246, 76, "Look", "うみ", () => say(game, "タマ", ["うみが あおくて きれいです。", "Umi ga aokute kirei desu.", "The sea is blue and beautiful."])),
    ],
    leave() {
      if (!served) return true;
      staff(["おきゃくさま、おかいけいを おねがいします。", "Okyakusama, okaikei o onegai shimasu.", "Excuse me, please pay your bill."]);
      return false;
    },
  };
  return room;
};

/* ── ふねの きっぷうりば ── */
const boatOffice: RoomMaker = (game) => {
  const clerk = person(riku, 74, 172);
  const has = () => flag(game, "boat", false);
  const buy = () => ask(game, "けんばいき", ["どの きっぷを かいますか。", "Dono kippu o kaimasu ka.", "Which ticket will you buy?"], ([
    [["おとな", "otona", "adult"], 1200], [["こども", "kodomo", "child"], 600]] as [Line, number][]).map(([who, price]) => ({ ...reply(who, () => {
      if (has()) return say(game, "タマ", ["きっぷは もう あります。", "Kippu wa mou arimasu.", "I already have a ticket."]);
      if (!paid(game, price)) return;
      remember(game, "boat", true); game.chime("good");
      say(game, "タマ", ["きっぷが でました。のりばへ いきましょう。", "Kippu ga demashita. Noriba e ikimashou.", "Out came a ticket. Let's go to the boarding gate."]);
    }), end: yen(price) })));
  const room: Room = {
    ja: "ふねの きっぷうりば", name: "Glass boat ticket office", w: 264, h: 196, floor: ["#C6D8F8", "#BBD0F4"], wall: "#FFF3DC",
    people: [clerk],
    things: [
      flat(label("グラスボート のりば", 9, LIGHT_BLUE), 132, 20),
      flat(make(70, 34, (_, r) => { box(r, 0, 0, 70, 34, WHITE); r(4, 6, 40, 2, INK); for (let y = 13; y < 30; y += 6) { r(4, y, 18, 2, BLUE); r(30, y, 34, 2, COCOA); } }), 132, 52),
      thing(make(34, 44, (_, r) => { box(r, 0, 0, 34, 44, "#4F7BD9"); box(r, 4, 4, 26, 14, SEA_LIGHT); for (let y = 22; y < 34; y += 6) for (let x = 5; x < 28; x += 8) box(r, x, y, 6, 4, GOLD); r(8, 37, 18, 3, INK); }), 54, 92, [34, 14]),
      thing(make(58, 34, (_, r) => { for (const x of [0, 52]) box(r, x, 0, 6, 34, DARK_WOOD); r(6, 10, 46, 3, RED); r(6, 22, 46, 3, RED); }), 212, 82),
      flat(label("のりば", 8, GOLD), 212, 40),
      flat(make(44, 36, (g, r) => { box(r, 0, 0, 44, 36, DARK_WOOD); r(3, 3, 38, 30, SEA_LIGHT); r(3, 20, 38, 13, SEA); g.fillStyle = WHITE; r(12, 16, 20, 4, WHITE); r(16, 10, 12, 4, CORAL); oval(g, 14, 27, 4, 2, GOLD); oval(g, 29, 29, 4, 2, CORAL); }), 40, 48),
      thing(sabaniArt(CORAL), 56, 148, [48, 10]), thing(hibiscusArt(), 232, 190, [26, 10]),
      thing(benchArt(52, BLUE), 132, 132, [52, 8]), thing(benchArt(52, BLUE), 208, 160, [52, 8]), thing(palmArt(true), 244, 130, [10, 8]),
    ],
    spots: [
      spot(54, 106, "Buy", "きっぷ", buy),
      spot(212, 96, "Ride", "のる", () => {
        if (!has()) return say(game, "タマ", ["さきに きっぷを かいましょう。", "Saki ni kippu o kaimashou.", "Buy a ticket first."]);
        remember(game, "boat", false); game.enter("isle1-glassboat");
      }),
      spot(74, 184, "Talk", "りく", () => say(game, "りく", ["おじいちゃんの ふねは そこが ガラスだよ！", "Ojiichan no fune wa soko ga garasu da yo!", "My grandpa's boat has a glass bottom!"], clerk)),
      spot(132, 72, "Read", "じこくひょう", () => say(game, "じこくひょう", ["ふねは さんじゅっぷんに いっかい でます。", "Fune wa sanjuppun ni ikkai demasu.", "A boat leaves once every thirty minutes."])),
    ],
  };
  return room;
};

const glassBoat: RoomMaker = ride({
  ja: "グラスボート", name: "On the glass boat", back: "isle1-boat", time: 16,
  floor: [SEA, "#3FBCE4"], wall: "#BFE8FA", driver: captain, driverName: "せんちょう", glass: true,
  deck: { x: 48, y: 78, w: 176, h: 88, colour: "#E4ECFA" },
  talk: [
    ["あしもとの ガラスを ごらん ください。", "Ashimoto no garasu o goran kudasai.", "Please look through the glass at your feet."],
    ["きょうは うみが とても きれいですよ。", "Kyou wa umi ga totemo kirei desu yo.", "The sea is very clear today."],
  ],
  looks: [
    ["きいろい さかなが いました！", "Kiiroi sakana ga imashita!", "I saw a yellow fish!"],
    ["さんごが たくさん あります。", "Sango ga takusan arimasu.", "There is lots of coral."],
    ["しろい さかなも います。", "Shiroi sakana mo imasu.", "There are white fish too."],
  ],
});

export const beachRooms: Record<string, RoomMaker> = {
  "isle1-dive": dive, "isle1-reef": reef, "isle1-cafe": cafe, "isle1-boat": boatOffice, "isle1-glassboat": glassBoat,
};
