/** Rooms on Komorebi Hill: the fox shrine, the deer yard, the thatched farmhouse and the flower hut. */
import { COCOA, CORAL, CREAM, DARK_CORAL, DARK_WOOD, DEEP_PINK, GOLD, INK, LIGHT_BLUE, LILAC, PINK, RED, STONE, WHITE, WISTERIA, WOOD, art, label, make, type Game, type Room, type RoomMaker } from "../rooms/api";
import { ask, benchArt, box, counterArt, flat, inOrder, on, oval, paperArt, reply, shuffle, spot, tableArt, thing, vaseArt, windowArt, type Line } from "../rooms/places-kit";
import { beam, flag, paid, person, remember, say, shelves, yen } from "./east3-kit";
import { deerArt, foxArt, gateArt } from "./east3-art";

/* ── こんこん じんじゃ ── */
const CHARMS: [string, Line][] = [
  ["#D63A4F", ["がくぎょう おまもり", "gakugyou omamori", "a charm for study"]],
  ["#4F7BD9", ["こうつう あんぜん おまもり", "koutsuu anzen omamori", "a charm for safe travel"]],
  ["#FFB938", ["けんこう おまもり", "kenkou omamori", "a charm for good health"]],
];
const SLIPS: Line[] = [
  ["だいきち", "daikichi", "great luck"], ["きち", "kichi", "luck"], ["しょうきち", "shoukichi", "a little luck"], ["きょう", "kyou", "bad luck"],
];
const charmArt = (c: string) => make(10, 15, (_, r) => { r(4, 0, 2, 3, GOLD); box(r, 1, 3, 8, 12, c); r(3, 6, 4, 5, CREAM); r(4, 7, 2, 3, COCOA); });

const shrine: RoomMaker = (game) => {
  const miko = person("miko", 62, 100);
  for (const [c, [ja, romaji, en]] of CHARMS) game.item(ja, { ja, romaji, en, icon: charmArt(c) });
  let slip: Line | null = null;
  const gates = () => flag(game, "gates", 0);
  // The little gates people have given, standing in a row.
  const row = make(92, 40, () => {});
  const small = gateArt();
  const drawRow = () => {
    const g = row.getContext("2d")!;
    g.clearRect(0, 0, 92, 40);
    box((x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); }, 0, 33, 92, 7, STONE);
    for (let i = 0; i < Math.min(5, 1 + gates()); i++) g.drawImage(small, 2 + i * 17, 14, 20, 20);
  };
  drawRow();
  const knots = make(36, 34, () => {});
  const drawKnots = () => {
    const g = knots.getContext("2d")!;
    const r = (x: number, y: number, w: number, h: number, c: string) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    r(2, 2, 3, 32, DARK_WOOD); r(31, 2, 3, 32, DARK_WOOD); r(2, 8, 32, 1, INK); r(2, 19, 32, 1, INK);
    for (let i = 0; i < Math.min(10, 4 + flag(game, "knots", 0)); i++) { const x = 6 + (i % 5) * 5, y = i < 5 ? 6 : 17; r(x, y, 3, 7, WHITE); r(x, y + 2, 3, 1, LILAC); }
  };
  drawKnots();

  const counter = () => ask(game, "じゅよじょ", ["どの おまもりに しますか。ひとつ ごひゃくえんです。", "Dono omamori ni shimasu ka. Hitotsu gohyaku en desu.", "Which charm would you like? They are ¥500 each."],
    CHARMS.map(([, line]) => ({ ...reply(line, () => {
      if (!paid(game, 500)) return;
      game.give(line[0]);
      say(game, "みこ", [`${line[0]}ですね。おまいり ありがとうございました。`, `${line[1]} desu ne. Omairi arigatou gozaimashita.`, `${line[2]}. Thank you for visiting the shrine.`], miko);
    }, yen(500)) })));
  function fortune() {
    if (slip) return say(game, "タマ", ["おみくじは もう ひきました。むすぶところへ いきましょう。", "Omikuji wa mou hikimashita. Musubu tokoro e ikimashou.", `You already have a slip (${slip[1]}). The tying rack is over there.`]);
    ask(game, "おみくじ", ["ひゃくえん いれて、はこを ふって ください。", "Hyaku en irete, hako o futte kudasai.", "Put in ¥100 and shake the box."], [
      reply(["ふる", "furu", "shake"], () => {
        if (!paid(game, 100)) return;
        const got = SLIPS[Math.floor(Math.random() * SLIPS.length)];
        ask(game, "ばんごう", ["ぼうが でました。おなじ かずの ひきだしを あけます。", "Bou ga demashita. Onaji kazu no hikidashi o akemasu.", "A stick came out. Open the drawer with the same number."], [
          reply(["ひきだしを あける", "hikidashi o akeru", "open the drawer"], () => {
            slip = got; game.chime("good");
            say(game, "おみくじ", [`${got[0]}です。`, `${got[1]} desu.`, `This is ${got[2]}. ${got[1] === "kyou" ? "Tie it on the rack and leave the bad luck here." : "Keep it, or tie it on the rack."}`]);
          }),
        ]);
      }, yen(100)),
    ]);
  }
  function tie() {
    if (!slip) return say(game, "タマ", ["さきに おみくじを ひきましょう。", "Saki ni omikuji o hikimashou.", "Draw a fortune slip first."]);
    slip = null; remember(game, "knots", flag(game, "knots", 0) + 1); drawKnots(); game.chime("pickup");
    say(game, "タマ", ["おみくじを むすびました。", "Omikuji o musubimashita.", "I tied my fortune slip."]);
  }
  const give = () => ask(game, "とりい", ["ちいさい とりいを おさめますか。はっぴゃくえんです。", "Chiisai torii o osamemasu ka. Happyaku en desu.", "Would you like to offer a small gate? It is ¥800."], [
    reply(["はい、おさめます", "hai, osamemasu", "yes, I will offer one"], () => {
      ask(game, "ねがいごと", ["とりいに なんと かきますか。", "Torii ni nan to kakimasu ka.", "What will you write on the gate?"], ([
        ["げんき", "genki", "good health"], ["ともだち", "tomodachi", "friends"], ["べんきょう", "benkyou", "study"],
      ] as Line[]).map((w) => reply(w, () => {
        if (!paid(game, 800)) return;
        remember(game, "gates", gates() + 1); drawRow(); game.chime("good");
        say(game, "みこ", [`「${w[0]}」の とりいですね。ありがとう ございます。`, `"${w[1]}" no torii desu ne. Arigatou gozaimasu.`, `A gate for ${w[2]}. Thank you very much.`], miko);
      })));
    }, yen(800)),
    reply(["いいえ", "iie", "no"], () => game.closeMenu()),
  ]);

  const room: Room = {
    ja: "こんこん じんじゃ", name: "Konkon Shrine", w: 272, h: 196, floor: ["#C99A6B", "#BD8D60"], wall: "#F3DCC0",
    people: [miko],
    things: [
      flat(beam(264), 136, 22), flat(label("こんこん じんじゃ", 9, CREAM), 136, 36),
      flat(make(36, 100, (_, r) => { r(0, 0, 36, 100, DARK_CORAL); r(3, 0, 2, 100, GOLD); r(31, 0, 2, 100, GOLD); }), 136, 180),
      ...[96, 176].map((x) => thing(make(14, 34, (_, r) => { r(6, 16, 2, 18, DARK_WOOD); box(r, 1, 3, 12, 15, CREAM); box(r, 0, 0, 14, 5, RED); r(4, 8, 6, 5, GOLD); }), x, 122, [14, 8])),
      flat(shelves(54, (r) => CHARMS.forEach(([c], i) => { for (const y of [6, 23]) { box(r, 6 + i * 16, y, 8, 12, c); r(8 + i * 16, y + 3, 4, 5, CREAM); } })), 42, 62),
      thing(counterArt(62, DARK_CORAL), 62, 122, [62, 14]), on(label("おまもり", 7), 74, 108, 122),
      flat(row, 214, 62),
      thing(foxArt(1), 112, 76, [14, 8]), thing(foxArt(-1), 160, 76, [14, 8]),
      thing(make(30, 26, (_, r) => { box(r, 2, 6, 26, 20, RED); box(r, 6, 0, 18, 8, WOOD); r(9, 3, 12, 2, INK); r(9, 13, 12, 7, CREAM); r(13, 15, 4, 3, COCOA); }), 232, 126, [30, 12]),
      thing(knots, 232, 172, [36, 8]),
      thing(benchArt(40, DARK_CORAL), 40, 172, [40, 10]),
    ],
    spots: [
      spot(62, 134, "Buy", "おまもり", counter),
      spot(232, 138, "Use", "おみくじ", fortune),
      spot(232, 184, "Use", "むすぶ", tie),
      spot(214, 76, "Use", "とりい", give),
      spot(136, 86, "Look", "きつね", () => say(game, "タマ", ["きつねが ふたつ います。", "Kitsune ga futatsu imasu.", "There are two foxes, one on each side."])),
    ],
  };
  return room;
};

/* ── しかの ひろば ── */
const SENBEI = "しかせんべい";
const senbeiArt = () => make(14, 12, (g, r) => { for (const [x, y] of [[6, 7], [8, 5]]) { oval(g, x, y, 5.5, 4, INK); oval(g, x, y, 4.5, 3, "#E4C28E"); } r(2, 5, 9, 2, WHITE); });
const MAI = ["いちまい", "にまい", "さんまい", "よんまい", "ごまい"];

const deerYard: RoomMaker = (game) => {
  const keeper = person("fujita", 52, 92);
  game.item(SENBEI, { ja: SENBEI, romaji: "shika senbei", en: "a deer cracker", icon: senbeiArt() });
  const have = () => game.save.bag[SENBEI] ?? 0;
  type Deer = { x: number; base: number; way: 1 | -1; antlers: boolean; bowed: boolean; fed: boolean };
  const deer: Deer[] = [
    { x: 160, base: 96, way: -1, antlers: true, bowed: false, fed: false },
    { x: 224, base: 142, way: -1, antlers: false, bowed: false, fed: false },
    { x: 92, base: 160, way: 1, antlers: false, bowed: false, fed: false },
  ];
  const things = () => deer.map((d) => thing(deerArt(d.way, d.antlers, d.bowed), d.x, d.base, [22, 8]));
  const stall = () => ask(game, "しかせんべい", ["ごまいで にひゃくえんです。", "Go mai de nihyaku en desu.", "Five crackers for ¥200."], [
    reply(["ください", "kudasai", "I will have some"], () => {
      if (!paid(game, 200)) return;
      game.give(SENBEI, 5);
      say(game, "ふじたさん", ["どうぞ。かみの ふくろは ありません。しかが たべて しまいますから。", "Douzo. Kami no fukuro wa arimasen. Shika ga tabete shimaimasu kara.", "Here you are. No paper bag, because the deer would eat it."], keeper);
    }, yen(200)),
    reply(["いいえ、けっこうです", "iie, kekkou desu", "no, thank you"], () => game.closeMenu()),
  ]);
  const bow = (d: Deer, on_: boolean) => {
    d.bowed = on_;
    const i = deer.indexOf(d);
    room.things[fixed + i] = thing(deerArt(d.way, d.antlers, on_), d.x, d.base, [22, 8]);
  };
  function meet(d: Deer) {
    if (d.fed) return say(game, "タマ", ["この しかは もう おなかが いっぱいです。", "Kono shika wa mou onaka ga ippai desu.", "This deer is full now."]);
    ask(game, "しか", d.bowed
      ? ["しかが おじぎして、まって います。", "Shika ga ojigi shite, matte imasu.", "The deer bowed and is waiting."]
      : ["しかが こちらを みて います。", "Shika ga kochira o mite imasu.", "The deer is looking at you."], [
      reply(["おじぎする", "ojigi suru", "bow"], () => { bow(d, true); game.chime("pickup"); meet(d); }),
      reply(["せんべいを あげる", "senbei o ageru", "give a cracker"], () => {
        if (!have()) return say(game, "タマ", ["せんべいが ありません。こやの まえで かいましょう。", "Senbei ga arimasen. Koya no mae de kaimashou.", "I have no crackers. I should buy some at the stall."]);
        const nth = deer.filter((x) => x.fed).length;
        game.take(SENBEI); d.fed = true; bow(d, false); game.chime("good");
        say(game, "タマ", [`${MAI[nth]} あげました。`, `${["ichi mai", "ni mai", "san mai"][nth]} agemashita.`, `I gave one cracker. That makes ${nth + 1}.`]);
        if (deer.every((x) => x.fed)) { remember(game, "deerDays", flag(game, "deerDays", 0) + 1); game.toast("みんなに あげました。 All three deer are happy."); }
      }),
      reply(["てを ひらいて みせる", "te o hiraite miseru", "show your empty hands"], () => { bow(d, false); say(game, "タマ", ["もう ありません。しかは あるいて いきました。", "Mou arimasen. Shika wa aruite ikimashita.", "No more. The deer understood and turned away."]); }),
    ]);
  }
  const room: Room = {
    ja: "しかの ひろば", name: "Deer yard", w: 280, h: 196, floor: ["#E8D3A0", "#E0C892"], wall: "#DCCEFC",
    people: [keeper],
    things: [
      flat(make(276, 36, (g, r) => { for (let x = 6; x < 276; x += 22) { oval(g, x + 5, 18 + (x % 3) * 4, 15, 14, x % 4 ? WISTERIA : PINK); r(x + 3, 24, 4, 12, DARK_WOOD); } r(0, 30, 276, 3, INK); r(0, 31, 276, 1, WOOD); }), 140, 52),
      thing(counterArt(56, "#C9A06E"), 52, 112, [56, 14]), on(senbeiArt(), 38, 98, 112), on(senbeiArt(), 56, 98, 112), on(label("200えん", 7), 70, 99, 112),
      thing(make(40, 18, (g, r) => { oval(g, 20, 10, 20, 8, INK); oval(g, 20, 9, 18, 6.5, STONE); oval(g, 20, 9, 14, 4, LIGHT_BLUE); r(12, 8, 8, 1, WHITE); }), 236, 78, [40, 12]),
    ],
    spots: [
      spot(52, 124, "Buy", "せんべい", stall),
      spot(160, 108, "Look", "しか", () => meet(deer[0])),
      spot(224, 154, "Look", "しか", () => meet(deer[1])),
      spot(92, 172, "Look", "しか", () => meet(deer[2])),
    ],
  };
  const fixed = room.things.length;
  room.things.push(...things());
  return room;
};

/* ── かやぶきの いえ ── */
const FOODS: { id: string; line: Line; raw: string; done: string }[] = [
  { id: "fish", line: ["さかなの しおやき", "sakana no shioyaki", "salt-grilled fish"], raw: "#C6D8F8", done: "#C87848" },
  { id: "mochi", line: ["おもち", "omochi", "a rice cake"], raw: WHITE, done: "#F5B85A" },
];
const FARM_PRICE = 300;

const farm: RoomMaker = (game) => {
  const granny = person("granny", 214, 104);
  let shoes = true, food: (typeof FOODS)[number] | null = null, heat = 0, turned = false;
  const hearth = make(72, 60, () => {});
  const g = hearth.getContext("2d")!;
  const r = (x: number, y: number, w: number, h: number, c: string) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  let flick = 0;
  const draw = () => {
    g.clearRect(0, 0, 72, 60);
    r(35, 0, 2, 16, INK); box(r, 28, 14, 16, 10, "#3A3040"); r(30, 16, 12, 2, STONE);
    box(r, 4, 26, 64, 34, DARK_WOOD); box(r, 10, 30, 52, 26, "#8A7268");
    for (let i = 0; i < 6; i++) r(26 + i * 4, 46 - ((i + Math.floor(flick * 6)) % 3) * 2, 3, 6, i % 2 ? GOLD : CORAL);
    r(24, 50, 26, 3, COCOA);
    if (food) {
      const c = heat < 3 ? food.raw : heat < 7 ? food.done : "#4B2A20";
      r(52, 34, 1, 18, WOOD); oval(g, 52, 39, 7, 5, INK); oval(g, 52, 39, 6, 4, c); if (turned) r(49, 37, 6, 1, COCOA);
      if (heat >= 3) r(52 + Math.sin(flick * 3) * 3, 28, 1, 4, WHITE);
    }
  };
  draw();
  const genkan = () => {
    shoes = !shoes; game.chime("pickup");
    say(game, "タマ", shoes ? ["くつを はきました。", "Kutsu o hakimashita.", "I put my shoes on."] : ["くつを ぬぎました。おじゃまします。", "Kutsu o nugimashita. Ojama shimasu.", "I took off my shoes. Sorry to intrude."]);
  };
  const noShoes = () => {
    if (!shoes) return false;
    say(game, "おばあさん", ["あら、くつを ぬいで ください。", "Ara, kutsu o nuide kudasai.", "Oh, please take your shoes off first, at the entrance."], granny);
    return true;
  };
  function irori() {
    if (noShoes()) return;
    if (!food) return ask(game, "いろり", [`なにを やきますか。ひとつ さんびゃくえんです。`, "Nani o yakimasu ka. Hitotsu sanbyaku en desu.", "What will you grill? Each is ¥300."],
      FOODS.map((f) => reply(f.line, () => { if (!paid(game, FARM_PRICE)) return; food = f; heat = 0; turned = false; game.closeMenu(); game.toast("ひの そばに おきました。 Watch the colour."); }, yen(FARM_PRICE))));
    ask(game, food.line[0], heat < 3 ? ["まだです。", "Mada desu.", "Not yet."] : heat < 7 ? ["いい いろです。", "Ii iro desu.", "A good colour."] : ["こげました。", "Kogemashita.", "It burnt."], [
      reply(["ひっくりかえす", "hikkurikaesu", "turn it over"], () => {
        if (turned || heat < 3) return say(game, "おばあさん", ["もう すこし まちましょう。", "Mou sukoshi machimashou.", "Let's wait a little more."], granny);
        turned = true; heat = 0; draw(); game.chime("pickup"); game.closeMenu();
      }),
      reply(["たべる", "taberu", "eat it"], () => {
        if (heat >= 7) { food = null; draw(); return say(game, "おばあさん", ["あらあら、こげましたね。もう いちど どうぞ。", "Araara, kogemashita ne. Mou ichido douzo.", "Oh dear, it burnt. Try again."], granny); }
        if (!turned || heat < 3) return say(game, "おばあさん", ["りょうほう よく やいて ください。", "Ryouhou yoku yaite kudasai.", "Cook both sides well first."], granny);
        ask(game, "たべる まえに", ["なんと いいますか。", "Nan to iimasu ka.", "What do you say before eating?"], shuffle<Line>([["いただきます", "itadakimasu", "said before eating"], ["ごちそうさま", "gochisousama", "said after eating"], ["いってきます", "ittekimasu", "said when leaving home"]]).map((w) => reply(w, () => {
          if (w[0] !== "いただきます") { game.chime("bad"); return say(game, "おばあさん", ["たべる まえは「いただきます」ですよ。", "Taberu mae wa \"itadakimasu\" desu yo.", "Before eating, we say itadakimasu."], granny); }
          food = null; draw(); game.chime("good");
          say(game, "タマ", ["いただきます。あつくて おいしいです。", "Itadakimasu. Atsukute oishii desu.", "Thank you for the food. It is hot and tasty."]);
        })));
      }),
    ]);
  }
  const talk = () => {
    if (noShoes()) return;
    ask(game, "おばあさん", ["なにを ききたいですか。", "Nani o kikitai desu ka.", "What would you like to hear about?"], [
      reply(["やねは なんですか", "yane wa nan desu ka", "what is the roof made of?"], () => say(game, "おばあさん", ["かやです。ながい くさを たくさん つかいます。", "Kaya desu. Nagai kusa o takusan tsukaimasu.", "Thatch grass. It uses a great deal of long grass."], granny)),
      reply(["いろりは なんですか", "irori wa nan desu ka", "what is the irori?"], () => say(game, "おばあさん", ["ゆかの なかの ひです。あたたかくて、りょうりも できます。", "Yuka no naka no hi desu. Atatakakute, ryouri mo dekimasu.", "A fire set into the floor. It is warm, and you can cook on it."], granny)),
    ]);
  };
  const room: Room = {
    ja: "かやぶきの いえ", name: "Thatched farmhouse", w: 280, h: 204, floor: ["#D9B36E", "#CFA862"], wall: "#6E4636",
    people: [granny],
    things: [
      flat(beam(272), 140, 22),
      flat(windowArt(40, 30), 56, 46), flat(windowArt(40, 30), 224, 46),
      flat(make(44, 34, (_, r) => { box(r, 0, 0, 44, 34, CREAM); r(21, 1, 2, 32, DARK_WOOD); r(1, 11, 42, 1, DARK_WOOD); r(1, 22, 42, 1, DARK_WOOD); }), 140, 49),
      thing(hearth, 140, 128, [64, 34]),
      ...[[106, 148], [174, 148]].map(([x, y]) => flat(make(24, 14, (g_, r_) => { oval(g_, 12, 7, 12, 7, INK); oval(g_, 12, 7, 11, 6, "#7657B8"); r_(10, 6, 4, 2, GOLD); }), x, y)),
      thing(make(30, 34, (g_, r_) => { for (const [x, y] of [[8, 25], [22, 25], [15, 11]]) { oval(g_, x, y, 8, 9, INK); oval(g_, x, y, 7, 8, "#E4C28E"); r_(x - 7, y - 1, 14, 2, DARK_WOOD); } }), 252, 170, [30, 14]),
      flat(make(34, 36, (_, r_) => { r_(2, 4, 30, 2, INK); r_(6, 6, 2, 26, "#C9A06E"); r_(2, 26, 10, 8, "#A87F56"); r_(20, 6, 2, 28, "#C9A06E"); r_(16, 30, 12, 3, STONE); }), 100, 46),
      thing(benchArt(30, DARK_CORAL), 96, 114, [30, 10]), thing(benchArt(30, DARK_CORAL), 184, 114, [30, 10]),
      thing(make(34, 40, (_, r) => { box(r, 0, 0, 34, 40, DARK_WOOD); for (const y of [4, 15, 27]) { box(r, 3, y, 28, 9, "#5B3A2E"); r(14, y + 4, 6, 1, GOLD); } }), 30, 92, [34, 14]),
      thing(make(16, 26, (g_, r_) => { oval(g_, 8, 20, 7, 6, INK); oval(g_, 8, 20, 6, 5, "#C87848"); r_(4, 2, 2, 14, "#A87F56"); r_(8, 0, 2, 16, "#C9A06E"); r_(11, 4, 2, 12, "#A87F56"); }), 254, 92, [16, 8]),
      flat(make(64, 22, (_, r) => { box(r, 0, 0, 64, 22, "#8A7268"); for (const x of [10, 38]) { box(r, x, 6, 7, 11, DARK_WOOD); box(r, x + 9, 6, 7, 11, DARK_WOOD); } }), 72, 192), flat(label("げんかん", 7), 72, 170),
    ],
    spots: [
      spot(72, 186, "Use", "くつ", genkan),
      spot(140, 144, "Use", "いろり", irori, { mark: 76 }),
      spot(214, 116, "Talk", "おばあさん", talk),
    ],
    update(dt) {
      flick += dt;
      if (food && heat < 8) heat += dt;
      draw();
    },
    leave() {
      if (shoes) return true;
      say(game, "おばあさん", ["くつを わすれて いますよ。", "Kutsu o wasurete imasu yo.", "You are forgetting your shoes."], granny);
      return false;
    },
  };
  return room;
};

/* ── はなの こや ── */
interface Bloom { id: string; ja: string; romaji: string; en: string; colour: string }
const BLOOMS: Bloom[] = [
  { id: "purple", ja: "むらさき", romaji: "murasaki", en: "purple", colour: WISTERIA },
  { id: "yellow", ja: "きいろ", romaji: "kiiro", en: "yellow", colour: GOLD },
  { id: "pink", ja: "ピンク", romaji: "pinku", en: "pink", colour: DEEP_PINK },
  { id: "white", ja: "しろ", romaji: "shiro", en: "white", colour: WHITE },
];
const STEMS = ["", "いっぽん", "にほん", "さんぼん", "よんほん", "ごほん"];
const STEMS_R = ["", "ippon", "ni hon", "san bon", "yon hon", "go hon"];
const bouquetArt = (colours: string[]) => make(18, 22, (g, r) => {
  for (let i = 0; i < 5; i++) r(5 + i * 2, 8, 1, 10, DARK_WOOD);
  colours.slice(0, 5).forEach((c, i) => { const [x, y] = [[5, 6], [12, 6], [9, 3], [3, 10], [14, 10]][i]; oval(g, x, y, 3.5, 3.5, INK); oval(g, x, y, 2.5, 2.5, c); r(x, y, 1, 1, COCOA); });
  r(5, 13, 8, 8, INK); r(6, 13, 6, 7, CREAM); r(6, 15, 6, 2, RED);
});
const bucket = (c: string) => make(24, 34, (g, r) => {
  for (let i = 0; i < 6; i++) { const x = 4 + i * 3.2, y = 5 + (i % 3) * 3; r(x, y, 1, 18, DARK_WOOD); oval(g, x, y, 3.4, 3.4, INK); oval(g, x, y, 2.5, 2.5, c); r(x, y, 1, 1, COCOA); }
  box(r, 3, 19, 18, 15, STONE); r(4, 21, 16, 2, "#E4D5CA"); r(4, 29, 16, 1, "#857A80");
});

const flowers: RoomMaker = (game) => {
  const florist = person("florist", 218, 100);
  let hand: Bloom[] = [], order: { bloom: Bloom; n: number } | null = null;
  const inHand = () => hand.length ? `てに ${STEMS[hand.length]} (${BLOOMS.filter((b) => hand.includes(b)).map((b) => `${b.en} x${hand.filter((h) => h === b).length}`).join(", ")})` : "てには なにも ありません。 (nothing in hand)";
  function pick(b: Bloom) {
    game.menu(`${b.ja}の はな`, [
      reply(["いっぽん とる", "ippon toru", "take one stem"], () => { if (hand.length >= 5) return game.toast("ごほん まで です。 Five stems at most."); hand.push(b); game.chime("pickup"); game.speak(STEMS[hand.length]); pick(b); }),
      reply(["いっぽん もどす", "ippon modosu", "put one back"], () => { const i = hand.indexOf(b); if (i >= 0) hand.splice(i, 1); pick(b); }),
    ], inHand());
  }
  const newOrder = () => {
    order = { bloom: BLOOMS[Math.floor(Math.random() * BLOOMS.length)], n: 1 + Math.floor(Math.random() * 5) };
    hand = [];
    say(game, "ちゅうもん", [`${order.bloom.ja}の はなを ${STEMS[order.n]} ください。`, `${order.bloom.romaji} no hana o ${STEMS_R[order.n]} kudasai.`, `An order: ${order.n} ${order.bloom.en}. Pick them and wrap them at the table.`], florist);
  };
  const counter = () => ask(game, "はなやさん", ["ちゅうもん、てつだって くれますか。", "Chuumon, tetsudatte kuremasu ka.", "Would you help me with an order?"], [
    order ? reply(["ちゅうもんを もう いちど", "chuumon o mou ichido", "hear the order again"], () => say(game, "ちゅうもん", [`${order!.bloom.ja}の はなを ${STEMS[order!.n]} ください。`, `${order!.bloom.romaji} no hana o ${STEMS_R[order!.n]} kudasai.`, `${order!.n} ${order!.bloom.en}.`], florist))
      : reply(["はい、てつだいます", "hai, tetsudaimasu", "yes, I will help (earn ¥300)"], newOrder),
    reply(["いいえ", "iie", "no"], () => game.closeMenu()),
  ]);
  function wrap() {
    if (!hand.length) return say(game, "タマ", ["さきに はなを とりましょう。", "Saki ni hana o torimashou.", "Take some flowers from the buckets first."]);
    if (order) {
      const right = hand.length === order.n && hand.every((b) => b === order!.bloom);
      if (!right) { game.chime("bad"); hand = []; return say(game, "はなやさん", ["ちょっと ちがいます。もう いちど おねがいします。", "Chotto chigaimasu. Mou ichido onegai shimasu.", "Not quite. The flowers went back; please try again."], florist); }
      order = null; hand = []; game.earn(300); game.chime("coin");
      return say(game, "はなやさん", ["ありがとう。さんびゃくえんです。", "Arigatou. Sanbyaku en desu.", "Thank you. Here is ¥300 for your work."], florist);
    }
    ask(game, "つつむ", ["はなたばは よんひゃくえんです。リボンは どちらに しますか。", "Hanataba wa yonhyaku en desu. Ribon wa dochira ni shimasu ka.", "A bouquet is ¥400. Which ribbon?"], ([["あかい リボン", "akai ribon", "a red ribbon"], ["あおい リボン", "aoi ribon", "a blue ribbon"]] as Line[]).map((w) => reply(w, () => {
      if (!paid(game, 400)) return;
      const id = "はなたば";
      game.item(id, { ja: id, romaji: "hanataba", en: "a bouquet", icon: bouquetArt(hand.map((b) => b.colour)) });
      game.give(id); hand = []; game.chime("good");
      say(game, "はなやさん", [`${w[0]}ですね。はい、どうぞ。`, `${w[1]} desu ne. Hai, douzo.`, `With ${w[2]}. Here you are.`], florist);
    }, yen(400))));
  }
  const press = () => inOrder(game, "おしばな", [
    ["はなを かみに おく", "hana o kami ni oku", "lay a flower on paper"],
    ["もう いちまい かみを のせる", "mou ichimai kami o noseru", "put another sheet on top"],
    ["おもい ほんを のせる", "omoi hon o noseru", "weigh it with a heavy book"],
    ["なんにちか まつ", "nannichi ka matsu", "wait some days"],
  ], () => {
    const id = "おしばなの しおり";
    if (game.save.bag[id]) return say(game, "はなやさん", ["よく できました。", "Yoku dekimashita.", "Well done. That is how you press flowers."], florist);
    game.item(id, { ja: id, romaji: "oshibana no shiori", en: "a pressed flower bookmark", icon: paperArt(10, 18, CREAM, DEEP_PINK) });
    game.give(id); game.chime("good");
    say(game, "はなやさん", ["じょうず ですね。まえに つくった しおりを どうぞ。", "Jouzu desu ne. Mae ni tsukutta shiori o douzo.", "Well done. Have this bookmark I made earlier."], florist);
  });
  const room: Room = {
    ja: "はなの こや", name: "Flower hut", w: 272, h: 200, floor: ["#F0E6DE", "#E4D5CA"], wall: "#FFE6EC",
    people: [florist],
    things: [
      flat(make(260, 22, (g, r) => { r(0, 2, 260, 2, DARK_WOOD); for (let x = 8; x < 256; x += 18) { r(x + 2, 3, 1, 8, DARK_WOOD); oval(g, x + 2, 13, 4, 7, [WISTERIA, "#C9A06E", CORAL, PINK][(x / 18 | 0) % 4]); } }), 136, 26),
      flat(windowArt(38, 28), 42, 52), flat(windowArt(38, 28), 230, 52), flat(label("はなの こや", 9, CREAM), 136, 46),
      ...BLOOMS.map((b, i) => thing(bucket(b.colour), 42 + i * 36, 90, [24, 12])),
      ...BLOOMS.map((b, i) => flat(label(b.ja, 6), 42 + i * 36, 101)),
      thing(counterArt(52, "#AE98DC"), 218, 118, [52, 14]), on(label("ちゅうもん", 7), 218, 105, 118),
      thing(tableArt(56, 24), 72, 160, [56, 16]), on(bouquetArt([PINK, WHITE, GOLD]), 60, 148, 160), on(paperArt(14, 10, CREAM), 84, 148, 160),
      thing(tableArt(40, 20, CREAM), 214, 168, [40, 12]), on(make(22, 8, (_, r) => { box(r, 0, 0, 22, 8, "#4F7BD9"); r(2, 5, 18, 1, WHITE); }), 214, 158, 168),
      thing(vaseArt(CORAL), 22, 186, [14, 8]), thing(vaseArt(WISTERIA, "#D9553A"), 254, 186, [14, 8]),
    ],
    spots: [
      ...BLOOMS.map((b, i) => spot(42 + i * 36, 110, "Take", b.ja, () => pick(b), { reach: 12 })),
      spot(218, 132, "Talk", "ちゅうもん", counter),
      spot(72, 174, "Use", "つつむ", wrap),
      spot(214, 182, "Use", "おしばな", press),
    ],
  };
  return room;
};

export const hillRooms: Record<string, RoomMaker> = { "east3-shrine": shrine, "east3-deer": deerYard, "east3-farm": farm, "east3-flower": flowers };
