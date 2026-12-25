/** Rooms in the old village: the sanshin teacher's house, the juice stand, the buffalo cart and the red-roofed house. */
import { BLUE, COCOA, CORAL, CREAM, DARK_CORAL, DARK_WOOD, GOLD, INK, RED, WHITE, WOOD, actor, label, make, type Room, type RoomMaker } from "../rooms/api";
import { ask, benchArt, box, counterArt, flat, inOrder, on, oval, reply, shuffle, spot, tableArt, thing, windowArt, type Line } from "../rooms/places-kit";
import { flag, jars, paid, person, remember, say, yen } from "./isle1-kit";
import { buffaloArt, cartArt, coralWall, netRack, tatamiArt, genzou, hibiscusArt, jarArt, kaita, lionArt, palmArt, umeko, SEA, SAND } from "./isle1-art";
import { ride } from "./isle1-ride";

const today = () => new Date().toLocaleDateString("sv");

/* ── さんしんの いえ ── */
const STRINGS: Line[] = [
  ["ふとい いと", "futoi ito", "the thick string"],
  ["まんなかの いと", "mannaka no ito", "the middle string"],
  ["ほそい いと", "hosoi ito", "the thin string"],
];
const sanshinArt = () => make(18, 40, (g, r) => { r(7, 0, 5, 30, INK); r(8, 1, 3, 29, COCOA); r(4, 2, 3, 3, INK); r(12, 5, 3, 3, INK); oval(g, 9, 30, 8, 8, INK); oval(g, 9, 30, 7, 7, "#D9B878"); for (let i = 0; i < 26; i++) r(4 + ((i * 7) % 10), 25 + ((i * 5) % 10), 2, 1, "#8F6A4A"); r(9, 3, 1, 30, WHITE); r(6, 33, 6, 2, INK); });

const sanshin: RoomMaker = (game) => {
  const teacher = person(genzou, 84, 108);
  const learned = () => flag(game, "song", false);
  /** The teacher plays a few strings, then it is Tama's turn to play the same. */
  function lesson(round: number) {
    const tune = Array.from({ length: round + 2 }, () => STRINGS[Math.floor(Math.random() * 3)]);
    ask(game, `おけいこ ${round}/3`, ["よく きいて、おぼえて ください。", "Yoku kiite, oboete kudasai.", tune.map((s) => s[2].replace("the ", "").replace(" string", "")).join(" → ")], [
      reply(["はい、おぼえました", "hai, oboemashita", "yes, I remember"], () => play(tune, 0, round)),
    ]);
  }
  function play(tune: Line[], i: number, round: number) {
    ask(game, `${i + 1}/${tune.length}`, ["つぎは どの いとですか。", "Tsugi wa dono ito desu ka.", "Which string comes next?"], STRINGS.map((s) => reply(s, () => {
      if (s !== tune[i]) { game.chime("bad"); return say(game, "げんぞう せんせい", ["おしいですね。もういちど ゆっくり やりましょう。", "Oshii desu ne. Mou ichido yukkuri yarimashou.", "So close. Let's try again slowly."], teacher); }
      game.chime("bell");
      if (i + 1 < tune.length) return play(tune, i + 1, round);
      if (round < 3) return lesson(round + 1);
      remember(game, "song", true); game.chime("good");
      say(game, "げんぞう せんせい", ["じょうずです！ もう ひとりで ひけますね。", "Jouzu desu! Mou hitori de hikemasu ne.", "Well done! You can play by yourself now. Try the neighbours' corner."], teacher);
    })));
  }
  function concert() {
    if (!learned()) return say(game, "げんぞう せんせい", ["さきに おけいこを しましょう。", "Saki ni okeiko o shimashou.", "Let's have your lesson first."], teacher);
    if (flag(game, "concert", "") === today()) return say(game, "きんじょの ひと", ["きょうは ありがとう。また あした きかせて ください。", "Kyou wa arigatou. Mata ashita kikasete kudasai.", "Thank you for today. Play for us again tomorrow."]);
    remember(game, "concert", today()); game.earn(600); game.chime("good");
    say(game, "きんじょの ひと", ["いい おとですね！ これは おれいです。", "Ii oto desu ne! Kore wa orei desu.", "What a lovely sound! This is to thank you. (+¥600)"]);
  }
  const room: Room = {
    ja: "さんしんの いえ", name: "Sanshin teacher's house", w: 264, h: 196, floor: ["#D9B878", "#D2AE6C"], wall: "#F3DCC0",
    people: [teacher],
    things: [
      flat(label("さんしん きょうしつ", 9), 132, 20), flat(windowArt(40, 30), 40, 44), flat(windowArt(40, 30), 224, 44),
      ...[60, 132, 204].flatMap((x) => [98, 138].map((y) => flat(tatamiArt(70, 38), x, y))),
      ...[96, 118, 146, 168].map((x) => flat(sanshinArt(), x, 58)),
      thing(tableArt(46), 132, 132, [46, 12]), on(jarArt(), 132, 118, 132),
      thing(benchArt(44, DARK_CORAL), 54, 140, [44, 8]),
      thing(jars(52, ["#9B5A3C", WHITE, BLUE]), 224, 78, [52, 10]),
      thing(hibiscusArt(), 28, 186, [26, 10]), thing(lionArt(true), 232, 182, [28, 12]),
      thing(make(48, 14, (_, r) => { box(r, 0, 0, 48, 14, CORAL); r(3, 3, 42, 1, WHITE); r(3, 10, 42, 1, WHITE); }), 204, 140),
    ],
    spots: [
      spot(84, 122, "Talk", "おけいこ", () => ask(game, "げんぞう せんせい", ["いらっしゃい。おけいこを しますか。", "Irasshai. Okeiko o shimasu ka.", "Welcome. Would you like a lesson?"], [
        reply(["はい、おねがいします", "hai, onegai shimasu", "yes, please"], () => lesson(1)),
        reply(["いいえ、また こんど", "iie, mata kondo", "no, another time"], () => game.closeMenu()),
      ])),
      spot(132, 74, "Look", "さんしん", () => say(game, "げんぞう せんせい", ["さんしんは いとが さんぼん あります。", "Sanshin wa ito ga sanbon arimasu.", "A sanshin has three strings: thick, middle and thin."], teacher)),
      spot(204, 156, "Play", "えんそう", concert),
      spot(132, 146, "Sit", "おちゃ", () => say(game, "タマ", ["あたたかい おちゃを のみました。", "Atatakai ocha o nomimashita.", "I drank some warm tea."])),
    ],
  };
  return room;
};

/* ── シークヮーサー ジュース ── */
const JUICE = "isle1-juice";
const glassArt = () => make(10, 16, (_, r) => { box(r, 0, 3, 10, 13, "#FFF0A0"); r(2, 5, 6, 3, WHITE); r(6, 0, 1, 7, RED); });
const limes = () => make(34, 22, (g, r) => { box(r, 0, 10, 34, 12, WOOD); r(1, 16, 32, 1, DARK_WOOD); for (const [x, y] of [[7, 10], [14, 9], [21, 10], [28, 9], [11, 5], [18, 4], [24, 5]]) { oval(g, x, y, 4, 4, INK); oval(g, x, y, 3, 3, "#F5D33A"); r(x - 1, y - 2, 1, 1, WHITE); } });
const MAKE: Line[] = [
  ["てを あらう", "te o arau", "wash your hands"],
  ["シークヮーサーを あらう", "shiikwaasaa o arau", "wash the fruit"],
  ["はんぶんに きる", "hanbun ni kiru", "cut them in half"],
  ["ぎゅっと しぼる", "gyutto shiboru", "squeeze them hard"],
  ["みずと さとうを いれる", "mizu to satou o ireru", "add water and sugar"],
];
const ORDERS: Line[] = [
  ["おおきいのを ひとつ、こおり なしで。", "Ookii no o hitotsu, koori nashi de.", "one large, no ice"],
  ["ちいさいのを ひとつ、こおり ありで。", "Chiisai no o hitotsu, koori ari de.", "one small, with ice"],
  ["おおきいのを ふたつ、こおり ありで。", "Ookii no o futatsu, koori ari de.", "two large, with ice"],
  ["ちいさいのを ふたつ、こおり なしで。", "Chiisai no o futatsu, koori nashi de.", "two small, no ice"],
];

const juice: RoomMaker = (game) => {
  const auntie = person(umeko, 90, 92);
  game.item(JUICE, { ja: "シークヮーサー ジュース", romaji: "shiikwaasaa juusu", en: "shikuwasa juice", icon: glassArt() });
  const sizes: [Line, number][] = [[["ちいさいの", "chiisai no", "small"], 200], [["おおきいの", "ookii no", "large"], 300]];
  const addIce = (price: number) => ask(game, "こおり", ["こおりは おいれしますか。", "Koori wa oire shimasu ka.", "Would you like ice?"],
    ([["はい、おねがいします", "hai, onegai shimasu", "yes, please"], ["いいえ、けっこうです", "iie, kekkou desu", "no, thank you"]] as Line[]).map((ice) => reply(ice, () => {
      if (!paid(game, price)) return;
      game.give(JUICE);
      say(game, "うめこ", ["はい、どうぞ。すっぱくて おいしいですよ。", "Hai, douzo. Suppakute oishii desu yo.", "Here you are. It's sour and tasty."], auntie);
    })));
  const order = () => ask(game, "ジュースや", ["いらっしゃいませ。サイズは どちらに なさいますか。", "Irasshaimase. Saizu wa dochira ni nasaimasu ka.", "Welcome. Which size would you like?"],
    sizes.map(([line, price]) => ({ ...reply(line, () => addIce(price)), end: yen(price) })));
  function work() {
    inOrder(game, "アルバイト", MAKE, () => {
      const wanted = ORDERS[Math.floor(Math.random() * ORDERS.length)];
      ask(game, "おきゃくさん", [wanted[0], wanted[1], "A customer is ordering. Which did they ask for?"], shuffle(ORDERS).map((o) => ({ label: o[2], pick: () => {
        const right = o === wanted, pay = right ? 700 : 500;
        game.earn(pay); game.chime(right ? "good" : "coin");
        say(game, "うめこ", right ? ["かんぺきです！ はい、きょうの おきゅうりょう。", "Kanpeki desu! Hai, kyou no okyuuryou.", `Perfect! Here is your pay. (+${yen(pay)})`]
          : ["ちゅうもんが すこし ちがいました。でも、ありがとう。", "Chuumon ga sukoshi chigaimashita. Demo, arigatou.", `The order was a little different. But thank you. (+${yen(pay)})`], auntie);
      } })));
    });
  }
  const room: Room = {
    ja: "ジュースや", name: "Shikuwasa juice stand", w: 240, h: 188, floor: ["#E9CF9C", "#E2C690"], wall: "#FFF3DC",
    people: [auntie],
    things: [
      flat(label("シークヮーサー ジュース", 9, GOLD), 120, 20), flat(jars(60, ["#F5D33A", WHITE]), 198, 46),
      thing(counterArt(100, "#F5B85A"), 90, 112, [100, 14]), on(glassArt(), 60, 98, 112), on(glassArt(), 74, 98, 112), on(limes(), 122, 98, 112),
      thing(limes(), 200, 90, [34, 12]), thing(limes(), 214, 112, [34, 12]),
      thing(tableArt(36), 62, 158, [36, 10]), thing(netRack(), 30, 132, [42, 6]), thing(jarArt(), 176, 90, [12, 8]), thing(coralWall(64), 190, 160, [64, 8]), thing(benchArt(36, CORAL), 62, 182, [36, 6]),
      thing(palmArt(true), 24, 96, [10, 8]), thing(hibiscusArt(), 214, 182, [26, 10]),
    ],
    spots: [
      spot(90, 126, "Buy", "ジュース", order),
      spot(172, 122, "Work", "アルバイト", work),
      spot(92, 170, "Drink", "のむ", () => {
        if (!game.take(JUICE)) return say(game, "タマ", ["さきに ジュースを かいましょう。", "Saki ni juusu o kaimashou.", "Buy a juice first."]);
        game.chime("pickup");
        say(game, "タマ", ["すっぱい！ でも おいしいです。", "Suppai! Demo oishii desu.", "Sour! But delicious."]);
      }),
      spot(200, 100, "Look", "シークヮーサー", () => say(game, "うめこ", ["シークヮーサーは ちいさくて すっぱい くだものです。", "Shiikwaasaa wa chiisakute suppai kudamono desu.", "Shikuwasa is a small, sour fruit."], auntie)),
    ],
  };
  return room;
};

/* ── すいぎゅうしゃ のりば ── */
const cart: RoomMaker = (game) => {
  const driver = person(kaita, 74, 94);
  const ticket = () => flag(game, "cart", 0);
  const howMany = (price: number) => ask(game, "まいすう", ["なんまいですか。", "Nanmai desu ka.", "How many tickets?"],
    ([["いちまい", "ichimai", "one"], ["にまい", "nimai", "two"]] as Line[]).map((n, i) => ({ ...reply(n, () => {
      if (!paid(game, price * (i + 1))) return;
      remember(game, "cart", i + 1);
      say(game, "かいた", ["こちら、きっぷです。あちらから おのり ください。", "Kochira, kippu desu. Achira kara onori kudasai.", "Here are your tickets. Please board over there."], driver);
    }), end: yen(price * (i + 1)) })));
  const buy = () => ask(game, "きっぷうりば", ["おとなですか、こどもですか。", "Otona desu ka, kodomo desu ka.", "Adult or child?"],
    ([[["おとな", "otona", "adult"], 800], [["こども", "kodomo", "child"], 400]] as [Line, number][]).map(([who, price]) => ({ ...reply(who, () => howMany(price)), end: yen(price) })));
  const room: Room = {
    ja: "すいぎゅうしゃ のりば", name: "Water buffalo cart stop", w: 288, h: 196, floor: [SAND, "#F4DFB2"], wall: "#E8DDD0",
    people: [driver],
    things: [
      flat(label("すいぎゅうしゃ のりば", 9), 144, 20), flat(label("おとな ¥800  こども ¥400", 8, WHITE), 74, 42),
      thing(counterArt(58), 74, 112, [58, 14]),
      thing(cartArt(), 188, 108, [56, 20]), thing(buffaloArt(1), 244, 112, [40, 14]),
      thing(palmArt(), 30, 90, [10, 8]), thing(coralWall(70), 214, 66, [70, 6]), thing(coralWall(60), 210, 176, [60, 8]), thing(jarArt(), 26, 130, [12, 8]), thing(benchArt(50, BLUE), 64, 168, [50, 8]), thing(hibiscusArt(CORAL), 258, 182, [26, 10]),
      thing(make(26, 20, (g, r) => { box(r, 2, 8, 22, 12, DARK_WOOD); for (let x = 3; x < 22; x += 3) r(x, 2 + (x % 4), 2, 8, "#FFB938"); }), 254, 140, [26, 10]),
    ],
    spots: [
      spot(74, 126, "Buy", "きっぷ", buy),
      spot(176, 126, "Ride", "のる", () => {
        if (!ticket()) return say(game, "かいた", ["さきに きっぷを かって ください。", "Saki ni kippu o katte kudasai.", "Please buy a ticket first."], driver);
        remember(game, "cart", 0);
        game.enter("isle1-ride");
      }),
      spot(240, 124, "Pet", "すいぎゅう", () => { game.chime("bell"); say(game, "かいた", ["この こは はなこです。やさしい こですよ。", "Kono ko wa Hanako desu. Yasashii ko desu yo.", "This is Hanako. She is gentle."], driver); }),
      spot(254, 156, "Take", "くさ", () => say(game, "タマ", ["はなこに くさを あげました。もぐもぐ。", "Hanako ni kusa o agemashita. Mogumogu.", "I gave Hanako some grass. Munch, munch."])),
    ],
  };
  return room;
};

/* ── The ride ── */
const cartRide: RoomMaker = ride({
  ja: "すいぎゅうしゃ", name: "On the buffalo cart", back: "isle1-cart", time: 16,
  floor: [SEA, "#3FBCE4"], wall: "#BFE8FA", driver: kaita, driverName: "かいた",
  deck: { x: 56, y: 84, w: 152, h: 76, colour: WOOD },
  front: buffaloArt(1),
  talk: [
    ["うみの なかを ゆっくり あるきます。", "Umi no naka o yukkuri arukimasu.", "We walk slowly through the shallow sea."],
    ["はなこは ちからもちです。", "Hanako wa chikaramochi desu.", "Hanako is very strong."],
    ["うたを うたいましょうか。", "Uta o utaimashou ka.", "Shall I sing a song?"],
  ],
  looks: [
    ["すいぎゅうの あしは みずの なかです。", "Suigyuu no ashi wa mizu no naka desu.", "The buffalo's feet are in the water."],
    ["ちいさい さかなが います！", "Chiisai sakana ga imasu!", "There are little fish!"],
  ],
});

/* ── あかがわらの いえ ── */
const oldHouse: RoomMaker = (game) => {
  const host = actor("granny", 196, 100);
  let off = false;
  const barefoot = (act: () => void) => () => (off ? act() : say(game, "おばあさん", ["くつを ぬいで ください。", "Kutsu o nuide kudasai.", "Please take off your shoes."], host));
  const shoes = () => {
    off = !off; game.chime("pickup");
    say(game, "タマ", off ? ["くつを ぬぎました。おじゃまします。", "Kutsu o nugimashita. Ojama shimasu.", "I took off my shoes. Excuse me for coming in."]
      : ["くつを はきました。おじゃましました。", "Kutsu o hakimashita. Ojama shimashita.", "I put my shoes on. Thank you for having me."]);
  };
  const room: Room = {
    ja: "あかがわらの いえ", name: "The red-roofed house", w: 280, h: 196, floor: ["#D9C27A", "#D1BA72"], wall: "#A87F56",
    people: [host],
    things: [
      flat(windowArt(56, 36), 60, 48), flat(windowArt(56, 36), 220, 48),
      ...[62, 140, 218].flatMap((x) => [108, 150].map((y) => flat(tatamiArt(76, 40), x, y))),
      flat(make(56, 44, (_, r) => { box(r, 0, 0, 56, 44, CREAM); r(24, 6, 8, 30, COCOA); r(18, 12, 20, 2, COCOA); r(19, 22, 18, 2, COCOA); r(6, 38, 44, 3, DARK_WOOD); }), 140, 52),
      thing(lionArt(true), 114, 76, [28, 10]), thing(lionArt(true), 166, 76, [28, 10]),
      thing(tableArt(50), 76, 130, [50, 12]), on(jarArt(), 76, 116, 130),
      thing(jars(52, ["#9B5A3C", "#7A4B3A"]), 244, 130, [52, 10]),
      flat(make(70, 12, (_, r) => { r(0, 0, 70, 12, "#8F6A4A"); r(0, 4, 70, 1, INK); r(0, 8, 70, 1, INK); }), 52, 182),
      flat(make(60, 18, (_, r) => { box(r, 0, 0, 60, 18, "#B8A89C"); for (const x of [8, 34]) { box(r, x, 4, 8, 10, RED); box(r, x + 10, 4, 8, 10, RED); } }), 204, 188),
    ],
    spots: [
      spot(204, 172, "Take", "くつ", shoes),
      spot(140, 90, "Look", "シーサー", barefoot(() => say(game, "おばあさん", ["シーサーは いえを まもります。", "Shiisaa wa ie o mamorimasu.", "The shisa lions protect the house."], host))),
      spot(76, 144, "Sit", "おちゃ", barefoot(() => say(game, "おばあさん", ["おちゃと くろざとうを どうぞ。", "Ocha to kurozatou o douzo.", "Please have some tea and brown sugar."], host))),
      spot(244, 144, "Look", "かめ", barefoot(() => say(game, "おばあさん", ["むかしは、この かめに みずを いれて いました。", "Mukashi wa, kono kame ni mizu o irete imashita.", "We used to keep water in these jars."], host))),
      spot(52, 166, "Sit", "えんがわ", barefoot(() => say(game, "タマ", ["かぜが きもちいいです。", "Kaze ga kimochi ii desu.", "The breeze feels nice."]))),
    ],
    leave() {
      if (!off) return true;
      say(game, "おばあさん", ["あ、くつを はいて ください。", "A, kutsu o haite kudasai.", "Oh, please put your shoes on."], host);
      return false;
    },
  };
  return room;
};

export const villageRooms: Record<string, RoomMaker> = {
  "isle1-sanshin": sanshin, "isle1-juice": juice, "isle1-cart": cart, "isle1-ride": cartRide, "isle1-house": oldHouse,
};