/** Inside the farm hill: the dairy barn, the cheese workshop, the ice cream shop and the flower house. */
import { BLUE, COCOA, CORAL, CREAM, DARK_WOOD, GOLD, INK, LIGHT_BLUE, PINK, RED, STONE, WHITE, WISTERIA, WOOD, label, make, type Room, type RoomMaker, type Row } from "../rooms/api";
import { box, clockArt, counterArt, flat, inOrder, on, floorMat, oval, spot, tableArt, thing, vaseArt, windowArt, type Line } from "../rooms/places-kit";
import { eat, lowMoney } from "../rooms/shops-kit";
import { bale, cow, genArt, milkCans, sumireArt } from "./snow2-art";
import { L, ask, buy, flag, give, icon, remember, reply, tell, ware, yen } from "./snow2-kit";

const WAGE = 800;
const milkIcon = () => icon(10, 16, (r, b) => { b(2, 4, 6, 12, WHITE); b(3, 1, 4, 4, WHITE); r(3, 9, 4, 3, LIGHT_BLUE); });
const hay = () => make(30, 16, (_, r) => { box(r, 0, 6, 30, 10, DARK_WOOD); for (let i = 0; i < 26; i++) r(2 + i, 2 + (i * 7) % 6, 2, 5, i % 2 ? GOLD : "#E8C468"); });
const stall = () => make(5, 40, (_, r) => { box(r, 0, 0, 5, 40, WOOD); });
const sink = () => make(30, 30, (_, r) => { box(r, 0, 10, 30, 20, WHITE); box(r, 3, 13, 24, 7, LIGHT_BLUE); r(14, 3, 3, 10, STONE); r(10, 3, 7, 3, STONE); });
const bootRack = () => make(34, 22, (_, r) => { box(r, 0, 16, 34, 6, DARK_WOOD); for (const x of [2, 12, 22]) { box(r, x + 2, 2, 7, 15, BLUE); box(r, x + 2, 11, 10, 6, BLUE); } });
const tank = () => make(40, 44, (g, r) => { box(r, 3, 6, 34, 32, "#D9D0E8"); r(7, 8, 6, 28, WHITE); oval(g, 20, 7, 17, 5, INK); oval(g, 20, 7, 16, 4, STONE); box(r, 6, 36, 5, 8, STONE); box(r, 29, 36, 5, 8, STONE); box(r, 16, 24, 8, 8, "#857A80"); });

const straw = () => make(240, 80, (_, r) => { for (let i = 0; i < 260; i++) { const x = (i * 83) % 234, y = (i * 47) % 76; if (Math.abs(x - 120) > 22) r(x, y + (i % 3), 5, 1, i % 2 ? "#E8C468" : "#A9844C"); } });
/* ── The dairy barn: a morning's work ── */
const barn: RoomMaker = (game) => {
  const gen = { img: genArt(), x: 68, y: 150 };
  const say = (ja: string, ro: string, en: string) => tell(game, "げんさん", L(ja, ro, en), gen);
  const done = { boots: false, hands: false, hay: false, milk: false };
  const boots = () => {
    if (done.boots) return tell(game, "タマ", L("ながぐつを はいて います。", "Nagagutsu o haite imasu.", "I have the boots on."));
    done.boots = true; game.chime("pickup");
    tell(game, "タマ", L("ながぐつを はきました。", "Nagagutsu o hakimashita.", "I put on rubber boots."));
  };
  const wash = () => { done.hands = true; game.chime("pickup"); tell(game, "タマ", L("てを あらいました。", "Te o araimashita.", "I washed my hands (paws).")); };
  const feed = () => {
    if (!done.boots || !done.hands) return say("まず、ながぐつと てあらいを おねがいします。", "Mazu, nagagutsu to tearai o onegai shimasu.", "First the boots, and wash your hands.");
    if (done.hay) return say("もう たべて いるよ。", "Mou tabete iru yo.", "She is already eating.");
    done.hay = true; game.chime("good");
    say("ほら、ほしくさを よく たべて いる。", "Hora, hoshikusa o yoku tabete iru.", "Look, she is eating the hay well. Now you can milk her.");
  };
  const milk = () => {
    if (!done.hay) return say("さきに えさを あげて ください。", "Saki ni esa o agete kudasai.", "Feed her first, please.");
    if (done.milk) return say("バケツは もう いっぱいだ。タンクへ はこんで ね。", "Baketsu wa mou ippai da. Tanku e hakonde ne.", "The pail is full. Carry it to the tank.");
    const squeeze = (n: number) => {
      if (n === 5) { done.milk = true; game.chime("good"); return say("じょうずだね！ タンクへ はこんで ください。", "Jouzu da ne! Tanku e hakonde kudasai.", "Well done! Take it to the tank."); }
      ask(game, "ちちしぼり", L("やさしく しぼって ください。", "Yasashiku shibotte kudasai.", "Squeeze gently."), [
        reply(L("ぎゅっ", "gyu", "squeeze"), () => { game.chime("pickup"); squeeze(n + 1); }),
        reply(L("おおきい こえを だす", "ookii koe o dasu", "make a loud noise"), () => { game.chime("bad"); say("しずかに ね。うしが びっくりする。", "Shizuka ni ne. Ushi ga bikkuri suru.", "Quietly. You will startle the cow."); }),
      ], "バケツ " + "■".repeat(n) + "□".repeat(5 - n));
    };
    squeeze(0);
  };
  const pour = () => {
    if (!done.milk) return say("これは ぎゅうにゅうの タンクだよ。", "Kore wa gyuunyuu no tanku da yo.", "This is the milk tank.");
    done.hay = done.milk = false;
    game.earn(WAGE); game.chime("coin"); give(game, ware("ぎゅうにゅう", "gyuunyuu", "milk", 0, milkIcon()));
    say("おつかれさま。これは おれいの おかねと ぎゅうにゅうだ。", "Otsukaresama. Kore wa orei no okane to gyuunyuu da.", `Good work. Here is ${yen(WAGE)} and a bottle of milk for your help.`);
  };
  const calf = () => { game.chime("bell"); tell(game, "こうし", L("モー。", "Moo.", "Moo. The calf licks your paw.")); };
  const chat = () => ask(game, "げんさん", L("てつだって くれるかい。", "Tetsudatte kureru kai.", "Will you give me a hand?"), [
    reply(L("はい、やります", "hai, yarimasu", "yes, I will"), () => say("ながぐつ、てあらい、えさ、ちちしぼり、タンク。このじゅんばんだよ。", "Nagagutsu, tearai, esa, chichishibori, tanku. Kono junban da yo.", "Boots, hand washing, feed, milking, tank. In that order.")),
    reply(L("また あとで", "mata ato de", "later"), () => game.closeMenu()),
  ]);
  const room: Room = {
    ja: "まきば の うしごや", name: "Dairy barn", w: 300, h: 210, floor: ["#C9A86A", "#C0A064"], wall: "#B0502F",
    people: [gen],
    things: [
      flat(windowArt(34, 26), 40, 42), flat(windowArt(34, 26), 260, 42), flat(straw(), 150, 190), flat(label("まきば", 9), 150, 24), flat(clockArt(), 205, 26),
      thing(cow(), 96, 98, [30, 12]), thing(cow(true), 158, 98, [30, 12]), thing(stall(), 66, 102, [5, 14]), thing(stall(), 128, 102, [5, 14]), thing(stall(), 192, 102, [5, 14]),
      thing(hay(), 96, 116, [30, 8]), thing(hay(), 158, 116, [30, 8]), thing(cow(false, true), 224, 98, [24, 10]),
      thing(tank(), 266, 134, [36, 14]), thing(bootRack(), 30, 176, [34, 8]), thing(sink(), 30, 122, [30, 12]),
      thing(bale(), 260, 196, [18, 8]), thing(bale(), 278, 196, [18, 8]), thing(milkCans(), 232, 196, [24, 8]),
    ],
    spots: [
      spot(48, 186, "Use", "ながぐつ", boots), spot(36, 136, "Wash", "てあらい", wash), spot(96, 130, "Feed", "えさ", feed),
      spot(162, 130, "Milk", "うし", milk), spot(264, 150, "Pour", "タンク", pour), spot(222, 114, "Pet", "こうし", calf), spot(68, 164, "Talk", "げんさん", chat),
    ],
  };
  return room;
};

/* ── The cheese workshop: make a cheese, then buy some ── */
const cheeseIcon = (c = GOLD) => icon(16, 12, (r, b) => { b(1, 3, 14, 9, c); r(2, 4, 12, 2, "#FFD98A"); r(4, 7, 2, 2, "#C97F1E"); r(10, 8, 2, 2, "#C97F1E"); });
const STEPS: Line[] = [
  ["ぎゅうにゅうを あたためる", "gyuunyuu o atatameru", "warm the milk"],
  ["かためる", "katameru", "let it set"],
  ["ちいさく きる", "chiisaku kiru", "cut it small"],
  ["かたに いれる", "kata ni ireru", "put it in a mould"],
  ["しおを つける", "shio o tsukeru", "salt it"],
];
const cheese: RoomMaker = (game) => {
  const maker = { img: make(14, 25, (_, r) => { box(r, 2, 1, 10, 11, "#F6CBA4"); box(r, 2, 0, 10, 5, WHITE); r(5, 7, 1, 2, INK); r(8, 7, 1, 2, INK); box(r, 1, 11, 12, 10, WHITE); r(6, 13, 2, 2, BLUE); box(r, 3, 20, 4, 5, COCOA); box(r, 7, 20, 4, 5, COCOA); }), x: 232, y: 112 };
  const say = (ja: string, ro: string, en: string) => tell(game, "チーズの ひと", L(ja, ro, en), maker);
  const made = () => flag(game, "cheeses", 0);
  const make_ = () => inOrder(game, "チーズづくり", STEPS, () => {
    remember(game, "cheeses", made() + 1);
    give(game, ware("てづくりチーズ", "tezukuri chiizu", "a cheese you made", 0, cheeseIcon(CREAM)));
    game.chime("good");
    say("できました！ これは あなたの チーズです。", "Dekimashita! Kore wa anata no chiizu desu.", "Done! This cheese is yours.");
  });
  const wares = [ware("チーズ", "chiizu", "cheese", 700, cheeseIcon()), ware("チーズケーキ", "chiizu keeki", "cheesecake", 450, cheeseIcon("#E8B878")), ware("バター", "bataa", "butter", 600, cheeseIcon("#FFE8A0"))];
  const shop = () => ask(game, "チーズの ひと", L("どれに なさいますか。", "Dore ni nasaimasu ka.", "Which one would you like?"),
    wares.map((w): Row => ({ label: w.ja, sub: `${w.romaji}, ${w.en}`, end: yen(w.price), icon: w.icon, pick: () => buy(game, "レジ", maker, w.price, () => { give(game, w); say("ありがとうございました。", "Arigatou gozaimashita.", "Thank you very much."); }) })));
  const cellar = () => tell(game, "タマ", L("まるい チーズが たくさん ねて います。", "Marui chiizu ga takusan nete imasu.", "Many round cheeses are resting here. Cheese gets its taste while it ages."));
  const vat = () => make(64, 34, (g, r) => { box(r, 2, 8, 60, 20, "#D9D0E8"); oval(g, 32, 9, 31, 7, INK); oval(g, 32, 9, 29, 5.5, CREAM); r(8, 12, 4, 14, WHITE); r(6, 28, 5, 6, INK); r(53, 28, 5, 6, INK); r(40, 0, 3, 12, WOOD); });
  const shelves = () => make(74, 62, (g, r) => { box(r, 0, 0, 74, 62, DARK_WOOD); for (const y of [4, 23, 42]) { r(3, y, 68, 15, "#5B3A2E"); for (let x = 12; x < 68; x += 17) { oval(g, x, y + 9, 8, 5.5, INK); oval(g, x, y + 8.5, 7, 4.5, GOLD); oval(g, x, y + 7, 5, 1.5, "#FFD98A"); } } });
  const room: Room = {
    ja: "チーズ こうぼう", name: "Cheese workshop", w: 290, h: 200, floor: ["#E4ECFA", "#D5E0F8"], wall: "#FFF3DC",
    people: [maker],
    things: [
      flat(windowArt(40, 28), 148, 44), flat(floorMat(84, 40, "#B4C6EE"), 142, 150), flat(floorMat(54, 26, "#9DB9F2"), 232, 160), flat(label("ぎゅうにゅう → チーズ", 7), 62, 24), flat(label("てづくりチーズ", 8), 232, 26),
      thing(shelves(), 50, 100, [74, 34]), thing(vat(), 142, 116, [60, 18]),
      thing(counterArt(70, "#4F7BD9"), 232, 132, [70, 14]), on(cheeseIcon(), 216, 118, 132), on(cheeseIcon("#E8B878"), 250, 118, 132),
      thing(tableArt(40), 50, 168, [40, 12]), on(cheeseIcon(CREAM), 50, 158, 168), thing(milkCans(), 262, 188, [24, 8]),
    ],
    spots: [spot(142, 132, "Make", "チーズづくり", make_), spot(232, 148, "Buy", "レジ", shop), spot(60, 114, "Look", "ねかせる たな", cellar)],
  };
  return room;
};

/* ── The ice cream shop ── */
const scoop = (cream: string, cup: boolean) => icon(14, 20, (r, b) => {
  if (cup) b(2, 11, 10, 9, LIGHT_BLUE); else for (let i = 0; i < 9; i++) r(3 + Math.floor(i / 2), 11 + i, 8 - 2 * Math.floor(i / 2), 1, i % 3 ? "#E8B04A" : "#C97F1E");
  b(1, 6, 12, 7, cream); b(3, 2, 8, 6, cream); r(5, 0, 4, 3, cream);
});
const FLAVOURS: [string, string, string, string][] = [
  ["ミルク", "miruku", "milk", WHITE], ["ラベンダー", "rabendaa", "lavender", "#C9B6EF"], ["チョコレート", "chokoreeto", "chocolate", "#8A5A44"],
  ["いちご", "ichigo", "strawberry", "#F291A8"], ["かぼちゃ", "kabocha", "pumpkin", "#F5B85A"],
];
const ice: RoomMaker = (game) => {
  const clerk = { img: make(14, 25, (_, r) => { box(r, 2, 1, 10, 11, "#F6CBA4"); r(3, 2, 8, 3, DARK_WOOD); r(2, 0, 10, 3, "#F291A8"); r(5, 7, 1, 2, INK); r(8, 7, 1, 2, INK); box(r, 1, 11, 12, 10, "#FFC2CF"); r(4, 14, 6, 6, WHITE); box(r, 3, 20, 4, 5, COCOA); box(r, 7, 20, 4, 5, COCOA); }), x: 140, y: 82 };
  const say = (ja: string, ro: string, en: string) => tell(game, "てんいん", L(ja, ro, en), clerk);
  lowMoney(game);
  const order = () => ask(game, "てんいん", L("いらっしゃいませ。コーンと カップ、どちらに なさいますか。", "Irasshaimase. Koon to kappu, dochira ni nasaimasu ka.", "Welcome. A cone or a cup?"), [
    reply(L("コーンで おねがいします", "koon de onegai shimasu", "a cone, please"), () => taste(false)),
    reply(L("カップで おねがいします", "kappu de onegai shimasu", "a cup, please"), () => taste(true)),
  ]);
  const taste = (cup: boolean) => ask(game, "てんいん", L("おあじは どれに なさいますか。", "Oaji wa dore ni nasaimasu ka.", "Which flavour would you like?"), FLAVOURS.map(([ja, ro, en, c]): Row => ({
    label: ja, sub: `${ro}, ${en}`, end: yen(400), icon: scoop(c, cup),
    pick: () => buy(game, "てんいん", clerk, 400, () => {
      const dish = ware(`${ja}アイス`, `${ro} aisu`, `${en} ice cream`, 400, scoop(c, cup));
      game.toast("おまたせしました。 (Here you are.)");
      eat(game, dish, L("つめたくて、あまいです。", "tsumetakute, amai desu", "Cold and sweet."), () => say("また どうぞ。", "Mata douzo.", "Please come again."));
    }),
  })));
  const freezer = () => make(100, 30, (g, r) => { box(r, 0, 4, 100, 26, "#FFF0E0"); box(r, 3, 0, 94, 14, LIGHT_BLUE); FLAVOURS.forEach(([, , , c], i) => { oval(g, 14 + i * 18, 8, 7, 4, INK); oval(g, 14 + i * 18, 7.5, 6, 3.2, c); }); r(4, 20, 92, 3, "#F291A8"); });
  const view = () => tell(game, "タマ", L("まきばに ゆきが ふって います。", "Makiba ni yuki ga futte imasu.", "Snow is falling on the farm."));
  const room: Room = {
    ja: "アイスの みせ", name: "Ice cream shop", w: 280, h: 196, floor: ["#FFE6EC", "#FFD8E2"], wall: "#FFF0E0",
    people: [clerk],
    things: [
      flat(floorMat(70, 56, "#FFC2CF"), 140, 176), flat(label("ソフトクリーム ¥400", 8), 140, 22), flat(windowArt(46, 32), 48, 46), flat(windowArt(46, 32), 232, 46),
      thing(freezer(), 140, 110, [100, 24]),
      thing(tableArt(30, 18, "#FFC2CF"), 50, 150, [30, 10]), thing(tableArt(30, 18, "#FFC2CF"), 230, 150, [30, 10]),
      thing(tableArt(30, 18, "#FFC2CF"), 50, 100, [30, 10]), thing(tableArt(30, 18, "#FFC2CF"), 230, 100, [30, 10]), thing(vaseArt(WISTERIA), 20, 76, [14, 8]), thing(vaseArt(), 262, 76, [14, 8]), thing(milkCans(), 36, 188, [24, 8]),
    ],
    spots: [spot(140, 126, "Buy", "アイス", order), spot(232, 166, "Sit", "まど の せき", view)],
  };
  return room;
};

/* ── The flower house: make a scent bag, buy flower things ── */
const bag = () => icon(14, 16, (r, b) => { b(2, 4, 10, 12, "#A98BEB"); b(4, 1, 6, 5, "#C9B6EF"); r(3, 6, 8, 2, "#D63A4F"); r(6, 10, 2, 3, WHITE); });
const SACHET: Line[] = [
  ["かわいた はなを とる", "kawaita hana o toru", "take the dried flowers"],
  ["ふくろに いれる", "fukuro ni ireru", "put them in the bag"],
  ["リボンで むすぶ", "ribon de musubu", "tie it with a ribbon"],
];
const flower: RoomMaker = (game) => {
  const sumire = { img: sumireArt(), x: 224, y: 104 };
  const say = (ja: string, ro: string, en: string) => tell(game, "すみれさん", L(ja, ro, en), sumire);
  const sew = () => inOrder(game, "においぶくろ", SACHET, () => buy(game, "すみれさん", sumire, 300, () => {
    give(game, ware("においぶくろ", "nioibukuro", "a lavender scent bag", 300, bag()));
    say("いい におい ですね。", "Ii nioi desu ne.", "It smells lovely.");
  }));
  const wares = [
    ware("せっけん", "sekken", "soap", 350, icon(16, 10, (r, b) => { b(0, 1, 16, 9, "#C9B6EF"); r(3, 3, 10, 2, WHITE); })),
    ware("はちみつ", "hachimitsu", "honey", 900, icon(12, 15, (r, b) => { b(1, 4, 10, 11, GOLD); b(2, 0, 8, 5, DARK_WOOD); r(3, 7, 6, 4, CREAM); })),
    ware("はがき", "hagaki", "a postcard", 150, icon(18, 12, (r, b) => { b(0, 0, 18, 12, WHITE); r(2, 7, 14, 3, WISTERIA); r(2, 4, 14, 3, PINK); })),
  ];
  const shop = () => ask(game, "すみれさん", L("おみやげに いかがですか。", "Omiyage ni ikaga desu ka.", "How about one as a souvenir?"),
    wares.map((w): Row => ({ label: w.ja, sub: `${w.romaji}, ${w.en}`, end: yen(w.price), icon: w.icon, pick: () => buy(game, "すみれさん", sumire, w.price, () => { give(game, w); say("ありがとうございました。", "Arigatou gozaimashita.", "Thank you."); }) })));
  const photo = () => tell(game, "タマ", L("なつの はなばたけの しゃしんです。むらさき、ピンク、きいろ。", "Natsu no hanabatake no shashin desu. Murasaki, pinku, kiiro.", "A photo of the flower fields in summer: purple, pink, yellow."));
  const bunches = () => make(110, 26, (g, r) => { r(0, 1, 110, 2, DARK_WOOD); for (let i = 0; i < 7; i++) { const x = 8 + i * 16, c = [WISTERIA, "#7657B8", PINK, WISTERIA, GOLD, "#7657B8", CORAL][i]; r(x, 3, 1, 5, INK); r(x - 3, 8, 7, 3, DARK_WOOD); for (let k = 0; k < 9; k++) oval(g, x - 4 + (k % 3) * 4, 13 + Math.floor(k / 3) * 4, 2.4, 2.4, c); } });
  const poster = () => make(48, 34, (_, r) => { box(r, 0, 0, 48, 34, CREAM); r(3, 3, 42, 9, LIGHT_BLUE); ["#7657B8", "#A98BEB", PINK, GOLD, WHITE].forEach((c, i) => r(3, 12 + i * 4, 42, 4, c)); r(34, 5, 5, 5, RED); });
  const basket = () => make(26, 24, (g, r) => { for (let i = 0; i < 12; i++) oval(g, 4 + (i * 7) % 19, 4 + (i % 3) * 3, 3, 3, i % 3 ? WISTERIA : "#7657B8"); box(r, 0, 10, 26, 14, WOOD); r(2, 15, 22, 1, DARK_WOOD); });
  const room: Room = {
    ja: "はなの いえ", name: "Flower house", w: 290, h: 200, floor: ["#C99A6A", "#BF8F60"], wall: "#EFE7FF",
    people: [sumire],
    things: [
      flat(floorMat(96, 56, "#C9B6EF"), 145, 172), flat(bunches(), 110, 30), flat(poster(), 250, 44), flat(label("はなの いえ", 8), 196, 22),
      thing(tableArt(70, 22), 76, 120, [70, 14]), on(bag(), 60, 104, 120), on(bag(), 92, 104, 120),
      thing(basket(), 262, 158, [26, 12]), thing(basket(), 186, 74, [26, 8]), thing(basket(), 26, 122, [26, 12]), thing(basket(), 26, 156, [26, 12]), thing(basket(), 128, 74, [26, 8]),
      thing(counterArt(66, "#A98BEB"), 224, 124, [66, 14]), on(vaseArt(WISTERIA), 248, 108, 124),
      thing(vaseArt(), 270, 184, [14, 8]), thing(vaseArt(GOLD), 22, 190, [14, 8]),
    ],
    spots: [spot(76, 136, "Make", "においぶくろ ¥300", sew), spot(224, 140, "Buy", "おみやげ", shop), spot(250, 68, "Look", "しゃしん", photo)],
  };
  return room;
};
export const rooms: Record<string, RoomMaker> = { "snow2-barn": barn, "snow2-cheese": cheese, "snow2-ice": ice, "snow2-flower": flower };
