/** Rooms of Lake Country: boats, noodles, grapes and the ropeway by the lake; baskets and tofu in the bamboo. Names are made up. */
import { BLUE, COCOA, CORAL, DARK_CORAL, DARK_WISTERIA, GOLD, LIGHT_BLUE, LILAC, RED, STONE, WOOD, label, make, type Actor, type Game, type Room, type RoomMaker } from "../rooms/api";
import { ask, benchArt, box, clockArt, counterArt, flat, floorMat, inOrder, on, paperArt, reply, spot, tableArt, tell, thing, vaseArt, windowArt, type Line } from "../rooms/places-kit";
import { person } from "./old2-kit";
import { mountain, swan, rowBoat, grapes, vine, gondola, basket, potArt, bambooArt } from "./lake1-art";

const say = (game: Game, who: string, line: Line, face?: Actor) => tell(game, who, line, face?.img);
/** Pays, or says where money can be earned. */
function paid(game: Game, price: number) {
  if (game.pay(price)) { game.chime("coin"); return true; }
  game.chime("bad");
  say(game, "おみせの ひと", ["おかねが たりません。ぶどうえんで しごとが できますよ。", "Okane ga tarimasen. Budouen de shigoto ga dekimasu yo.", "Not enough money. You can work at the vineyard by the lake."]);
  return false;
}
const later = (game: Game) => reply(["あとに します。", "Ato ni shimasu.", "Maybe later."], () => game.closeMenu());

/* ── ボート ── */
const PLACES_ON_LAKE: { to: Line; see: Line }[] = [
  { to: ["やまの ほうへ", "yama no hou e", "towards the mountain"], see: ["みずに さかさまの やまが みえます！", "Mizu ni sakasama no yama ga miemasu!", "I can see the mountain upside down in the water!"] },
  { to: ["しまの ほうへ", "shima no hou e", "towards the island"], see: ["ちいさい しまに とりが います。", "Chiisai shima ni tori ga imasu.", "There are birds on the little island."] },
  { to: ["まんなかへ", "mannaka e", "to the middle"], see: ["かぜが すずしいです。しずかですね。", "Kaze ga suzushii desu. Shizuka desu ne.", "The breeze is cool. It is so quiet."] },
];
const boats: RoomMaker = (game) => {
  const man = person("fisher", 66, 118);
  let boat: "" | "swan" | "row" = "", jacket = false, out = false;
  const seen = new Set<number>();
  const water = make(292, 66, () => {});
  const paint = (t: number) => {
    const g = water.getContext("2d")!;
    g.clearRect(0, 0, 292, 66);
    g.fillStyle = BLUE; g.fillRect(0, 0, 292, 66);
    for (let i = 0; i < 46; i++) { g.fillStyle = i % 3 ? LIGHT_BLUE : "#3D5FB0"; g.fillRect((i * 53 + t * 8) % 288, 8 + ((i * 17) % 54), 7, 1); }
    const x = out ? 120 + Math.sin(t * 0.7) * 60 : 120;
    g.drawImage(boat === "row" ? rowBoat() : swan(), x, 26 + Math.sin(t * 2) * 1.5);
  };
  paint(0);
  let time = 0;
  const desk = () => {
    if (boat) return say(game, "ふねの ひと", ["ライフジャケットを きてから のって くださいね。", "Raifu jaketto o kite kara notte kudasai ne.", "Put on a life jacket before you get in."], man);
    ask(game, "ボート", ["どの ボートに しますか。", "Dono booto ni shimasu ka.", "Which boat will you take?"], [
      reply(["はくちょうの ボート", "hakuchou no booto", "the swan boat"], () => { if (!paid(game, 700)) return; boat = "swan"; say(game, "ふねの ひと", ["はい。まず ライフジャケットを きてね。", "Hai. Mazu raifu jaketto o kite ne.", "Right. First put on a life jacket."], man); }, "¥700"),
      reply(["てこぎの ボート", "tekogi no booto", "the rowing boat"], () => { if (!paid(game, 500)) return; boat = "row"; say(game, "ふねの ひと", ["はい。まず ライフジャケットを きてね。", "Hai. Mazu raifu jaketto o kite ne.", "Right. First put on a life jacket."], man); }, "¥500"),
      later(game),
    ]);
  };
  const wear = () => {
    if (jacket) return say(game, "タマ", ["もう きて います。", "Mou kite imasu.", "I am already wearing it."]);
    jacket = true; game.chime("pickup"); say(game, "タマ", ["ライフジャケットを きました。", "Raifu jaketto o kimashita.", "I put on the life jacket."]);
  };
  const row = () => {
    if (!boat) return say(game, "ふねの ひと", ["さきに こちらで おねがいします。", "Saki ni kochira de onegai shimasu.", "Please come to me first."], man);
    if (!jacket) return say(game, "ふねの ひと", ["ライフジャケットを きて ください。", "Raifu jaketto o kite kudasai.", "Please put on a life jacket."], man);
    out = true;
    if (seen.size === PLACES_ON_LAKE.length) {
      boat = ""; out = false; seen.clear(); game.chime("good");
      return say(game, "ふねの ひと", ["おかえりなさい。どうでしたか。", "Okaerinasai. Dou deshita ka.", "Welcome back. How was it?"], man);
    }
    ask(game, boat === "swan" ? "ペダルを こぐ" : "ボートを こぐ", ["どこへ いきますか。", "Doko e ikimasu ka.", "Where will you go?"],
      PLACES_ON_LAKE.map((p, i) => reply(p.to, () => { seen.add(i); game.chime("pickup"); say(game, "タマ", p.see); })).filter((_, i) => !seen.has(i)));
  };
  return {
    ja: "ボート のりば", name: "Boat landing", w: 300, h: 214, floor: ["#C08A5A", "#B47E50"], wall: "#9DB9F2",
    people: [man],
    things: [
      flat(mountain(96, 44), 150, 50), flat(water, 150, 122),
      thing(counterArt(52, "#4F7BD9"), 66, 134, [52, 10]), flat(label("700えん・500えん", 6), 66, 148),
      thing(benchArt(44), 232, 176, [44, 8]), thing(vaseArt(), 280, 160, [12, 6]),
    ],
    spots: [
      spot(66, 148, "Buy", "ボート", desk),
      spot(248, 140, "Wear", "ライフジャケット", wear),
      spot(160, 134, "Row", "こぐ", row),
    ],
    update: (dt) => { time += dt; paint(time); },
  };
};

/* ── ほうとう ── */
const hoto: RoomMaker = (game) => {
  const cook = person("granny", 70, 92);
  let ordered = "", served = false, ate = false;
  const bowl = potArt();
  const room: Room = {
    ja: "ほうとう や", name: "Flat noodle house", w: 290, h: 206, floor: ["#A87C5C", "#9C7152"], wall: "#F3DCC0",
    people: [cook],
    things: [
      flat(label("かぼちゃ 900えん　きのこ 1000えん", 7), 190, 40), flat(windowArt(40, 28), 42, 44), flat(clockArt(), 96, 34),
      thing(counterArt(64, DARK_CORAL), 70, 108, [64, 10]),
      thing(tableArt(48), 196, 142, [48, 10]), thing(benchArt(44, CORAL), 196, 166), thing(vaseArt(GOLD), 268, 100, [12, 6]),
      flat(floorMat(70, 34, DARK_WISTERIA), 196, 170),
      thing(tableArt(40), 112, 168, [40, 10]), thing(vaseArt(), 20, 176, [12, 6]), flat(label("ようこそ", 7), 140, 40),
    ],
    spots: [
      spot(70, 122, "Talk", "ちゅうもん", () => {
        if (ate) return ask(game, "おかいけい", ["おあじは どうでしたか。", "Oaji wa dou deshita ka.", "How was it?"], [
          reply(["ごちそうさまでした。", "Gochisousama deshita.", "Thank you for the meal."], () => { if (!paid(game, ordered === "かぼちゃ" ? 900 : 1000)) return; ordered = ""; served = ate = false; say(game, "おばあさん", ["ありがとうございました。また きてね。", "Arigatou gozaimashita. Mata kite ne.", "Thank you. Come again."], cook); }),
        ]);
        if (ordered) return say(game, "おばあさん", ["せきで まって いてね。", "Seki de matte ite ne.", "Wait at your seat."], cook);
        const order = (ja: string, romaji: string, en: string, yen: string) => reply([`${ja} ほうとうを ください。`, `${romaji} houtou o kudasai.`, `The ${en} noodles, please.`], () => { ordered = ja; say(game, "おばあさん", ["はいよ。ぐつぐつ にるから、すわって まっててね。", "Hai yo. Gutsugutsu niru kara, suwatte mattete ne.", "Right you are. It has to simmer, so sit and wait."], cook); }, yen);
        ask(game, "ちゅうもん", ["いらっしゃい。ほうとうは ひらたい めんの なべですよ。", "Irasshai. Houtou wa hiratai men no nabe desu yo.", "Welcome. Houtou is a hot pot with flat noodles."], [order("かぼちゃ", "Kabocha", "pumpkin", "¥900"), order("きのこ", "Kinoko", "mushroom", "¥1,000"), later(game)]);
      }),
      spot(196, 182, "Sit", "せき", () => {
        if (!ordered) return say(game, "タマ", ["さきに ちゅうもんを します。", "Saki ni chuumon o shimasu.", "I will order first."]);
        if (ate) return say(game, "タマ", ["おなかが いっぱいです。", "Onaka ga ippai desu.", "I am full."]);
        if (!served) { served = true; room.things.push(on(bowl, 196, 132, 142)); game.chime("bell"); return say(game, "おばあさん", ["おまたせ！ あついから きを つけてね。", "Omatase! Atsui kara ki o tsukete ne.", "Sorry to keep you waiting! It is hot, so take care."], cook); }
        ask(game, "ほうとう", ["ゆげが でて います。", "Yuge ga dete imasu.", "It is steaming."], [
          reply(["いただきます。", "Itadakimasu.", "(said before eating)"], () => { ate = true; room.things.splice(room.things.length - 1, 1); game.chime("good"); say(game, "タマ", ["あつい！ でも おいしいです。", "Atsui! Demo oishii desu.", "Hot! But delicious."]); }),
        ]);
      }),
    ],
    leave: () => { if (ate) { say(game, "おばあさん", ["あら、おかいけい まだですよ。", "Ara, okaikei mada desu yo.", "Oh, you haven't paid yet."], cook); return false; } return true; },
  };
  return room;
};

/* ── ぶどうえん ── */
const COUNTS: Line[] = [["ひとふさ", "hitofusa", "one bunch"], ["ふたふさ", "futafusa", "two bunches"], ["さんふさ", "sanfusa", "three bunches"], ["よんふさ", "yonfusa", "four bunches"], ["ごふさ", "gofusa", "five bunches"]];
const vineyard: RoomMaker = (game) => {
  const farmer = person("florist", 236, 132);
  let want = 0, held = 0;
  const bunches = [60, 108, 156].map((x) => [thing(vine(), x, 92), flat(grapes(), x - 10, 84), flat(grapes(), x + 10, 88)]).flat();
  const pick = () => {
    if (!want) return say(game, "のうかの ひと", ["まず、わたしに こえを かけて くださいね。", "Mazu, watashi ni koe o kakete kudasai ne.", "Come and have a word with me first."], farmer);
    if (held >= 5) return say(game, "タマ", ["もう もてません。", "Mou motemasen.", "I cannot carry any more."]);
    held++; game.chime("pickup"); game.toast(`${COUNTS[held - 1][0]} もって います (${COUNTS[held - 1][2]} in hand)`);
  };
  const talk = () => {
    if (!want) {
      want = 1 + Math.floor(Math.random() * 5);
      const [ja, romaji, en] = COUNTS[want - 1];
      return say(game, "のうかの ひと", [`ぶどうを ${ja} とって ください。`, `Budou o ${romaji} totte kudasai.`, `Please pick ${en} of grapes. (Pay: ¥600)`], farmer);
    }
    const [ja, romaji, en] = COUNTS[want - 1];
    ask(game, "のうかの ひと", [`${ja}ですよ。とれましたか。`, `${romaji} desu yo. Toremashita ka.`, `${en[0].toUpperCase() + en.slice(1)}, remember. Got them?`], [
      reply(["はい、どうぞ。", "Hai, douzo.", "Here you are."], () => {
        if (held !== want) { held = 0; game.chime("bad"); return say(game, "のうかの ひと", ["あれ、かずが ちがうよ。もう いちど おねがいね。", "Are, kazu ga chigau yo. Mou ichido onegai ne.", "Huh, wrong number. The grapes went back; try again."], farmer); }
        held = want = 0; game.earn(600); game.chime("coin"); say(game, "のうかの ひと", ["ありがとう！ はい、ろっぴゃくえん。", "Arigatou! Hai, roppyaku en.", "Thank you! Here's ¥600."], farmer);
      }),
      reply(["まだです。", "Mada desu.", "Not yet."], () => game.closeMenu()),
    ]);
  };
  return {
    ja: "ぶどうえん", name: "Vineyard", w: 280, h: 204, floor: ["#D9B36E", "#CFA862"], wall: "#C6D8F8",
    people: [farmer],
    things: [flat(mountain(80, 36), 230, 46), ...bunches, thing(tableArt(40), 236, 146, [40, 10]), on(basket(), 236, 138, 146), flat(label("てつだって ください", 6), 236, 160)],
    spots: [spot(60, 108, "Take", "ぶどう", pick), spot(108, 108, "Take", "ぶどう", pick), spot(156, 108, "Take", "ぶどう", pick), spot(236, 172, "Talk", "のうかの ひと", talk)],
  };
};

/* ── ロープウェイ ── */
const ropeway: RoomMaker = (game) => {
  const clerk = person("clerk", 58, 94);
  let ticket = false, high = false, time = 0;
  const car = gondola();
  const moving = thing(car, 200, 96);
  return {
    ja: "ロープウェイ", name: "Ropeway", w: 280, h: 206, floor: ["#B8ADB0", "#ADA1A5"], wall: "#C6D8F8",
    people: [clerk],
    things: [flat(mountain(130, 50), 200, 54), moving, thing(counterArt(52, "#7657B8"), 58, 110, [52, 10]), flat(windowArt(40, 28), 116, 46), flat(clockArt(), 22, 36), thing(vaseArt(), 264, 176, [12, 6]), flat(label("おうふく 900えん", 7), 58, 40), thing(benchArt(44), 60, 176, [44, 8])],
    spots: [
      spot(58, 124, "Buy", "きっぷ", () => {
        if (ticket) return say(game, "かかりの ひと", ["どうぞ、のって ください。", "Douzo, notte kudasai.", "Please get on."], clerk);
        ask(game, "きっぷ", ["かたみちですか、おうふくですか。", "Katamichi desu ka, oufuku desu ka.", "One way, or there and back?"], [
          reply(["おうふくを ください。", "Oufuku o kudasai.", "There and back, please."], () => { if (!paid(game, 900)) return; ticket = true; say(game, "かかりの ひと", ["はい。のりばは みぎです。", "Hai. Noriba wa migi desu.", "Here you are. Boarding is on the right."], clerk); }, "¥900"),
          later(game),
        ]);
      }),
      spot(200, 112, "Get in", "のりば", () => {
        if (!ticket) return say(game, "かかりの ひと", ["さきに きっぷを かって ください。", "Saki ni kippu o katte kudasai.", "Please buy a ticket first."], clerk);
        if (high) return say(game, "タマ", ["もう うえに います。", "Mou ue ni imasu.", "I am already at the top."]);
        high = true; game.chime("bell"); say(game, "タマ", ["ぐんぐん のぼります。いえが ちいさく なりました。", "Gungun noborimasu. Ie ga chiisaku narimashita.", "Up and up. The houses have grown small."]);
      }),
      spot(150, 150, "Look", "けしき", () => {
        if (!high) return say(game, "タマ", ["うえに いくと、もっと よく みえます。", "Ue ni iku to, motto yoku miemasu.", "I can see better from the top."]);
        ask(game, "てんぼうだい", ["わあ、やまも みずうみも おおきい！", "Waa, yama mo mizuumi mo ookii!", "Wow, the mountain and the lake are huge!"], [
          reply(["しゃしんを とります。", "Shashin o torimasu.", "I take a photo."], () => { game.item("やまの しゃしん", { ja: "やまの しゃしん", romaji: "yama no shashin", en: "a photo of the mountain", icon: paperArt(18, 14, LIGHT_BLUE, DARK_WISTERIA) }); game.give("やまの しゃしん"); game.chime("good"); say(game, "タマ", ["いい しゃしんが とれました。", "Ii shashin ga toremashita.", "I got a good photo."]); }),
          reply(["したへ おります。", "Shita e orimasu.", "Go back down."], () => { high = false; ticket = false; game.chime("bell"); say(game, "かかりの ひと", ["おかえりなさい。", "Okaerinasai.", "Welcome back."], clerk); }),
        ]);
      }),
    ],
    update: (dt) => { time += dt; const to = high ? 62 : 96; moving.base += Math.sign(to - moving.base) * Math.min(Math.abs(to - moving.base), dt * 24); moving.x = 200 + Math.sin(time * 2) * 1.5; },
  };
};

/* ── たけかご こうぼう ── */
const WEAVE: Line[] = [["たけを ほそく わります", "take o hosoku warimasu", "split the bamboo thin"], ["そこを あみます", "soko o amimasu", "weave the bottom"], ["よこを あみます", "yoko o amimasu", "weave the sides"], ["ふちを むすびます", "fuchi o musubimasu", "tie off the rim"]];
const craft: RoomMaker = (game) => {
  const maker = person("carpenter", 66, 96);
  let paidFor = false;
  return {
    ja: "たけかご こうぼう", name: "Bamboo basket workshop", w: 280, h: 204, floor: ["#C99A6A", "#BF8F60"], wall: "#E8D8C8",
    people: [maker],
    things: [
      flat(label("かご づくり 800えん", 7), 190, 40), flat(basket(), 40, 44), flat(basket(), 68, 44), flat(basket(), 96, 44), thing(vaseArt(), 20, 176, [12, 6]), thing(bambooArt(70), 20, 120, [20, 8]), thing(bambooArt(), 244, 92, [24, 8]), thing(bambooArt(), 268, 98, [20, 8]),
      thing(counterArt(52, WOOD), 66, 112, [52, 10]), thing(tableArt(64), 180, 148, [64, 10]), on(basket(), 164, 138, 148), on(basket(), 198, 138, 148), thing(benchArt(44, GOLD), 180, 172),
    ],
    spots: [
      spot(66, 126, "Talk", "しょくにん", () => {
        if (paidFor) return say(game, "しょくにんさん", ["つくえで あんで ください。", "Tsukue de ande kudasai.", "Weave at the table."], maker);
        ask(game, "かご づくり", ["かごを つくって みますか。", "Kago o tsukutte mimasu ka.", "Would you like to make a basket?"], [
          reply(["はい、やりたいです。", "Hai, yaritai desu.", "Yes, I would like to."], () => { if (!paid(game, 800)) return; paidFor = true; say(game, "しょくにんさん", ["では、つくえへ どうぞ。", "Dewa, tsukue e douzo.", "Then come to the table."], maker); }, "¥800"),
          later(game),
        ]);
      }),
      spot(180, 188, "Make", "かご", () => {
        if (!paidFor) return say(game, "しょくにんさん", ["さきに こちらで おねがいします。", "Saki ni kochira de onegai shimasu.", "Please see me first."], maker);
        inOrder(game, "かごを あむ", WEAVE, () => {
          paidFor = false; game.item("たけの かご", { ja: "たけの かご", romaji: "take no kago", en: "a bamboo basket", icon: basket() }); game.give("たけの かご"); game.chime("good");
          say(game, "しょくにんさん", ["じょうずですね！ はい、あなたの かごですよ。", "Jouzu desu ne! Hai, anata no kago desu yo.", "You did well! Here, this basket is yours."], maker);
        });
      }),
    ],
  };
};

/* ── ゆどうふ ── */
const tofu: RoomMaker = (game) => {
  const host = person("okami", 232, 112);
  let shoes = true, ordered = false, ate = false;
  const pot = potArt(true);
  const room: Room = {
    ja: "ゆどうふの みせ", name: "Hot tofu house", w: 290, h: 208, floor: ["#E8D3A0", "#E2CB95"], wall: "#FFF6E6",
    people: [host],
    things: [
      flat(windowArt(64, 34), 82, 48), flat(windowArt(64, 34), 196, 48), flat(label("ゆどうふ 1200えん", 7), 262, 40),
      thing(tableArt(56), 108, 136, [56, 10]), flat(floorMat(26, 12, RED), 108, 158), thing(vaseArt(LILAC), 20, 90, [12, 6]), thing(vaseArt(GOLD), 276, 176, [12, 6]),
      thing(tableArt(48), 42, 172, [48, 10]), flat(floorMat(26, 12, LILAC), 42, 194), on(potArt(true), 42, 162, 172), thing(bambooArt(70), 150, 82, [20, 8]),
      flat(make(52, 14, (_, r) => { box(r, 0, 0, 52, 14, STONE); for (const x of [8, 30]) { box(r, x, 3, 6, 9, COCOA); box(r, x + 8, 3, 6, 9, COCOA); } }), 224, 196),
    ],
    spots: [
      spot(224, 186, "Use", "くつ", () => {
        shoes = !shoes; game.chime("pickup");
        say(game, "タマ", shoes ? ["くつを はきました。", "Kutsu o hakimashita.", "I put my shoes on."] : ["くつを ぬぎました。", "Kutsu o nugimashita.", "I took my shoes off."]);
      }),
      spot(108, 156, "Sit", "せき", () => {
        if (shoes) return say(game, "おかみさん", ["くつを ぬいで ください。", "Kutsu o nuide kudasai.", "Please take off your shoes."], host);
        if (ate) return say(game, "おかみさん", ["おかいけいは あちらで どうぞ。", "Okaikei wa achira de douzo.", "Please pay over there."], host);
        if (!ordered) return ask(game, "おしながき", ["ゆどうふで よろしいですか。", "Yudoufu de yoroshii desu ka.", "Will you have the hot tofu?"], [
          reply(["はい、おねがいします。", "Hai, onegai shimasu.", "Yes, please."], () => { ordered = true; room.things.push(on(pot, 108, 126, 136)); game.chime("bell"); say(game, "おかみさん", ["おまたせしました。どうぞ。", "Omatase shimashita. Douzo.", "Sorry to keep you waiting. Here you are."], host); }),
          later(game),
        ]);
        ask(game, "ゆどうふ", ["なにを つけて たべますか。", "Nani o tsukete tabemasu ka.", "What will you dip it in?"], [["しょうゆ", "shouyu", "soy sauce"], ["ごまだれ", "gomadare", "sesame sauce"]].map(([ja, romaji, en]) =>
          reply([`${ja}で いただきます。`, `${romaji} de itadakimasu.`, `With ${en}.`], () => { ate = true; room.things.splice(room.things.length - 1, 1); game.chime("good"); say(game, "タマ", ["やわらかくて、あたたかいです。", "Yawarakakute, atatakai desu.", "Soft and warm."]); })));
      }),
      spot(232, 126, "Pay", "おかいけい", () => {
        if (!ate) return say(game, "おかみさん", ["ゆっくり して いって くださいね。", "Yukkuri shite itte kudasai ne.", "Do stay and relax."], host);
        if (!paid(game, 1200)) return;
        ordered = ate = false;
        say(game, "おかみさん", ["ありがとうございました。", "Arigatou gozaimashita.", "Thank you very much."], host);
      }),
    ],
    leave: () => { if (ate) { say(game, "おかみさん", ["あ、おかいけいを おねがいします。", "A, okaikei o onegai shimasu.", "Oh, the bill, please, before you go."], host); return false; } return true; },
  };
  return room;
};

export const lakeRooms: Record<string, RoomMaker> = { "lake1-boats": boats, "lake1-hoto": hoto, "lake1-grapes": vineyard, "lake1-ropeway": ropeway };
export const bambooRooms: Record<string, RoomMaker> = { "lake1-basket": craft, "lake1-tofu": tofu };
