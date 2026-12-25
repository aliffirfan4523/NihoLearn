/** Rooms of the north side: the castle and its top floor, the moat boats, the tea house and the dress-up house. */
import { BLUE, COCOA, CORAL, CREAM, DARK_CORAL, DARK_GOLD, DARK_WISTERIA, DARK_WOOD, DEEP_PINK, GOLD, INK, LIGHT_BLUE, LILAC, PINK, RED, STONE, WHITE, WISTERIA, WOOD, label, make, type Game, type Room, type RoomMaker } from "../rooms/api";
import { ask, benchArt, box, counterArt, flat, floorMat, on, oval, paperArt, reply, spot, tableArt, thing, vaseArt, windowArt, type Line } from "../rooms/places-kit";
import { barrel, beam, flag, jars, moving, paid, person, poster, remember, say, standLamp, yen } from "./old2-kit";

/* ── こがねぼし じょう ── */
const TICKET = 600;
/** Set on the way up the stairs, so that coming down again needs no new ticket. */
let upstairs = false;
const armour = () => make(30, 44, (g, r) => {
  box(r, 3, 38, 24, 6, DARK_WOOD); box(r, 9, 28, 5, 11, COCOA); box(r, 16, 28, 5, 11, COCOA);
  box(r, 6, 14, 18, 16, RED); for (let y = 18; y < 29; y += 4) r(7, y, 16, 1, GOLD); box(r, 2, 14, 6, 11, DARK_CORAL); box(r, 22, 14, 6, 11, DARK_CORAL);
  box(r, 9, 7, 12, 8, "#3A2C3C"); oval(g, 15, 7, 8, 5, INK); oval(g, 15, 6, 7, 4, "#4B4470"); r(8, 0, 2, 6, GOLD); r(20, 0, 2, 6, GOLD); r(13, 3, 4, 3, GOLD);
});
const fishStand = () => make(30, 38, (_, r) => {
  box(r, 4, 28, 22, 10, DARK_WOOD); box(r, 9, 16, 12, 13, GOLD); box(r, 12, 7, 9, 11, GOLD); box(r, 14, 1, 14, 7, DARK_GOLD); r(12, 22, 2, 2, INK); for (let y = 12; y < 27; y += 4) r(13, y, 6, 1, DARK_GOLD);
});
const stairs = (up: boolean) => make(48, 46, (_, r) => {
  box(r, 0, 0, 48, 46, "#3A2C3C");
  for (let i = 0; i < 7; i++) { const wide = up ? 44 - i * 3 : 26 + i * 3; box(r, 24 - wide / 2, up ? 39 - i * 6 : i * 6 + 1, wide, 6, i % 2 ? WOOD : "#D9A875"); }
  r(0, 0, 3, 46, RED); r(45, 0, 3, 46, RED);
});
const shoeShelf = () => make(52, 34, (_, r) => {
  box(r, 0, 0, 52, 34, DARK_WOOD); for (const y of [4, 19]) for (let x = 4; x < 46; x += 12) { r(x, y, 10, 11, COCOA); r(x + 1, y + 7, 8, 3, [RED, BLUE, CREAM, GOLD][(x + y) % 4]); }
});

const castle: RoomMaker = (game) => {
  const clerk = person("clerk", 56, 104), guide = person("host-castle", 214, 108);
  let ticket = upstairs, shoes = upstairs;
  upstairs = false;
  const desk = () => {
    if (ticket) return say(game, "うけつけの ひと", ["ごゆっくり ごらん ください。", "Goyukkuri goran kudasai.", "Please take your time looking round."], clerk);
    ask(game, "うけつけ", ["いらっしゃいませ。なんめいさまですか。", "Irasshaimase. Nanmei-sama desu ka.", "Welcome. How many people?"], [
      reply(["おとな ひとりです。", "Otona hitori desu.", "One adult."], () => {
        if (!paid(game, TICKET)) return;
        ticket = true;
        say(game, "うけつけの ひと", [shoes ? "ありがとうございます。" : "ありがとうございます。こちらで くつを おぬぎ ください。", shoes ? "Arigatou gozaimasu." : "Arigatou gozaimasu. Kochira de kutsu o onugi kudasai.", shoes ? "Thank you." : "Thank you. Please take off your shoes here."], clerk);
      }, yen(TICKET)),
    ]);
  };
  const shelf = () => ask(game, "くつばこ", shoes ? ["くつを はきますか。", "Kutsu o hakimasu ka.", "Put your shoes on?"] : ["くつを ぬぎますか。", "Kutsu o nugimasu ka.", "Take your shoes off?"], [
    reply(shoes ? ["くつを はきます。", "Kutsu o hakimasu.", "I put on my shoes."] : ["くつを ぬぎます。", "Kutsu o nugimasu.", "I take off my shoes."], () => { shoes = !shoes; game.closeMenu(); game.chime("pickup"); game.toast(shoes ? "Shoes off and on the shelf." : "Shoes on again."); }),
  ]);
  const climb = () => {
    if (!ticket) return say(game, "がいど", ["さきに きっぷを かって ください。", "Saki ni kippu o katte kudasai.", "Please buy a ticket first."], guide);
    if (!shoes) return say(game, "がいど", ["くつを おぬぎ ください。", "Kutsu o onugi kudasai.", "Please take off your shoes."], guide);
    game.enter("old2-tower");
  };
  const stamp = () => {
    const had = flag(game, "stamp", false);
    ask(game, "スタンプ", had ? ["もう おしましたね。", "Mou oshimashita ne.", "You have stamped already."] : ["きねんの スタンプです。", "Kinen no sutanpu desu.", "A stamp to remember your visit."], had ? [] : [
      reply(["ぽん！ おします。", "Pon! Oshimasu.", "Stamp it."], () => {
        remember(game, "stamp", true);
        game.item("おしろの スタンプ", { ja: "おしろの スタンプ", romaji: "oshiro no sutanpu", en: "a castle stamp", icon: paperArt(14, 18, CREAM, RED) });
        game.give("おしろの スタンプ"); game.chime("good"); game.closeMenu(); game.toast("おしろの スタンプ！ A castle stamp is in your bag.");
      }),
    ]);
  };
  const room: Room = {
    ja: "こがねぼし じょう", name: "Goldstar Castle", w: 300, h: 212, floor: ["#C08A5A", "#B47E50"], wall: "#FFF3DC",
    people: [clerk, guide],
    things: [
      flat(beam(292), 150, 22),
      flat(label("こがねぼし じょう", 8), 150, 16),
      flat(stairs(true), 150, 62),
      flat(windowArt(30, 26), 96, 42), flat(windowArt(30, 26), 204, 42),
      thing(armour(), 246, 96, [28, 10]), thing(fishStand(), 280, 96, [26, 10]),
      thing(counterArt(56, DARK_WISTERIA), 56, 124, [56, 12]), on(label("きっぷ 600えん", 6), 56, 117, 124),
      thing(shoeShelf(), 40, 180, [52, 16]),
      // A model of the castle under glass, a painted screen and lamps.
      thing(make(58, 40, (g, r) => { box(r, 4, 26, 50, 14, DARK_WOOD); box(r, 14, 17, 30, 10, WHITE); box(r, 8, 13, 42, 5, "#4B4470"); box(r, 21, 8, 16, 6, WHITE); box(r, 16, 4, 26, 5, "#4B4470"); r(19, 1, 3, 3, GOLD); r(36, 1, 3, 3, GOLD); }), 204, 156, [58, 14]),
      flat(make(34, 30, (g, r) => { box(r, 0, 0, 34, 30, GOLD); r(11, 1, 1, 28, DARK_GOLD); r(22, 1, 1, 28, DARK_GOLD); r(3, 20, 20, 3, DARK_WOOD); for (const [x, y] of [[6, 10], [16, 14], [24, 8]]) oval(g, x, y, 4, 4, PINK); }), 46, 48),
      flat(poster(CREAM, RED), 252, 40),
      thing(standLamp(), 20, 86, [10, 6]), thing(standLamp(), 112, 86, [10, 6]), thing(standLamp(), 188, 86, [10, 6]),
      thing(tableArt(34), 262, 176, [34, 12]), on(paperArt(12, 8, WHITE, RED), 262, 164, 176),
    ],
    spots: [
      spot(56, 136, "Buy", "うけつけ", desk),
      spot(40, 192, "Use", "くつばこ", shelf, { reach: 18 }),
      spot(150, 70, "Climb", "かいだん", climb),
      spot(246, 108, "Look", "よろい", () => say(game, "タマ", ["あかい よろいです。かっこいい！", "Akai yoroi desu. Kakkoii!", "Red armour. So cool!"])),
      spot(282, 112, "Look", "しゃちほこ", () => say(game, "タマ", ["きんの しゃちほこです。やねの うえに います。", "Kin no shachihoko desu. Yane no ue ni imasu.", "A golden roof fish. They sit on top of the roof."])),
      spot(262, 188, "Use", "スタンプ", stamp),
    ],
  };
  return room;
};

const VIEWS: [string, Line][] = [
  ["きた", ["きたに おほりが みえます。", "Kita ni ohori ga miemasu.", "To the north you can see the moat."]],
  ["ひがし", ["ひがしから あさひが のぼります。", "Higashi kara asahi ga noborimasu.", "The morning sun rises from the east."]],
  ["みなみ", ["みなみに こうえんと にぎやかな まちが みえます。", "Minami ni kouen to nigiyaka na machi ga miemasu.", "To the south are the park and the lively town."]],
  ["にし", ["にしの そらが きれいです。", "Nishi no sora ga kirei desu.", "The western sky is pretty."]],
];
/** What is seen from each window. */
const scene = (kind: number) => make(46, 34, (g, r) => {
  box(r, 0, 0, 46, 34, DARK_WOOD); r(3, 3, 40, 28, ["#9DB9F2", "#FFC2CF", "#C6D8F8", "#FFB938"][kind]);
  if (kind === 0) { r(3, 20, 40, 11, BLUE); for (let x = 6; x < 40; x += 9) r(x, 25, 5, 1, WHITE); r(3, 17, 40, 4, STONE); }
  if (kind === 1) { oval(g, 23, 22, 9, 9, GOLD); r(3, 23, 40, 8, WISTERIA); }
  if (kind === 2) { for (let x = 4; x < 40; x += 9) { box(r, x, 18 + (x % 3) * 2, 8, 13 - (x % 3) * 2, CREAM); r(x, 17 + (x % 3) * 2, 8, 3, x % 2 ? DARK_CORAL : DARK_WISTERIA); } oval(g, 10, 29, 6, 4, DEEP_PINK); }
  if (kind === 3) { oval(g, 30, 14, 6, 6, CORAL); r(3, 24, 40, 7, DARK_WISTERIA); oval(g, 12, 24, 10, 6, DARK_WISTERIA); }
  r(22, 3, 2, 28, DARK_WOOD);
});
const tower: RoomMaker = (game) => {
  const guide = person("host-castle", 150, 120);
  const QUIZ: [Line, Line[], number] = [
    ["クイズです。やねの きんの さかなは なんですか。", "Kuizu desu. Yane no kin no sakana wa nan desu ka.", "A quiz. What are the golden fish on the roof called?"],
    [["しゃちほこ", "shachihoko", "shachihoko"], ["こいのぼり", "koinobori", "carp streamer"], ["きんぎょ", "kingyo", "goldfish"]], 0];
  const quiz = () => ask(game, "がいどさん", QUIZ[0], QUIZ[1].map((a, i) => reply(a, () => {
    if (i !== QUIZ[2]) { game.chime("bad"); return say(game, "がいどさん", ["おしいです。したの へやで みましたね。", "Oshii desu. Shita no heya de mimashita ne.", "Close. You saw one in the room below."], guide); }
    game.chime("good");
    if (flag(game, "quiz", false)) return say(game, "がいどさん", ["せいかいです！", "Seikai desu!", "Correct!"], guide);
    remember(game, "quiz", true); game.earn(200);
    say(game, "がいどさん", ["せいかいです！ にひゃくえん あげます。", "Seikai desu! Nihyaku en agemasu.", "Correct! Here is ¥200."], guide);
  })));
  const window_ = (i: number) => () => say(game, "タマ", VIEWS[i][1]);
  const room: Room = {
    ja: "てんしゅの うえ", name: "Top of the keep", w: 260, h: 180, floor: ["#D9A875", "#C99A68"], wall: "#FFF3DC", shut: true, start: { x: 130, y: 150 },
    people: [guide],
    things: [
      flat(beam(252), 130, 22),
      ...VIEWS.map(([name], i) => flat(scene(i), 40 + i * 60, 46)),
      ...VIEWS.map(([name], i) => flat(label(name, 6), 40 + i * 60, 58)),
      flat(stairs(false), 40, 168),
      thing(vaseArt(PINK), 240, 92, [12, 6]),
      flat(floorMat(100, 46, DARK_CORAL), 150, 142),
      thing(standLamp(), 20, 92, [10, 6]),
      thing(make(26, 30, (g, r) => { r(12, 14, 2, 14, INK); r(5, 28, 16, 2, INK); for (let i = 0; i < 18; i++) r(3 + i, 14 - i * 0.6, 5, 5, DARK_GOLD); r(20, 2, 6, 7, INK); }), 222, 158, [20, 8]),
    ],
    spots: [
      ...VIEWS.map(([name], i) => spot(40 + i * 60, 70, "Look", name, window_(i))),
      spot(150, 134, "Talk", "がいどさん", quiz),
      spot(76, 154, "Go down", "かいだん", () => { upstairs = true; game.enter("old2-castle"); }),
    ],
  };
  return room;
};

/* ── おほり ぶね ── */
const FARE = 700;
let aboard = false;
const jackets = () => make(48, 30, (_, r) => {
  r(0, 1, 48, 3, DARK_WOOD); for (let x = 3; x < 40; x += 15) { box(r, x, 4, 12, 18, "#F5B85A"); r(x + 5, 5, 2, 16, INK); r(x + 1, 13, 10, 2, CORAL); }
});
const boat: RoomMaker = (game) => {
  const man = person("driver", 112, 148);
  let ticket = false, jacket = false;
  const river = moving(292, 62, (g, r, t) => {
    r(0, 0, 292, 62, BLUE); r(0, 0, 292, 8, "#857A80"); for (let x = 0; x < 292; x += 14) r(x, 2, 1, 6, INK);
    for (let i = 0; i < 46; i++) r((i * 53 + t * 9) % 288, 12 + ((i * 17) % 46), 7, 1, i % 3 ? LIGHT_BLUE : "#3D5FB0");
    const y = 24 + Math.sin(t * 2) * 1.5;
    oval(g, 146, y + 14, 56, 12, INK); oval(g, 146, y + 12, 54, 10, WOOD); oval(g, 146, y + 12, 46, 6, DARK_WOOD); r(110, y - 14, 3, 26, INK); r(180, y - 14, 3, 26, INK); box(r, 102, y - 20, 90, 9, RED); r(106, y - 17, 82, 2, GOLD);
  });
  const desk = () => {
    if (ticket) return say(game, "せんどうさん", ["ライフジャケットを きて、ふねに のって ください。", "Raifu jaketto o kite, fune ni notte kudasai.", "Put on a life jacket and get on the boat."], man);
    ask(game, "のりば", ["おひとり ななひゃくえんです。のられますか。", "Ohitori nanahyaku en desu. Noraremasu ka.", "It is ¥700 per person. Would you like to ride?"], [
      reply(["はい、おねがいします。", "Hai, onegaishimasu.", "Yes, please."], () => { if (!paid(game, FARE)) return; ticket = true; say(game, "せんどうさん", ["ありがとう。まず ライフジャケットを きてね。", "Arigatou. Mazu raifu jaketto o kite ne.", "Thanks. First put on a life jacket."], man); }, yen(FARE)),
      reply(["また あとで きます。", "Mata ato de kimasu.", "I'll come back later."], () => game.closeMenu()),
    ]);
  };
  const wear = () => {
    if (jacket) return say(game, "タマ", ["もう きて います。", "Mou kite imasu.", "I'm already wearing it."]);
    jacket = true; game.chime("pickup"); say(game, "タマ", ["ライフジャケットを きました。", "Raifu jaketto o kimashita.", "I put on the life jacket."]);
  };
  const board = () => {
    if (!ticket) return say(game, "せんどうさん", ["さきに きっぷを おねがいします。", "Saki ni kippu o onegaishimasu.", "A ticket first, please."], man);
    if (!jacket) return say(game, "せんどうさん", ["ライフジャケットを きて ください。", "Raifu jaketto o kite kudasai.", "Please put on a life jacket."], man);
    aboard = true; game.enter("old2-ride");
  };
  const room: Room = {
    ja: "おほり ぶね", name: "Moat boats", w: 300, h: 214, floor: ["#C08A5A", "#B47E50"], wall: "#9DB9F2",
    people: [man],
    things: [
      // The water runs along the back, under the far wall of the moat.
      flat(river.img, 150, 120), thing(make(1, 1, () => {}), 150, 120, [296, 66]),
      flat(label("おほり ぶね", 8), 150, 24),
      thing(counterArt(52, BLUE), 58, 168, [52, 12]), on(label("700えん", 6), 58, 161, 168),
      thing(jackets(), 250, 160, [48, 8]),
      thing(benchArt(44), 262, 198, [44, 8]),
      thing(barrel(), 16, 138, [18, 8]), thing(barrel("#A87F56"), 34, 134, [18, 8]), thing(barrel(), 284, 136, [18, 8]),
      thing(standLamp(), 116, 130, [10, 6]), thing(standLamp(), 186, 130, [10, 6]),
      flat(make(22, 22, (g) => { oval(g, 11, 11, 11, 11, INK); oval(g, 11, 11, 10, 10, RED); g.fillStyle = WHITE; g.fillRect(9, 1, 4, 20); g.fillRect(1, 9, 20, 4); oval(g, 11, 11, 5, 5, INK); oval(g, 11, 11, 4, 4, "#C08A5A"); }), 270, 120),
      thing(make(40, 14, (g, r) => { for (const x of [10, 28]) { oval(g, x, 8, 9, 5, INK); oval(g, x, 8, 8, 4, "#E4C28E"); oval(g, x, 8, 3, 1.5, DARK_WOOD); } }), 38, 200, [36, 8]),
    ],
    spots: [
      spot(58, 180, "Buy", "きっぷ", desk),
      spot(250, 172, "Wear", "ライフジャケット", wear),
      spot(150, 130, "Board", "ふね", board),
    ],
    update: river.step,
  };
  return room;
};
const SIGHTS: [Line, number][] = [
  [["ひだりを ごらん ください。おしろの しろい かべです。", "Hidari o goran kudasai. Oshiro no shiroi kabe desu.", "Look to your left. The white walls of the castle."], 0],
  [["おおきい いしがきですね。", "Ookii ishigaki desu ne.", "What a big stone wall."], 1],
  [["はしの したを とおります。あたまに きを つけて！", "Hashi no shita o toorimasu. Atama ni ki o tsukete!", "We go under the bridge. Mind your head!"], 2],
  [["さくらの はなが みずに うかんで います。", "Sakura no hana ga mizu ni ukande imasu.", "Cherry blossom floats on the water."], 3],
];
const ride: RoomMaker = (game) => {
  const man = person("driver", 66, 112);
  let at = 0;
  if (!aboard) at = SIGHTS.length;
  aboard = false;
  const view = moving(260, 90, (g, r, t) => {
    const kind = SIGHTS[Math.min(at, SIGHTS.length - 1)][1];
    r(0, 0, 260, 90, "#C6D8F8"); r(0, 62, 260, 28, BLUE);
    for (let i = 0; i < 26; i++) r((i * 67 - t * 26 + 2600) % 260, 66 + ((i * 13) % 22), 8, 1, i % 2 ? LIGHT_BLUE : WHITE);
    const x = 260 - ((t * 22) % 400);
    if (kind === 0) { box(r, x, 30, 110, 24, WHITE); box(r, x - 4, 22, 118, 9, "#4B4470"); for (let i = x + 12; i < x + 100; i += 20) box(r, i, 36, 7, 10, COCOA); r(0, 54, 260, 9, STONE); }
    if (kind === 1) { r(0, 18, 260, 44, "#A39699"); for (let j = 18, row = 0; j < 60; j += 11, row++) for (let i = -((t * 22) % 20) - (row % 2) * 9; i < 260; i += 20) box(r, i, j, 20, 12, (row + Math.floor(i / 20)) % 2 ? STONE : "#A39699"); }
    if (kind === 2) { r(x, 24, 90, 12, RED); r(x, 36, 90, 4, DARK_WOOD); for (const i of [6, 76]) r(x + i, 36, 8, 30, DARK_WOOD); for (let i = 2; i < 90; i += 14) r(x + i, 14, 4, 12, RED); r(x, 14, 90, 3, GOLD); r(0, 54, 260, 8, STONE); }
    if (kind === 3) { r(0, 50, 260, 12, STONE); for (let i = 0; i < 4; i++) { const bx = ((i * 90 - t * 22) % 360 + 360) % 360 - 40; r(bx + 14, 34, 5, 22, DARK_WOOD); oval(g, bx + 16, 30, 24, 18, PINK); oval(g, bx + 8, 24, 10, 8, WHITE); } for (let i = 0; i < 40; i++) r((i * 41 - t * 26 + 2600) % 260, 64 + ((i * 7) % 24), 3, 2, PINK); }
    r(0, 0, 260, 3, INK); r(0, 87, 260, 3, INK); r(0, 0, 3, 90, INK); r(257, 0, 3, 90, INK);
  });
  const next = () => {
    if (at >= SIGHTS.length) return say(game, "せんどうさん", ["おつかれさまでした。あしもとに きを つけて おおり ください。", "Otsukaresama deshita. Ashimoto ni ki o tsukete oori kudasai.", "Thank you. Watch your step as you get off."], man);
    const line = SIGHTS[at][0];
    ask(game, "せんどうさん", line, [reply(["わあ！", "Waa!", "Wow!"], () => { game.closeMenu(); game.chime("pickup"); at++; if (at === SIGHTS.length) say(game, "せんどうさん", ["ごじょうせん、ありがとうございました。", "Gojousen, arigatou gozaimashita.", "Thank you for riding with us."], man); })]);
  };
  const room: Room = {
    ja: "ふねの うえ", name: "On the boat", w: 280, h: 196, floor: ["#7A4B3A", "#8F6A4A"], wall: "#D9553A", shut: true, start: { x: 140, y: 172 },
    people: [man],
    things: [
      flat(view.img, 140, 96),
      thing(benchArt(60, CORAL), 140, 140, [60, 8]), thing(benchArt(60, CORAL), 214, 140, [60, 8]),
    ],
    spots: [
      spot(66, 128, "Listen", "せんどうさん", next),
      spot(232, 172, "Get off", "おりる", () => (at < SIGHTS.length ? say(game, "せんどうさん", ["まだですよ。すわった まま おまちください。", "Mada desu yo. Suwatta mama omachi kudasai.", "Not yet. Please stay seated."], man) : game.enter("old2-boat"))),
    ],
    update: view.step,
  };
  return room;
};

/* ── うめみ ぢゃや ── */
const SWEETS = [
  { ja: "みたらし だんご", romaji: "mitarashi dango", en: "dumplings in sweet soy sauce", price: 300 },
  { ja: "さんしょく もち", romaji: "sanshoku mochi", en: "three rice cakes", price: 350 },
  { ja: "ほうじちゃ", romaji: "houjicha", en: "roasted tea", price: 200 },
];
const plate = (kind: number) => make(20, 12, (g, r) => {
  oval(g, 10, 9, 10, 3, INK); oval(g, 10, 8, 9, 2.5, WHITE);
  if (kind === 2) { box(r, 6, 0, 9, 9, DARK_WISTERIA); r(8, 1, 5, 2, "#A9702C"); }
  else { r(1, 5, 18, 1, DARK_WOOD); for (let i = 0; i < 3; i++) { oval(g, 5 + i * 5, 5, 3, 3, INK); oval(g, 5 + i * 5, 5, 2, 2, kind ? [PINK, WHITE, GOLD][i] : "#C97F1E"); } }
});
const tea: RoomMaker = (game) => {
  const host = person("host-riceCake", 70, 100);
  let order = -1, served = false, t = 0;
  const things = [
    flat(beam(272), 140, 22), flat(label("うめみ ぢゃや", 8), 140, 36), flat(windowArt(52, 34), 206, 46),
    thing(counterArt(70, WOOD), 70, 122, [70, 12]), on(plate(0), 50, 110, 122), on(plate(1), 72, 110, 122), on(plate(2), 92, 110, 122),
    flat(floorMat(96, 62, RED), 206, 176),
    thing(benchArt(58, RED), 206, 150, [58, 8]),
    thing(vaseArt(PINK, DARK_CORAL), 262, 90, [12, 6]),
    thing(jars(60, [DARK_WISTERIA, CREAM, DARK_CORAL]), 140, 80, [60, 10]),
    thing(make(44, 42, (g, r) => { r(21, 8, 2, 34, DARK_WOOD); oval(g, 22, 10, 21, 9, INK); oval(g, 22, 9, 19, 7.5, RED); for (let x = 7; x < 40; x += 7) r(x, 5, 1, 7, "#F06A7B"); }), 250, 142, [6, 4]),
    thing(tableArt(34), 46, 172, [34, 12]), on(plate(2), 46, 160, 172), thing(benchArt(30, RED), 46, 190, [30, 6]),
    thing(standLamp(), 20, 90, [10, 6]),
  ];
  let dish = things[0];
  const counter = () => {
    if (order >= 0) return say(game, "おみせの ひと", ["あかい いすで おまちください。", "Akai isu de omachi kudasai.", "Please wait on the red bench."], host);
    ask(game, "おしながき", ["いらっしゃいませ。ごちゅうもんは おきまりですか。", "Irasshaimase. Gochuumon wa okimari desu ka.", "Welcome. Are you ready to order?"],
      SWEETS.map((s, i) => ({ ...reply([`${s.ja} を ください。`, `${s.romaji} o kudasai.`, s.en], () => { if (!paid(game, s.price)) return; order = i; t = 0; say(game, "おみせの ひと", ["かしこまりました。おかけに なって おまちください。", "Kashikomarimashita. Okake ni natte omachi kudasai.", "Certainly. Please have a seat and wait."], host); }, yen(s.price)), icon: plate(i) })));
  };
  const sit = () => {
    if (order < 0) return say(game, "タマ", ["さきに ちゅうもん します。", "Saki ni chuumon shimasu.", "I'll order first."]);
    if (!served) return say(game, "タマ", ["もう すこしで きます。", "Mou sukoshi de kimasu.", "It's coming soon."]);
    ask(game, "いすの うえ", ["たべる まえに、なんと いいますか。", "Taberu mae ni, nan to iimasu ka.", "What do you say before eating?"], [
      reply(["いただきます。", "Itadakimasu.", "Thank you for the food (before)."], () => ask(game, "もぐもぐ", ["おいしい！ たべた あとは？", "Oishii! Tabeta ato wa?", "Tasty! And after eating?"], [
        reply(["ごちそうさまでした。", "Gochisousama deshita.", "Thank you for the meal (after)."], () => { served = false; order = -1; things.splice(things.indexOf(dish), 1); game.chime("good"); say(game, "おみせの ひと", ["ありがとうございました。", "Arigatou gozaimashita.", "Thank you very much."], host); }),
        reply(["いってきます。", "Ittekimasu.", "I'm off."], () => { game.chime("bad"); sit(); }),
      ])),
      reply(["おやすみなさい。", "Oyasuminasai.", "Good night."], () => { game.chime("bad"); sit(); }),
    ]);
  };
  const room: Room = {
    ja: "うめみ ぢゃや", name: "Plum-view tea house", w: 280, h: 196, floor: ["#D9A875", "#C99A68"], wall: "#FFF0E0",
    people: [host], things,
    spots: [spot(70, 134, "Order", "おしながき", counter), spot(206, 166, "Sit", "いす", sit)],
    update(dt) {
      if (order < 0 || served || (t += dt) < 2) return;
      served = true; dish = on(plate(order), 206, 141, 150); things.push(dish); game.chime("bell"); game.toast("おまたせしました。 Here you are.");
    },
  };
  return room;
};

/* ── へんしん かん ── */
const COSTUMES = [
  { ja: "とのさま", romaji: "tonosama", en: "a lord", colour: DARK_WISTERIA },
  { ja: "おひめさま", romaji: "ohimesama", en: "a princess", colour: DEEP_PINK },
  { ja: "にんじゃ", romaji: "ninja", en: "a ninja", colour: "#4B4470" },
];
const rack = () => make(70, 40, (_, r) => {
  r(0, 2, 70, 3, INK); for (const x of [2, 66]) r(x, 2, 3, 38, DARK_WOOD);
  [DARK_WISTERIA, DEEP_PINK, "#4B4470", GOLD, RED].forEach((c, i) => { const x = 7 + i * 12; r(x + 4, 4, 2, 4, INK); box(r, x, 7, 11, 24, c); box(r, x - 1, 9, 4, 10, c); r(x + 5, 9, 1, 20, CREAM); });
});
const curtain = () => make(46, 56, (_, r) => { r(0, 0, 46, 4, INK); box(r, 2, 3, 42, 53, WISTERIA); for (let x = 8; x < 42; x += 8) r(x, 5, 3, 49, DARK_WISTERIA); });
/** Tama in her costume, as the photo shows her. */
const photo = (colour: string, kind: number, pose: number) => make(22, 26, (_, r) => {
  box(r, 0, 0, 22, 26, WHITE); r(2, 2, 18, 19, "#FFE0A8");
  r(6, 6, 10, 8, WHITE); r(6, 3, 3, 4, "#F08030"); r(13, 3, 3, 4, "#4B2A20"); r(8, 9, 2, 2, INK); r(13, 9, 2, 2, INK); box(r, 5, 13, 12, 8, colour);
  if (kind === 0) { r(9, 3, 4, 3, INK); } if (kind === 1) { r(6, 5, 10, 2, GOLD); } if (kind === 2) r(5, 11, 12, 3, colour);
  if (pose === 1) { r(3, 9, 2, 6, colour); r(17, 9, 2, 6, colour); } if (pose === 2) r(10, 14, 2, 4, WHITE);
  r(4, 23, 14, 1, COCOA);
});
const POSES: Line[] = [["まっすぐ", "massugu", "stand straight"], ["ばんざい！", "banzai!", "arms up"], ["しのびの ポーズ", "shinobi no poozu", "ninja pose"]];
const costume: RoomMaker = (game) => {
  const staff = person("host-photo", 66, 102);
  let pick = -1, dressed = false;
  const counter = () => {
    if (pick >= 0) return say(game, "おみせの ひと", [dressed ? "よく おにあいですよ！ おしゃしんは あちらで どうぞ。" : "こういしつで おきがえ ください。", dressed ? "Yoku oniai desu yo! Oshashin wa achira de douzo." : "Kouishitsu de okigae kudasai.", dressed ? "It suits you! Photos are over there." : "Please change in the fitting room."], staff);
    ask(game, "へんしん かん", ["なにに へんしん しますか。ごひゃくえんです。", "Nani ni henshin shimasu ka. Gohyaku en desu.", "What will you turn into? It is ¥500."],
      COSTUMES.map((c, i) => reply([c.ja, c.romaji, c.en], () => { if (!paid(game, 500)) return; pick = i; say(game, "おみせの ひと", ["はい、どうぞ。こういしつで おきがえ ください。", "Hai, douzo. Kouishitsu de okigae kudasai.", "Here you go. Please change in the fitting room."], staff); }, yen(500))));
  };
  const change = () => {
    if (pick < 0) return say(game, "タマ", ["さきに ふくを えらびます。", "Saki ni fuku o erabimasu.", "First I'll choose clothes."]);
    if (dressed) return say(game, "タマ", ["もう きがえました。", "Mou kigaemashita.", "I've changed already."]);
    dressed = true; game.chime("pickup"); say(game, "タマ", [`${COSTUMES[pick].ja}に へんしん！`, `${COSTUMES[pick].romaji} ni henshin!`, `Turned into ${COSTUMES[pick].en}!`]);
  };
  const shoot = () => {
    if (!dressed) return say(game, "おみせの ひと", ["きがえてから とりましょう。", "Kigaete kara torimashou.", "Let's take it after you change."], staff);
    ask(game, "しゃしん", ["どんな ポーズに しますか。", "Donna poozu ni shimasu ka.", "What pose would you like?"], POSES.map((p, i) => reply(p, () => {
      const c = COSTUMES[pick], id = `${c.ja}の しゃしん`;
      game.item(id, { ja: id, romaji: `${c.romaji} no shashin`, en: `a photo as ${c.en}`, icon: photo(c.colour, pick, i) });
      game.give(id); game.chime("bell"); pick = -1; dressed = false;
      say(game, "おみせの ひと", ["はい、チーズ！ こちら、おしゃしんです。", "Hai, chiizu! Kochira, oshashin desu.", "Say cheese! Here is your photo."], staff);
    })));
  };
  const room: Room = {
    ja: "へんしん かん", name: "Dress-up house", w: 290, h: 200, floor: ["#C9B6EF", "#BDA8E6"], wall: "#FFE6EC",
    people: [staff],
    things: [
      flat(beam(282), 145, 22), flat(label("へんしん かん", 8), 145, 36),
      thing(counterArt(56, DEEP_PINK), 66, 124, [56, 12]), on(label("500えん", 6), 66, 117, 124),
      thing(rack(), 148, 90, [70, 8]),
      flat(curtain(), 240, 92),
      flat(poster(LILAC, GOLD), 28, 46), flat(poster(CREAM, DEEP_PINK), 196, 46),
      thing(make(22, 40, (g, r) => { r(3, 34, 16, 6, DARK_WOOD); oval(g, 11, 18, 10, 17, INK); oval(g, 11, 18, 9, 16, GOLD); oval(g, 11, 18, 7, 14, "#C6D8F8"); r(7, 9, 2, 10, WHITE); }), 272, 128, [20, 6]),
      thing(make(30, 34, (g, r) => { r(14, 8, 2, 24, DARK_WOOD); r(6, 31, 18, 3, DARK_WOOD); box(r, 7, 1, 16, 8, "#3A2C3C"); box(r, 0, 12, 12, 6, GOLD); box(r, 18, 16, 12, 6, RED); }), 24, 96, [20, 8]),
      thing(make(34, 22, (_, r) => { box(r, 0, 4, 34, 18, DARK_WOOD); r(2, 6, 30, 2, GOLD); box(r, 4, 0, 10, 8, RED); box(r, 18, 1, 10, 7, BLUE); }), 118, 186, [34, 12]),
      thing(standLamp(), 186, 150, [10, 6]), thing(standLamp(), 274, 182, [10, 6]),
      // The photo corner: a gold screen and a red carpet.
      flat(floorMat(70, 46, RED), 224, 180),
      thing(make(80, 34, (_, r) => { box(r, 0, 0, 80, 34, GOLD); for (let x = 20; x < 70; x += 20) r(x, 1, 1, 32, DARK_GOLD); for (const [x, y] of [[8, 8], [28, 18], [50, 6], [66, 20]]) { r(x, y, 6, 6, PINK); r(x + 2, y + 2, 2, 2, WHITE); } }), 224, 140, [80, 8]),
      thing(make(22, 30, (g, r) => { r(10, 14, 2, 16, INK); r(4, 29, 14, 1, INK); box(r, 3, 3, 16, 12, "#3A2C3C"); oval(g, 11, 9, 4, 4, LIGHT_BLUE); }), 46, 178, [20, 8]),
    ],
    spots: [
      spot(66, 136, "Choose", "うけつけ", counter),
      spot(240, 102, "Change", "こういしつ", change),
      spot(224, 166, "Pose", "しゃしん", shoot),
    ],
  };
  return room;
};

export const castleRooms: Record<string, RoomMaker> = {
  "old2-castle": castle, "old2-tower": tower, "old2-boat": boat, "old2-ride": ride, "old2-tea": tea, "old2-costume": costume,
};
