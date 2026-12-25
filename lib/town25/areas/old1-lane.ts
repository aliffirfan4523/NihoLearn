/** Rooms of the lantern lane: kimono rental, the sweet shop, the tea ceremony house and the dance hall. */
import { BLUE, COCOA, CORAL, CREAM, DARK_CORAL, DARK_GOLD, DARK_WISTERIA, DARK_WOOD, DEEP_PINK, GOLD, INK, LIGHT_BLUE, LILAC, PINK, RED, STONE, WHITE, WISTERIA, WOOD, actor, label, make, type Game, type Room, type RoomMaker } from "../rooms/api";
import { ask, box, counterArt, flat, floorMat, inOrder, on, oval, pages, paperArt, reply, spot, thing, vaseArt, wall, windowArt, type Line } from "../rooms/places-kit";
import { andon, cushion, flag, lowTable, paid, remember, say, scroll, shoji, umbrella, yen } from "./old1-kit";
import { maiko } from "./old1-art";

const no = (game: Game) => reply(["またにします。", "mata ni shimasu", "Maybe later."], () => game.closeMenu());

/* ── きものの みせ: choose, dress, walk, return ── */
type Colour = [string, Line];
const KIMONO: Colour[] = [
  [RED, ["あかい きもの", "akai kimono", "a red kimono"]], [BLUE, ["あおい きもの", "aoi kimono", "a blue kimono"]],
  [WISTERIA, ["むらさきの きもの", "murasaki no kimono", "a purple kimono"]], [DEEP_PINK, ["ピンクの きもの", "pinku no kimono", "a pink kimono"]],
];
const OBI: Colour[] = [[GOLD, ["きんいろの おび", "kin-iro no obi", "a gold sash"]], [WHITE, ["しろい おび", "shiroi obi", "a white sash"]], [COCOA, ["ちゃいろの おび", "chairo no obi", "a brown sash"]]];
const robe = (c: string, obi: string | null) => make(30, 40, (g, r) => {
  box(r, 0, 6, 30, 14, c); box(r, 7, 3, 16, 37, c); r(8, 7, 14, 30, c);
  r(11, 3, 2, 12, WHITE); r(17, 3, 2, 12, WHITE); r(13, 12, 4, 3, WHITE);
  if (obi) { box(r, 7, 17, 16, 8, obi); r(8, 20, 14, 1, "rgba(42,28,24,.3)"); }
  for (const [x, y] of [[10, 30], [19, 34], [3, 11], [25, 13], [14, 36]]) { oval(g, x, y, 2, 2, CREAM); r(x, y, 1, 1, GOLD); }
});
const kimono: RoomMaker = (game) => {
  const staff = actor("florist", 62, 98);
  const me = (l: Line) => say(game, "てんいんさん", l, staff);
  const rented = () => flag<[number, number] | null>(game, "kimono", null);
  game.item("old1_kimono", { ja: "レンタルの きもの", romaji: "rentaru no kimono", en: "a rented kimono", icon: robe(RED, GOLD) });
  const mirror = make(40, 52, () => {});
  const drawMirror = () => {
    const g = mirror.getContext("2d")!, r = (x: number, y: number, w: number, h: number, c: string) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    g.clearRect(0, 0, 40, 52); box(r, 0, 0, 40, 52, DARK_WOOD); r(3, 3, 34, 46, "#D8E6FF"); r(6, 6, 2, 16, WHITE);
    const worn = rented();
    if (!worn) return;
    g.drawImage(robe(KIMONO[worn[0]][0], OBI[worn[1]][0]), 5, 10);
    // Tama's head above the collar.
    box(r, 13, 5, 14, 12, WHITE); r(14, 2, 3, 4, INK); r(23, 2, 3, 4, INK); r(15, 3, 1, 3, CORAL); r(24, 3, 1, 3, COCOA); r(21, 6, 5, 4, COCOA); r(14, 6, 4, 3, CORAL); r(16, 10, 2, 2, INK); r(22, 10, 2, 2, INK); r(19, 13, 2, 1, DEEP_PINK);
  };
  drawMirror();
  function choose() {
    if (rented()) return ask(game, "きもの", ["おかえりなさいませ。ごへんきゃくですか。", "Okaerinasaimase. Go-henkyaku desu ka.", "Welcome back. Are you returning the kimono?"], [
      reply(["はい、かえします。", "hai, kaeshimasu", "Yes, I'll return it."], () => { game.take("old1_kimono"); remember(game, "kimono", null); drawMirror(); game.chime("good"); me(["ありがとうございました。とても おにあいでしたよ。", "Arigatou gozaimashita. Totemo oniai deshita yo.", "Thank you. It really suited you."]); }),
      reply(["もう すこし きます。", "mou sukoshi kimasu", "I'll wear it a bit longer."], () => me(["かしこまりました。ごじまでに ごへんきゃく ください。", "Kashikomarimashita. Goji made ni go-henkyaku kudasai.", "Certainly. Please return it by five."])),
    ]);
    ask(game, "きもの レンタル", ["いらっしゃいませ。いちにち にせんえんです。どの おきものに なさいますか。", "Irasshaimase. Ichinichi nisen en desu. Dono okimono ni nasaimasu ka.", "Welcome. A day is ¥2,000. Which kimono would you like?"],
      KIMONO.map(([c, line], k) => ({ ...reply(line, () => sash(k)), icon: robe(c, null) })).concat(no(game) as never));
  }
  const sash = (k: number) => ask(game, "おび", ["おびは どれに なさいますか。", "Obi wa dore ni nasaimasu ka.", "Which sash would you like?"], OBI.map(([, line], o) => reply(line, () => {
    ask(game, "おしはらい", [`${KIMONO[k][1][0]}と ${line[0]}で、にせんえんです。`, `${KIMONO[k][1][1]} to ${line[1]} de, nisen en desu.`, `${KIMONO[k][1][2]} with ${line[2]}: ¥2,000.`], [
      reply(["はい、おねがいします。", "hai, onegai shimasu", "Yes, please."], () => {
        if (!paid(game, 2000)) return;
        inOrder(game, "きつけ", [
          ["たびを はく", "tabi o haku", "put on the split socks"],
          ["きものを きる", "kimono o kiru", "put on the kimono"],
          ["おびを しめる", "obi o shimeru", "tie the sash"],
          ["ぞうりを はく", "zouri o haku", "put on the sandals"],
        ], () => { remember(game, "kimono", [k, o]); game.give("old1_kimono"); drawMirror(); game.chime("good"); me(["よく おにあいですよ。かがみで ごらん ください。", "Yoku oniai desu yo. Kagami de goran kudasai.", "It really suits you. Please have a look in the mirror."]); });
      }, yen(2000)), no(game),
    ]);
  })));
  const stand = (c: string, x: number) => [flat(make(36, 4, (_, r) => r(0, 0, 36, 3, DARK_WOOD)), x, 14), flat(robe(c, null), x, 52)];
  const obiShelf = make(56, 34, (_, r) => { box(r, 0, 0, 56, 34, DARK_WOOD); for (let i = 0; i < 9; i++) { const x = 4 + (i % 3) * 17, y = 3 + Math.floor(i / 3) * 10; box(r, x, y, 14, 8, [GOLD, WHITE, COCOA, CORAL, LILAC, PINK, LIGHT_BLUE, DARK_GOLD, RED][i]); r(x + 5, y + 1, 3, 6, "rgba(255,255,255,.5)"); } });
  const room: Room = {
    ja: "きものや はなごろも", name: "Kimono rental", w: 288, h: 204, floor: ["#D9BE88", "#D2B57E"], wall: "#FFE6EC",
    people: [staff],
    things: [
      ...KIMONO.flatMap(([c], i) => stand(c, 108 + i * 36)), flat(label("きもの レンタル", 8, CREAM), 40, 18), flat(label("いちにち ¥2,000", 7), 42, 36), flat(label("ごじまでに へんきゃく", 7, "#FFE0D2"), 258, 40),
      thing(counterArt(70, DARK_CORAL), 62, 116, [70, 16]), on(paperArt(16, 12), 46, 106, 116), on(vaseArt(PINK), 86, 104, 116),
      thing(mirror, 236, 122, [40, 10]), flat(floorMat(52, 30, "#E4D0F8"), 236, 156),
      thing(obiShelf, 48, 180, [56, 14]), thing(shoji(8, 46), 196, 118, [8, 10]),
      thing(make(26, 12, (_, r) => { for (const x of [0, 14]) { box(r, x, 2, 11, 9, "#E8C9A0"); r(x + 3, 2, 1, 5, RED); r(x + 7, 2, 1, 5, RED); r(x + 4, 6, 3, 1, RED); } }), 236, 186, [26, 8]),
    ],
    spots: [
      spot(62, 130, "Talk", "てんいんさん", choose),
      spot(236, 140, "Look", "かがみ", () => say(game, "タマ", rented() ? ["きものの わたしです。すてきです。", "Kimono no watashi desu. Suteki desu.", "That's me in a kimono. Lovely."] : ["わたしは いつもの ままです。", "Watashi wa itsumo no mama desu.", "I look the same as usual."])),
    ],
  };
  return room;
};

/* ── わがし どころ: buy sweets, or make them ── */
interface Sweet { id: string; line: Line; price: number; colour: string; mark: string }
const SWEETS: Sweet[] = [
  { id: "old1_momiji", line: ["もみじの わがし", "momiji no wagashi", "a maple-leaf sweet"], price: 300, colour: CORAL, mark: GOLD },
  { id: "old1_sakura", line: ["さくらの わがし", "sakura no wagashi", "a cherry-blossom sweet"], price: 300, colour: PINK, mark: DEEP_PINK },
  { id: "old1_usagi", line: ["うさぎの おまんじゅう", "usagi no omanjuu", "a rabbit bun"], price: 250, colour: WHITE, mark: RED },
];
const sweetArt = (s: Sweet) => make(14, 12, (g, r) => { oval(g, 7, 7, 7, 5, INK); oval(g, 7, 7, 6, 4, s.colour); if (s.id === "old1_usagi") { r(3, 0, 2, 4, s.colour); r(7, 0, 2, 4, s.colour); r(4, 6, 1, 1, s.mark); r(8, 6, 1, 1, s.mark); } else { r(6, 4, 2, 6, s.mark); r(4, 6, 6, 2, s.mark); } });
const wagashi: RoomMaker = (game) => {
  const keeper = actor("host-riceCake", 70, 94), maker = actor("chef", 218, 110);
  const me = (l: Line) => say(game, "おみせの ひと", l, keeper);
  const shokunin = (l: Line) => say(game, "しょくにんさん", l, maker);
  for (const s of SWEETS) game.item(s.id, { ja: s.line[0], romaji: s.line[1], en: s.line[2], icon: sweetArt(s) });
  const buy = () => ask(game, "わがし", ["いらっしゃいませ。どれに なさいますか。", "Irasshaimase. Dore ni nasaimasu ka.", "Welcome. Which would you like?"],
    SWEETS.map((s) => ({ ...reply(s.line, () => ask(game, "かず", ["おいくつに なさいますか。", "Oikutsu ni nasaimasu ka.", "How many would you like?"], ([[1, "ひとつ", "hitotsu"], [3, "みっつ", "mittsu"]] as const).map(([n, ja, ro]) =>
      reply([`${ja} ください。`, `${ro} kudasai`, `${n}, please`], () => { if (!paid(game, s.price * n)) return; game.give(s.id, n); me(["ありがとうございます。きょうじゅうに おめしあがり くださいね。", "Arigatou gozaimasu. Kyoujuu ni omeshiagari kudasai ne.", "Thank you. Please eat them today."]); }, yen(s.price * n)))), yen(s.price)), icon: sweetArt(s) })).concat(no(game) as never));
  // The empty part below lifts it on to the counter, and it can be drawn on again.
  const board = make(52, 36, () => {});
  const show = (s: Sweet | null, step: number) => {
    const g = board.getContext("2d")!, r = (x: number, y: number, w: number, h: number, c: string) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    g.clearRect(0, 0, 52, 36); box(r, 0, 10, 52, 16, "#E8C9A0"); r(2, 12, 48, 1, WHITE);
    oval(g, 10, 18, 7, 4, "#5A2F20"); oval(g, 42, 18, 7, 4, s ? s.colour : PINK);
    if (s && step) g.drawImage(sweetArt(s), 19, 8);
  };
  show(null, 0);
  function make_(s: Sweet, done: () => void) {
    inOrder(game, s.line[0], [
      ["てを あらう", "te o arau", "wash your hands"],
      ["きじに いろを つける", "kiji ni iro o tsukeru", "colour the dough"],
      ["あんこを つつむ", "anko o tsutsumu", "wrap the bean paste"],
      ["かたちを つくる", "katachi o tsukuru", "shape it"],
      ["もようを つける", "moyou o tsukeru", "add the pattern"],
    ], () => { show(s, 1); game.chime("good"); done(); });
  }
  const pick = (title: Line, then: (s: Sweet) => void) => ask(game, "しょくにんさん", title, SWEETS.map((s) => ({ ...reply(s.line, () => { show(s, 0); then(s); }), icon: sweetArt(s) })).concat(no(game) as never));
  const workshop = () => ask(game, "しょくにんさん", ["わがしづくりの たいけんは いかがですか。", "Wagashi-zukuri no taiken wa ikaga desu ka.", "Would you like to try making sweets?"], [
    reply(["たいけんしたいです。", "taiken shitai desu", "I want to try (a lesson)."], () => pick(["どれを つくりますか。", "Dore o tsukurimasu ka.", "Which will you make?"], (s) => {
      if (!paid(game, 800)) return;
      make_(s, () => { game.give(s.id); shokunin(["じょうずに できました！ おちゃと どうぞ。", "Jouzu ni dekimashita! Ocha to douzo.", "You made it well! Enjoy it with tea."]); });
    }), yen(800)),
    reply(["しごとを したいです。", "shigoto o shitai desu", "I want to work (a paid job)."], () => {
      const s = SWEETS[Math.floor(Math.random() * SWEETS.length)];
      ask(game, "ちゅうもん", [`ちゅうもんは ${s.line[0]}です。おなじ ものを えらんで ください。`, `Chuumon wa ${s.line[1]} desu. Onaji mono o erande kudasai.`, `The order is ${s.line[2]}. Choose the same one.`], SWEETS.map((c) => ({ ...reply(c.line, () => {
        if (c !== s) { game.chime("bad"); return shokunin(["ちがいます。ちゅうもんを よく きいて ください。", "Chigaimasu. Chuumon o yoku kiite kudasai.", "That's not it. Listen to the order carefully."]); }
        show(s, 0);
        make_(s, () => { game.earn(500); game.chime("coin"); shokunin(["ありがとう！ ごひゃくえん、どうぞ。", "Arigatou! Gohyaku en, douzo.", "Thank you! Here is ¥500."]); });
      }), icon: sweetArt(c) })));
    }, "+¥500"),
    no(game),
  ]);
  const caseArt = make(92, 30, (g, r) => {
    box(r, 0, 0, 92, 30, DARK_WOOD); r(3, 3, 86, 15, "#D8E6FF"); r(5, 4, 30, 1, WHITE); box(r, 3, 17, 86, 11, WOOD);
    for (let i = 0; i < 9; i++) g.drawImage(sweetArt(SWEETS[Math.floor(i / 3)]), 5 + i * 9.3, 8, 9, 8);
  });
  const room: Room = {
    ja: "わがし どころ まるや", name: "Japanese sweet shop", w: 290, h: 206, floor: ["#E4D5CA", "#D9C8BC"], wall: "#FFF0E0",
    people: [keeper, maker],
    things: [
      flat(label("わがし どころ まるや", 8, CREAM), 90, 16), flat(label("わがし たいけん", 7, "#FFE0D2"), 220, 22), flat(windowArt(40, 30), 176, 50),
      ...SWEETS.flatMap((s, i) => [flat(label(yen(s.price), 6), 40 + i * 36, 50), flat(sweetArt(s), 40 + i * 36, 36)]),
      thing(caseArt, 70, 122, [92, 18]),
      thing(counterArt(80, WOOD, "#FFF6E6"), 218, 134, [80, 18]), { img: board, x: 214, base: 134.5 },
      thing(make(22, 30, (g, r) => { box(r, 1, 10, 20, 20, STONE); oval(g, 11, 10, 10, 5, INK); oval(g, 11, 9, 9, 4, WOOD); for (const x of [6, 11, 15]) r(x, 1, 1, 5, WHITE); }), 266, 92, [22, 14]),
      thing(umbrella(), 36, 168, [10, 6]), thing(make(44, 16, (_, r) => { box(r, 0, 2, 44, 8, RED); r(3, 10, 3, 6, INK); r(38, 10, 3, 6, INK); }), 56, 182, [44, 10]),
      thing(andon(), 266, 182, [14, 8]),
    ],
    spots: [
      spot(70, 136, "Buy", "わがし", buy),
      spot(218, 148, "Make", "たいけん", workshop),
    ],
  };
  return room;
};

/* ── ちゃしつ: a small quiet room for the tea ceremony ── */
const chashitsu: RoomMaker = (game) => {
  const host = actor("granny", 186, 112);
  const me = (l: Line) => say(game, "せんせい", l, host);
  let shoes = false, looked = false, done = false;
  const bowl = make(16, 22, () => {});
  const fill = (c: string | null) => {
    const g = bowl.getContext("2d")!;
    g.clearRect(0, 0, 16, 22);
    if (!c) return;
    oval(g, 8, 6, 8, 6, INK); oval(g, 8, 6, 7, 5, "#4B4470"); oval(g, 8, 4, 5, 2.5, c);
  };
  const kettle = make(30, 26, (g, r) => { box(r, 0, 16, 30, 10, DARK_WOOD); oval(g, 15, 12, 11, 8, INK); oval(g, 15, 12, 10, 7, "#4A3A46"); r(10, 3, 10, 2, INK); r(14, 1, 2, 2, GOLD); r(7, 9, 3, 2, STONE); });
  function enter() {
    shoes = !shoes; game.chime("pickup");
    say(game, "タマ", shoes ? ["くつを ぬいで、ちいさい いりぐちから はいります。", "Kutsu o nuide, chiisai iriguchi kara hairimasu.", "I take my shoes off and go in through the little door."] : ["くつを はきます。", "Kutsu o hakimasu.", "I put my shoes on."]);
  }
  function look() {
    if (!shoes) return me(["まず くつを ぬいで ください。", "Mazu kutsu o nuide kudasai.", "First, please take off your shoes."]);
    looked = true;
    pages(game, "とこのま", [
      ["かけじくには「わけいせいじゃく」と かいて あります。", "Kakejiku ni wa \"wa kei sei jaku\" to kaite arimasu.", "The scroll says: harmony, respect, purity, calm."],
      ["はなも いちりん あります。", "Hana mo ichirin arimasu.", "There is also a single flower."],
    ], () => game.closeMenu());
  }
  function sit() {
    if (!shoes) return me(["くつを ぬいで おあがり ください。", "Kutsu o nuide oagari kudasai.", "Please take your shoes off before stepping up."]);
    if (!looked) return me(["さきに とこのまを ごらんください。", "Saki ni tokonoma o goran kudasai.", "First, please look at the alcove."]);
    if (done) return me(["また いらしてください。", "Mata irashite kudasai.", "Please come again."]);
    ask(game, "おちゃかい", ["おちゃと おかしは せんにひゃくえんです。", "Ocha to okashi wa sen nihyaku en desu.", "Tea and a sweet are ¥1,200."], [
      reply(["おねがいいたします。", "onegai itashimasu", "Yes, please."], () => {
        if (!paid(game, 1200)) return;
        inOrder(game, "おさほう", [
          ["おかしを さきに いただく", "okashi o saki ni itadaku", "eat the sweet first"],
          ["おじぎを して ちゃわんを とる", "ojigi o shite chawan o toru", "bow and take the bowl"],
          ["ちゃわんを にかい まわす", "chawan o nikai mawasu", "turn the bowl twice"],
          ["おちゃを のむ", "ocha o nomu", "drink the tea"],
          ["のみくちを ふいて もどす", "nomikuchi o fuite modosu", "wipe the rim and put it back"],
        ], () => {
          fill("#5A2F20"); done = true; game.chime("good");
          ask(game, "せんせい", ["いかがでしたか。", "Ikaga deshita ka.", "How was it?"], [
            reply(["けっこうな おてまえでした。", "kekkou na otemae deshita", "It was splendidly made."], () => { remember(game, "tea", flag(game, "tea", 0) + 1); me(["ありがとう ございます。", "Arigatou gozaimasu.", "Thank you very much."]); }),
            reply(["にがかったです。", "nigakatta desu", "It was bitter."], () => me(["ふふ。おかしと いっしょに たのしむのですよ。", "Fufu. Okashi to issho ni tanoshimu no desu yo.", "Hehe. That is why we enjoy it with a sweet."])),
          ]);
          fill("#C9A227");
        });
      }, yen(1200)), no(game),
    ]);
  }
  const hedge = make(30, 46, (_, r) => { box(r, 0, 0, 30, 46, "#E8C9A0"); box(r, 5, 18, 20, 26, DARK_WOOD); r(8, 21, 14, 21, "#3A2430"); r(2, 4, 26, 1, DARK_WOOD); r(2, 10, 26, 1, DARK_WOOD); });
  const room: Room = {
    ja: "ちゃしつ しずく", name: "Tea ceremony house", w: 270, h: 200, floor: ["#D9BE88", "#D2B57E"], wall: "#D9C1A0",
    people: [host],
    things: [
      flat(make(76, 56, (_, r) => { box(r, 0, 0, 76, 56, DARK_WOOD); r(4, 4, 68, 48, "#C6A884"); r(4, 46, 68, 6, WOOD); }), 66, 56),
      flat(scroll("和敬清寂"), 58, 52), on(vaseArt(RED, "#5B3A2E"), 90, 50, 56), flat(shoji(62), 190, 50), flat(hedge, 244, 56), flat(label("ちゃしつ しずく", 7, CREAM), 134, 16),
      ...[[80, 126], [114, 126]].map(([x, y]) => flat(cushion("#7657B8"), x, y)),
      thing(kettle, 222, 118, [30, 12]), on(make(10, 16, (_, r) => { box(r, 0, 4, 10, 12, DARK_WOOD); r(4, 0, 1, 6, "#E8C9A0"); }), 244, 112, 118),
      thing(lowTable(30), 150, 130, [30, 10]), { img: bowl, x: 150, base: 130.5 },
      flat(floorMat(64, 30, "#B8ADB0"), 46, 192), thing(make(22, 8, (_, r) => { for (const x of [0, 12]) box(r, x, 0, 9, 8, "#8A5440"); }), 30, 176),
      thing(andon(), 250, 176, [14, 8]), wall(200, 120, 2, 2),
    ],
    spots: [
      spot(48, 176, "Use", "くつ", enter),
      spot(64, 74, "Look", "とこのま", look, { mark: 50, reach: 18 }),
      spot(100, 132, "Sit", "おちゃかい", sit),
    ],
  };
  fill(null);
  return room;
};

/* ── おどりば はなあかり: a ticket, a numbered seat, and a dance ── */
const odori: RoomMaker = (game) => {
  const dancer = { img: maiko(), x: 150, y: 70 };
  const seller = actor("yui", 42, 108);
  let seat: "まえ" | "うしろ" | null = null, show = 0, clapped = true;
  const me = (l: Line) => say(game, "うけつけ", l, seller);
  const sell = () => seat ? me(["おせきは あちらです。しゃしんの さつえいは ごえんりょ ください。", "Oseki wa achira desu. Shashin no satsuei wa go-enryo kudasai.", "Your seat is over there. Please refrain from taking photos."])
    : ask(game, "きっぷ", ["きょうの おどりの きっぷですね。どの おせきに なさいますか。", "Kyou no odori no kippu desu ne. Dono oseki ni nasaimasu ka.", "A ticket for today's dance. Which seat would you like?"], ([
      ["まえ", "mae", "front seat", 1500], ["うしろ", "ushiro", "back seat", 900],
    ] as const).map(([ja, ro, en, price]) => reply([`${ja}の せきを おねがいします。`, `${ro} no seki o onegai shimasu`, `A ${en}, please`], () => {
      if (!paid(game, price)) return;
      seat = ja; me(["はい、どうぞ。けいたいでんわの でんげんは おきり ください。", "Hai, douzo. Keitai denwa no dengen wa okiri kudasai.", "Here you are. Please switch off your phone."]);
    }, yen(price))).concat(no(game)));
  function sit(where: "まえ" | "うしろ") {
    if (!seat) return me(["さきに きっぷを かって ください。", "Saki ni kippu o katte kudasai.", "Please buy a ticket first."]);
    if (seat !== where) return me([`おきゃくさまの せきは ${seat}です。`, `Okyakusama no seki wa ${seat === "まえ" ? "mae" : "ushiro"} desu.`, `Your seat is at the ${seat === "まえ" ? "front" : "back"}.`]);
    if (show > 0) return;
    if (!clapped) return applaud();
    show = 8; clapped = false; game.chime("bell");
    game.toast("はじまります (the dance begins)");
  }
  const applaud = () => ask(game, "おしまい", ["おどりが おわりました。", "Odori ga owarimashita.", "The dance has ended."], [
    reply(["はくしゅを する", "hakushu o suru", "clap"], () => { clapped = true; seat = null; game.chime("good"); remember(game, "dance", flag(game, "dance", 0) + 1); say(game, "まいこさん", ["おおきに。また みに きて くださいね。", "Ookini. Mata mi ni kite kudasai ne.", "Thank you (old-capital style). Please come and watch again."], dancer); }),
    reply(["しゃしんを とる", "shashin o toru", "take a photo"], () => { game.chime("bad"); me(["さつえいは ごえんりょ ください。", "Satsuei wa go-enryo kudasai.", "Please refrain from taking photos."]); }),
  ]);
  const curtain = make(250, 56, (_, r) => {
    r(0, 0, 250, 56, DARK_WOOD); r(8, 4, 234, 52, "#E8C468"); for (let x = 20; x < 240; x += 26) r(x, 4, 1, 52, DARK_GOLD);
    for (let x = 30; x < 220; x += 44) { r(x, 24, 3, 32, DARK_WOOD); for (const [dx, dy] of [[-6, 22], [4, 18], [-1, 14], [6, 28]]) { box(r, x + dx, dy, 8, 7, CORAL); r(x + dx + 2, dy + 2, 3, 2, GOLD); } }
    r(0, 0, 250, 6, RED); for (let x = 4; x < 250; x += 16) { r(x, 6, 8, 5, RED); r(x + 2, 9, 4, 2, GOLD); }
  });
  const fan = make(16, 10, (g, r) => { g.fillStyle = INK; g.beginPath(); g.moveTo(8, 10); g.arc(8, 10, 9, Math.PI, 0); g.fill(); g.fillStyle = GOLD; g.beginPath(); g.moveTo(8, 9); g.arc(8, 9, 7, Math.PI, 0); g.fill(); r(7, 5, 2, 2, RED); });
  const room: Room = {
    ja: "おどりば はなあかり", name: "Dance hall", w: 300, h: 210, floor: ["#B8744F", "#AC6A46"], wall: "#5B3A2E",
    people: [seller],
    things: [
      flat(curtain, 150, 56), flat(floorMat(230, 30, "#E8C9A0"), 150, 90), wall(150, 90, 230, 30),
      thing(andon(), 24, 82, [14, 10]), thing(andon(), 276, 82, [14, 10]),
      ...[96, 150, 204].map((x) => flat(cushion(RED), x, 120)), ...[96, 150, 204].map((x) => flat(cushion("#7657B8"), x, 164)),
      flat(label("まえ", 7), 244, 116), flat(label("うしろ", 7), 244, 160),
      thing(counterArt(52, DARK_CORAL), 42, 124, [52, 16]), on(paperArt(14, 10), 30, 114, 124), on(label("きっぷ", 6), 54, 112, 124),
      flat(label("しゃしんは ×", 7, "#FFE0D2"), 46, 178), thing(vaseArt(CORAL), 270, 178, [12, 6]),
    ],
    spots: [
      spot(42, 138, "Buy", "きっぷ", sell, { mark: 90 }),
      spot(150, 122, "Sit", "まえの せき", () => sit("まえ"), { mark: 100 }),
      spot(150, 168, "Sit", "うしろの せき", () => sit("うしろ"), { mark: 146 }),
    ],
    update(dt) {
      if (show > 0 && (show -= dt) <= 0) { game.chime("good"); applaud(); }
    },
    draw(g, t) {
      // The dancer, swaying while the show is on.
      const on_ = show > 0, x = 150 + (on_ ? Math.round(Math.sin(t * 1.6) * 40) : 0), y = 84 - (on_ ? Math.floor(t * 3) % 2 : 0);
      g.drawImage(dancer.img, x - 7, y - 24);
      g.drawImage(fan, x + (Math.sin(t * 3.2) > 0 || !on_ ? 5 : -21), y - 14 - (on_ ? Math.round(Math.sin(t * 2) * 4) : 0));
      if (on_) for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? CORAL : GOLD; g.fillRect(30 + ((i * 57 + t * 12) % 240), 6 + ((i * 23 + t * 22) % 76), 3, 2); }
    },
  };
  return room;
};

export const laneRooms: Record<string, RoomMaker> = { old1_kimono: kimono, old1_wagashi: wagashi, old1_chashitsu: chashitsu, old1_odori: odori };
