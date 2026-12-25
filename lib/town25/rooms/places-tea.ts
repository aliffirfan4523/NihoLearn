/** The tea house in the park: shoes off, sit on the mats, order, and enjoy it politely. */
import { COCOA, CREAM, DARK_WOOD, GOLD, INK, PINK, STONE, WHITE, WOOD, actor, label, make, type Room, type RoomMaker } from "./api";
import { ask, box, flat, inOrder, on, oval, pages, remember, flag, reply, spot, tell, thing, vaseArt, windowArt, type Line } from "./places-kit";

type Order = { name: Line; yen: number; matcha?: boolean };
/** The sweet follows the season, as in a real tea house. */
function seasonal(): Line {
  const m = new Date().getMonth() + 1;
  return m >= 3 && m <= 5 ? ["さくらもち", "sakuramochi", "a cherry leaf rice cake"] : m >= 6 && m <= 8 ? ["みずようかん", "mizu youkan", "a cool bean jelly"]
    : m >= 9 && m <= 11 ? ["くりきんとん", "kuri kinton", "a chestnut sweet"] : ["ゆずまんじゅう", "yuzu manjuu", "a yuzu bun"];
}
/** The hanging scroll is changed between visits. */
const SCROLLS: { ji: string; yomi: Line }[] = [
  { ji: "和敬", yomi: ["かけじくの じは 「わけい」と よみます。", "Kakejiku no ji wa \"wakei\" to yomimasu.", "和敬 (wakei): harmony and respect."] },
  { ji: "一期一会", yomi: ["かけじくの じは 「いちごいちえ」と よみます。", "Kakejiku no ji wa \"ichigo ichie\" to yomimasu.", "一期一会: this meeting happens only once, so treasure it."] },
  { ji: "喫茶去", yomi: ["かけじくの じは 「きっさこ」と よみます。", "Kakejiku no ji wa \"kissako\" to yomimasu.", "喫茶去: come, have a cup of tea."] },
];
/** What the host asks over tea: a question, two answers, and what she says to each. */
const TALK: { ask: Line; answers: [Line, Line][] }[] = [
  { ask: ["きょうは さむいですか、あついですか。", "Kyou wa samui desu ka, atsui desu ka.", "Is it cold or hot today?"], answers: [
    [["さむいです", "samui desu", "it is cold"], ["あついおちゃが いいですね。", "Atsui ocha ga ii desu ne.", "Hot tea is just the thing."]],
    [["あついです", "atsui desu", "it is hot"], ["すいぶんを とって くださいね。", "Suibun o totte kudasai ne.", "Do keep drinking plenty."]],
  ] },
  { ask: ["あまい ものは すきですか。", "Amai mono wa suki desu ka.", "Do you like sweet things?"], answers: [
    [["はい、だいすきです", "hai, daisuki desu", "yes, I love them"], ["よかった。わがしは てづくりですよ。", "Yokatta. Wagashi wa tezukuri desu yo.", "Good. The sweets are handmade."]],
    [["すこしだけ", "sukoshi dake", "just a little"], ["おちゃと いっしょなら おいしいですよ。", "Ocha to issho nara oishii desu yo.", "With tea they are very good."]],
  ] },
  { ask: ["どちらから いらっしゃいましたか。", "Dochira kara irasshaimashita ka.", "Where have you come from?"], answers: [
    [["えきまえから きました", "ekimae kara kimashita", "from Station Square"], ["ちかいですね。また きてね。", "Chikai desu ne. Mata kite ne.", "That is close. Come again."]],
    [["とおくから きました", "tooku kara kimashita", "from far away"], ["まあ、ようこそ。", "Maa, youkoso.", "My, welcome indeed."]],
  ] },
  { ask: ["にわの はなを みましたか。", "Niwa no hana o mimashita ka.", "Did you see the flowers in the garden?"], answers: [
    [["はい、きれいでした", "hai, kirei deshita", "yes, they were pretty"], ["ありがとう。まいあさ みずを あげています。", "Arigatou. Maiasa mizu o agete imasu.", "Thank you. I water them every morning."]],
    [["いいえ、まだです", "iie, mada desu", "no, not yet"], ["かえりに ぜひ みてね。", "Kaeri ni zehi mite ne.", "Do look on your way home."]],
  ] },
];
const MENU: Order[] = [
  { name: ["まっちゃと わがし", "matcha to wagashi", "matcha with a sweet"], yen: 700, matcha: true },
  { name: ["おだんご", "odango", "rice dumplings on a stick"], yen: 350 },
  { name: ["ほうじちゃ", "houjicha", "roasted green tea"], yen: 300 },
];
const ETIQUETTE: Line[] = [
  ["おかしを さきに たべる", "okashi o saki ni taberu", "eat the sweet first"],
  ["「おてまえ ちょうだいいたします」と いう", "\"otemae choudai itashimasu\" to iu", "say thanks for the tea before drinking"],
  ["ちゃわんを ひだりてに のせる", "chawan o hidarite ni noseru", "rest the bowl on your left palm"],
  ["ちゃわんを にど まわす", "chawan o nido mawasu", "turn the bowl twice, away from its front"],
  ["おちゃを のむ", "ocha o nomu", "drink the tea"],
  ["のみくちを ふいて、ちゃわんを もどす", "nomikuchi o fuite, chawan o modosu", "wipe the rim and turn the bowl back"],
];

const teahouse: RoomMaker = (game) => {
  const host = actor("granny", 218, 96);
  let shoesOff = false, order: Order | null = null, served = false, eaten = false;
  const visits = flag(game, "teaVisits", 0);
  remember(game, "teaVisits", visits + 1);
  const scroll = SCROLLS[visits % SCROLLS.length], sweet = seasonal();
  let talks = visits;
  const chat = () => {
    const t = TALK[talks++ % TALK.length];
    ask(game, "おばあさん", t.ask, t.answers.map(([mine, hers]) => reply(mine, () => say(hers))));
  };
  const say = (line: Line) => tell(game, "おばあさん", line, host.img);

  let tray = make(26, 14, () => {});
  const set = (what: Order | null, empty = false) => {
    const g = tray.getContext("2d")!;
    g.clearRect(0, 0, 26, 14);
    if (!what) return;
    const r = (x: number, y: number, w: number, h: number, c: string) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    box(r, 0, 5, 26, 9, "#7657B8");
    if (what.yen === 350) { r(3, 9, 20, 1, WOOD); if (!empty) for (const [x, c] of [[5, PINK], [11, WHITE], [17, GOLD]] as const) { oval(g, x + 2, 8, 3.5, 3.5, INK); oval(g, x + 2, 8, 2.5, 2.5, c); } return; }
    box(r, 3, 2, 11, 9, what.matcha ? "#4B4470" : "#E8C9A0"); r(5, 3, 7, 2, empty ? COCOA : what.matcha ? "#C9A227" : DARK_WOOD);
    if (what.matcha && !empty) { oval(g, 20, 8, 4, 3.5, INK); oval(g, 20, 8, 3, 2.5, PINK); r(19, 7, 2, 1, WHITE); }
  };

  function shoes() {
    if (shoesOff && order && !eaten) return say(["どうぞ、ごゆっくり。", "Douzo, goyukkuri.", "Please, take your time."]);
    shoesOff = !shoesOff; game.chime("pickup");
    tell(game, "タマ", shoesOff ? ["くつを ぬいで、たたみに あがります。", "Kutsu o nuide, tatami ni agarimasu.", "I take my shoes off and step up onto the mats."] : ["くつを はきます。", "Kutsu o hakimasu.", "I put my shoes on."]);
  }
  function sit() {
    if (!shoesOff) return say(["くつを ぬいで おあがり ください。", "Kutsu o nuide oagari kudasai.", "Please take your shoes off before stepping up."]);
    if (served) return taste();
    if (order) return say(["しょうしょう おまちください。", "Shoushou omachi kudasai.", "One moment, please."]);
    ask(game, "おしながき", ["いらっしゃいませ。ごちゅうもんは おきまりですか。", "Irasshaimase. Gochuumon wa okimari desu ka.", "Welcome. Have you decided on your order?"], MENU.map((o) => ({
      ...reply([`${o.name[0]}を おねがいします`, `${o.name[1]} o onegai shimasu`, o.matcha ? `${o.name[2]} (today: ${sweet[2]}), please` : `${o.name[2]}, please`], () => {
        if (game.save.yen < o.yen) return say(["おかねが たりないようです。また いらしてね。", "Okane ga tarinai you desu. Mata irashite ne.", "You seem short of money. The school quiz pays pocket money. Come again."]);
        order = o; served = true; set(o); game.chime("good");
        say(o.matcha
          ? [`おまたせしました。きょうの おかしは ${sweet[0]}です。どうぞ。`, `Omatase shimashita. Kyou no okashi wa ${sweet[1]} desu. Douzo.`, `Today's sweet is ${sweet[2]}. Sit down again to enjoy it.`]
          : [`おまたせしました。${o.name[0]}です。どうぞ。`, `Omatase shimashita. ${o.name[1]} desu. Douzo.`, `Here is your ${o.name[2]}. Sit down again to enjoy it.`]);
      }), end: `¥${o.yen}`,
    })));
  }
  function taste() {
    const o = order!;
    if (eaten) return say(["おかいけいは こちらで どうぞ。", "Okaikei wa kochira de douzo.", "Please pay over here when you are ready."]);
    const done = () => { eaten = true; set(o, true); game.chime("good"); };
    if (!o.matcha) return pages(game, "いただきます", [
      ["いただきます。", "Itadakimasu.", "(Said before eating or drinking.)"],
      ["おいしいです。", "Oishii desu.", "It is delicious."],
      ["ごちそうさまでした。", "Gochisousama deshita.", "(Said after eating or drinking.)"],
    ], () => { done(); chat(); });
    pages(game, "おさほう", [["おちゃの いただきかたを やって みましょう。", "Ocha no itadakikata o yatte mimashou.", "Let's try the manners of tea. (Schools differ a little.)"]], () =>
      inOrder(game, "おさほう", ETIQUETTE, () => { done(); remember(game, "tea", flag(game, "tea", 0) + 1); pages(game, "おばあさん", [["とても じょうずですね。", "Totemo jouzu desu ne.", "Beautifully done. (You can say: けっこうな おてまえでした.)"]], chat); }));
  }
  function counter() {
    if (!order) return say(shoesOff ? ["どうぞ、ざぶとんに すわって ください。", "Douzo, zabuton ni suwatte kudasai.", "Please sit on a cushion, and I will take your order."] : ["いらっしゃい。くつを ぬいで どうぞ。", "Irasshai. Kutsu o nuide douzo.", "Welcome. Shoes off, and come on up."]);
    if (!eaten) return say(["どうぞ、めしあがれ。", "Douzo, meshiagare.", "Please, enjoy."]);
    const o = order;
    ask(game, "おかいけい", [`おかいけいは ${o.yen === 700 ? "ななひゃく" : o.yen === 350 ? "さんびゃくごじゅう" : "さんびゃく"}えんです。`, `Okaikei wa ${o.yen === 700 ? "nanahyaku" : o.yen === 350 ? "sanbyaku gojuu" : "sanbyaku"} en desu.`, `That is ¥${o.yen}.`], [
      { ...reply(["ごちそうさまでした", "gochisousama deshita", "thank you for the meal (and pay)"], () => {
        game.pay(o.yen); game.chime("coin"); order = null; served = false; eaten = false; set(null);
        say(["ありがとうございました。また どうぞ。", "Arigatou gozaimashita. Mata douzo.", "Thank you. Come again."]);
      }), end: `¥${o.yen}` },
    ]);
  }

  const zabuton = (c: string) => make(26, 14, (_, r) => { r(2, 0, 22, 14, INK); r(0, 2, 26, 10, INK); r(3, 1, 20, 12, c); r(1, 3, 24, 8, c); r(4, 2, 18, 1, "rgba(255,255,255,.45)"); r(12, 6, 2, 2, WHITE); for (const x of [0, 24]) { r(x, 0, 2, 2, GOLD); r(x, 12, 2, 2, GOLD); } });
  const lamp = () => make(14, 30, (_, r) => { box(r, 2, 0, 10, 3, DARK_WOOD); box(r, 1, 2, 12, 20, CREAM); r(4, 8, 6, 8, "#FFE0A0"); r(2, 12, 10, 1, DARK_WOOD); box(r, 1, 21, 12, 3, DARK_WOOD); r(3, 24, 2, 6, INK); r(9, 24, 2, 6, INK); });
  const low = make(44, 18, (_, r) => { box(r, 0, 0, 44, 11, "#9B5A3C"); r(3, 2, 38, 1, "rgba(255,255,255,.35)"); box(r, 3, 10, 5, 8, DARK_WOOD); box(r, 36, 10, 5, 8, DARK_WOOD); });
  const hearth = make(36, 30, (g, r) => { box(r, 0, 10, 36, 20, DARK_WOOD); r(4, 14, 28, 12, STONE); oval(g, 18, 17, 10, 9, INK); oval(g, 18, 17, 9, 8, "#4B4470"); r(12, 7, 12, 3, INK); r(16, 3, 4, 4, INK); r(27, 13, 5, 2, INK); r(13, 13, 3, 2, WHITE); });
  const alcove = make(56, 50, (g, r) => {
    box(r, 0, 0, 56, 50, DARK_WOOD); r(3, 3, 50, 44, "#E8D3A0");
    box(r, 19, 5, 18, 34, CREAM); r(19, 5, 18, 4, "#7657B8"); r(19, 35, 18, 4, "#7657B8");
    g.fillStyle = INK; g.font = "600 9px 'Klee One','Zen Kaku Gothic New',serif"; g.textAlign = "center"; const chars = [...scroll.ji], step = Math.min(11, 24 / chars.length);
    g.font = `600 ${Math.min(9, step)}px 'Klee One','Zen Kaku Gothic New',serif`; g.textBaseline = "middle";
    chars.forEach((c, i) => g.fillText(c, 28, 22 + (i - (chars.length - 1) / 2) * step));
  });
  const step = make(272, 34, (_, r) => { r(0, 0, 272, 34, "#B8ADB0"); r(0, 0, 272, 2, INK); r(0, 2, 272, 6, WOOD); r(0, 8, 272, 1, INK); box(r, 120, 22, 32, 10, DARK_WOOD); });
  const mats = make(272, 100, (_, r) => { for (let x = 0; x <= 272; x += 68) r(Math.min(x, 270), 0, 2, 100, "#8A6A3C"); r(0, 48, 272, 2, "#8A6A3C"); });
  // The tray is drawn on as tea comes and goes, so later drawing goes to the copy that stands on the table.
  const onTray = on(tray, 76, 116, 124);
  tray = onTray.img;
  const room: Room = {
    ja: "ちゃや", name: "Tea house", w: 280, h: 204, floor: ["#E8D3A0", "#E2CB95"], wall: "#FFF6E6",
    people: [host],
    things: [
      flat(mats, 140, 164), flat(step, 140, 200),
      flat(alcove, 140, 50), flat(windowArt(48, 34), 48, 44), flat(windowArt(48, 34), 232, 44), flat(label("おちゃや", 8), 94, 22),
      thing(vaseArt(), 176, 70, [14, 8]), thing(hearth, 218, 118, [36, 16]),
      flat(zabuton("#D9553A"), 76, 146), flat(zabuton("#A98BEB"), 76, 94), flat(zabuton("#A98BEB"), 34, 122),
      thing(low, 76, 124, [44, 12]), onTray,
      thing(vaseArt("#FF7F5C", "#4B4470"), 20, 80, [14, 8]), thing(lamp(), 258, 82, [14, 8]), thing(lamp(), 24, 160, [14, 8]),
      flat(zabuton("#D9553A"), 190, 146), thing(low, 190, 166, [44, 12]),
    ],
    spots: [
      spot(48, 182, "Use", "くつ", shoes),
      spot(76, 138, "Sit", "ざぶとん", sit),
      spot(218, 132, "Talk", "おばあさん", counter),
      spot(140, 68, "Read", "かけじく", () => tell(game, "かけじく", scroll.yomi)),
    ],
    leave() {
      if (order) { game.say("おばあさん", "おかいけいを おねがいします。", "Okaikei o onegai shimasu.", "Please pay before you go.", host.img); return false; }
      if (shoesOff) { game.say("おばあさん", "あら、くつ わすれてるわよ。", "Ara, kutsu wasureteru wa yo.", "Oh, you're forgetting your shoes.", host.img); return false; }
      return true;
    },
  };
  return room;
};
export const rooms = { teahouse };
