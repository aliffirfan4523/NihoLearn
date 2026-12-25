/** Inside the canal quarter: the crab restaurant, a takoyaki table, an electric shop with games, and two alley counters. */
import { BLUE, COCOA, CORAL, CREAM, DARK_WOOD, DEEP_PINK, GOLD, INK, LIGHT_BLUE, LILAC, PINK, RED, STONE, WHITE, WISTERIA, WOOD, actor, label, make, type Room, type RoomMaker, type Row } from "../rooms/api";
import { box, counterArt, flat, inOrder, on, oval, paperArt, spot, tableArt, thing, vaseArt, windowArt, type Line } from "../rooms/places-kit";
import { L, ask, canPay, cushion, give, lanternArt, reply, settle, stool, tell, yen, type Said } from "./east2-kit";

/* ── まるはさみ: the crab restaurant ── */
import { broadway } from "./east2-rooms-broadway";
const DISHES: (Said & { yen: number; pot?: boolean })[] = [
  { ...L("かに なべ", "kani nabe", "crab hot pot"), yen: 2400, pot: true },
  { ...L("やきがに", "yakigani", "grilled crab"), yen: 1500 },
  { ...L("かにめし", "kanimeshi", "crab rice"), yen: 900 },
  { ...L("かにコロッケ", "kani korokke", "crab croquette"), yen: 600 },
];
const COUNT_HIKI: Said[] = [L("さんびき", "sanbiki", "three"), L("よんひき", "yonhiki", "four"), L("ごひき", "gohiki", "five"), L("ろっぴき", "roppiki", "six")];
const crabArt = (colour = "#D63A4F") => make(20, 14, (g, r) => {
  for (const x of [1, 4, 14, 17]) r(x, 9, 2, 4, INK);
  oval(g, 10, 8, 7, 4.5, INK); oval(g, 10, 8, 6, 3.5, colour);
  for (const x of [3, 17]) { oval(g, x, 4, 3, 3, INK); oval(g, x, 4, 2, 2, colour); r(x, 1, 1, 3, INK); }
  r(8, 5, 1, 2, INK); r(11, 5, 1, 2, INK);
});

const crab: RoomMaker = (game) => {
  const host = actor("suzuki", 60, 100);
  let seated = false, order: (typeof DISHES)[number] | null = null, eaten = false;
  const say = (line: Said) => tell(game, "てんいん", line, host);
  const plate = make(34, 20, () => {});
  const serve = (empty: boolean) => {
    const g = plate.getContext("2d")!;
    g.clearRect(0, 0, 34, 20);
    if (!order) return;
    if (order.pot) { oval(g, 17, 12, 16, 8, INK); oval(g, 17, 11, 14, 6, "#75645C"); oval(g, 17, 10, 11, 4.5, "#F5D9A0"); }
    else { oval(g, 17, 12, 15, 7, INK); oval(g, 17, 11, 13.5, 6, WHITE); }
    if (!empty) g.drawImage(crabArt(order.yen === 600 ? "#C97F1E" : "#D63A4F"), 7, order.pot ? 1 : 3);
  };
  function welcome() {
    if (order && eaten) return pay();
    if (seated) return say(L("ごゆっくり どうぞ。", "Goyukkuri douzo.", "Please take your time."));
    ask(game, "てんいん", L("いらっしゃいませ！ なんめいさまですか。", "Irasshaimase! Nanmei-sama desu ka.", "Welcome! How many people?"), [
      reply(L("ひとりです", "hitori desu", "just me"), () => { seated = true; game.chime("good"); say(L("こちらの せきへ どうぞ。", "Kochira no seki e douzo.", "This way to your seat, please. Sit at the table with the red cushion.")); }),
      reply(L("ふたりです", "futari desu", "two people"), () => say(L("おきゃくさま、おひとりですよね。", "Okyakusama, ohitori desu yo ne.", "You are on your own, aren't you? (ひとり means one person.)"))),
    ]);
  }
  function eat() {
    const o = order!;
    const done = () => { eaten = true; serve(true); game.chime("good"); say(L("かにを たべると、しずかに なりますね。", "Kani o taberu to, shizuka ni narimasu ne.", "People go quiet when they eat crab. Pay at the register when you are ready.")); };
    const shell: Line[] = [
      ["あしを はさみで きる", "ashi o hasami de kiru", "cut the leg with scissors"],
      ["かにスプーンで みを だす", "kani supuun de mi o dasu", "push the meat out with the crab spoon"],
      ["みを たべる", "mi o taberu", "eat the meat"],
    ];
    const pot: Line[] = [
      ["だしを あたためる", "dashi o atatameru", "heat the broth"],
      ["かにと やさいを いれる", "kani to yasai o ireru", "put in the crab and vegetables"],
      ["ふたを して まつ", "futa o shite matsu", "put the lid on and wait"],
    ];
    if (o.pot) return inOrder(game, "かに なべ", pot, () => inOrder(game, "かにの たべかた", shell, done));
    if (o.yen === 1500) return inOrder(game, "かにの たべかた", shell, done);
    ask(game, o.ja, L("いただきます。", "Itadakimasu.", "(Said before eating.)"), [reply(L("おいしい！", "oishii", "delicious!"), done)]);
  }
  function sit() {
    if (!seated) return say(L("いりぐちで おまちください。", "Iriguchi de omachi kudasai.", "Please wait at the entrance to be seated."));
    if (order) return eaten ? say(L("おかいけいは レジで おねがいします。", "Okaikei wa reji de onegai shimasu.", "Please pay at the register.")) : eat();
    ask(game, "おしながき", L("ごちゅうもんは おきまりですか。", "Gochuumon wa okimari desu ka.", "Have you decided on your order?"), DISHES.map((d) =>
      reply(L(`${d.ja}を ください`, `${d.romaji} o kudasai`, `${d.en}, please`), () => {
        if (!canPay(game, d.yen, "てんいん", host)) return;
        order = d; serve(false); game.chime("good");
        say(L(`おまたせしました。${d.ja}です。`, `Omatase shimashita. ${d.romaji} desu.`, `Here is your ${d.en}. Sit down again to eat it.`));
      }, { end: yen(d.yen) })));
  }
  function pay() {
    if (!order) return say(L("おかいけいは おしょくじの あとで おねがいします。", "Okaikei wa oshokuji no ato de onegai shimasu.", "You can pay after your meal."));
    if (!eaten) return say(L("あたたかいうちに おめしあがり ください。", "Atatakai uchi ni omeshiagari kudasai.", "Please eat it while it is warm."));
    settle(game, "てんいん", host, order.yen, () => { order = null; eaten = false; seated = false; serve(false); });
  }
  function tank() {
    ask(game, "いけす", L("かには なんびき いますか。", "Kani wa nanbiki imasu ka.", "How many crabs are there? (Small animals are counted with ひき.)"), COUNT_HIKI.map((c, i) =>
      reply(c, () => {
        game.chime(i === 2 ? "good" : "bad");
        tell(game, "タマ", i === 2 ? L("ごひきです！ げんきですね。", "Gohiki desu! Genki desu ne.", "Five! They are lively.") : L("もういちど かぞえます。", "Mou ichido kazoemasu.", "I will count them again."));
      })));
  }
  const water = make(72, 46, (g, r) => {
    box(r, 0, 0, 72, 46, STONE); r(3, 4, 66, 30, "#9DB9F2"); r(3, 4, 66, 3, WHITE);
    for (const [x, y] of [[6, 10], [28, 8], [49, 11], [16, 21], [42, 22]]) g.drawImage(crabArt(), x, y);
    box(r, 0, 34, 72, 12, DARK_WOOD);
  });
  const bigSign = make(70, 34, (g, r) => { box(r, 0, 0, 70, 34, "#D63A4F"); g.drawImage(crabArt("#FF7F5C"), 15, 3, 40, 28); });
  const room: Room = {
    ja: "まるはさみ", name: "Crab restaurant", w: 300, h: 214, floor: ["#C99A6A", "#BF8F60"], wall: "#FFF3DC",
    people: [host],
    things: [
      flat(bigSign, 150, 46), flat(label("かに なべ 2400えん", 7), 90, 24), flat(label("かにめし 900えん", 7), 214, 24),
      thing(counterArt(52, "#D63A4F"), 60, 114, [52, 12]), on(paperArt(12, 9), 74, 100, 114),
      thing(water, 256, 104, [72, 22]),
      flat(cushion("#D63A4F"), 150, 164), thing(tableArt(56, 22), 150, 144, [56, 14]), on(plate, 150, 138, 144),
      flat(cushion("#A98BEB"), 232, 186), thing(tableArt(44), 232, 174, [44, 12]),
      flat(cushion("#FFB938"), 62, 192), thing(tableArt(44), 62, 176, [44, 12]),
      thing(lanternArt("#D63A4F", "蟹"), 24, 62, [12, 4]), thing(lanternArt("#D63A4F", "蟹"), 276, 62, [12, 4]), thing(vaseArt(), 120, 70, [14, 8]),
    ],
    spots: [
      spot(60, 126, "Talk", "てんいん", welcome),
      spot(150, 160, "Sit", "テーブル", sit),
      spot(104, 118, "Pay", "レジ", pay),
      spot(256, 118, "Read", "いけす", tank),
    ],
    leave() {
      if (order) { game.say("てんいん", "おかいけいを おねがいします。", "Okaikei o onegai shimasu.", "Please pay before you go.", host.img); return false; }
      return true;
    },
  };
  return room;
};

/* ── ぐるたこ: you cook your own takoyaki ── */
const TAKO = 500;
const takoyaki: RoomMaker = (game) => {
  const chef = actor("chef", 58, 92);
  /** none: nothing ordered. mix: paid for the bowl. a, b: the two sides cooking. plate: ready. done: eaten. */
  let stage: "none" | "mix" | "a" | "b" | "plate" | "done" = "none", heat = 0, sauce = "", burnt = false;
  const say = (line: Said) => tell(game, "てんちょう", line, chef);
  function order() {
    if (stage === "done") return settle(game, "てんちょう", chef, TAKO, () => { stage = "none"; sauce = ""; });
    if (stage !== "none") return say(L("てっぱんで やいて ください。", "Teppan de yaite kudasai.", "Please cook at the hot plate."));
    ask(game, "てんちょう", L("いらっしゃい！ じぶんで やきますか。", "Irasshai! Jibun de yakimasu ka.", "Welcome! Will you cook it yourself?"), [
      reply(L("はい、ひとつ ください", "hai, hitotsu kudasai", "yes, one set please"), () => {
        if (!canPay(game, TAKO, "てんちょう", chef)) return;
        stage = "mix"; game.chime("good");
        say(L("はい、どうぞ。おかいけいは あとで いいですよ。", "Hai, douzo. Okaikei wa ato de ii desu yo.", "Here you are. Pay me afterwards. Go to the hot plate."));
      }, { end: yen(TAKO) }),
    ]);
  }
  function plate() {
    if (stage === "none") return say(L("さきに ちゅうもんを おねがいします。", "Saki ni chuumon o onegai shimasu.", "Please order first."));
    if (stage === "mix") return inOrder(game, "たこやき", [
      ["あぶらを ぬる", "abura o nuru", "brush on oil"],
      ["きじを ながす", "kiji o nagasu", "pour the batter"],
      ["たこを いれる", "tako o ireru", "drop in the octopus"],
      ["てんかすと べにしょうがを いれる", "tenkasu to benishouga o ireru", "add crumbs and pickled ginger"],
    ], () => { stage = "a"; heat = 0; burnt = false; game.chime("good"); tell(game, "タマ", L("じゅうじゅう…。きつねいろに なったら、まわします。", "Juujuu… Kitsuneiro ni nattara, mawashimasu.", "Sizzle… When they turn golden, I turn them. Watch the colour.")); });
    if (stage === "a" || stage === "b") {
      if (heat < 4) return say(L("まだですよ。もうすこし。", "Mada desu yo. Mou sukoshi.", "Not yet. A little longer."));
      if (heat > 10) burnt = true;
      game.chime(heat > 10 ? "bad" : "pickup");
      if (stage === "a") { stage = "b"; heat = 0; return tell(game, "タマ", burnt ? L("あっ、すこし こげました。", "A, sukoshi kogemashita.", "Oh, a bit burnt. Turned over anyway.") : L("くるっ！ じょうずに まわりました。", "Kuru! Jouzu ni mawarimashita.", "Flip! They turned nicely.")); }
      stage = "plate";
      return say(burnt ? L("ちょっと こげましたが、だいじょうぶ！", "Chotto kogemashita ga, daijoubu!", "A little burnt, but fine! Now choose a sauce.") : L("かんぺきです！ あじは どれに しますか。", "Kanpeki desu! Aji wa dore ni shimasu ka.", "Perfect! Which flavour? Use the hot plate again."));
    }
    if (stage === "plate" && !sauce) return ask(game, "あじ", L("あじは どれに しますか。", "Aji wa dore ni shimasu ka.", "Which flavour?"), [L("ソースと マヨネーズ", "soosu to mayoneezu", "sauce and mayonnaise"), L("しょうゆ", "shouyu", "soy sauce"), L("しお", "shio", "salt")].map((s) =>
      reply(s, () => { sauce = s.ja; game.chime("good"); tell(game, "タマ", L("かつおぶしも かけます。おどって います！", "Katsuobushi mo kakemasu. Odotte imasu!", "Bonito flakes on top too. They are dancing!")); })));
    if (stage === "plate") return ask(game, "たこやき", L("いただきます。", "Itadakimasu.", "(Said before eating.)"), [
      reply(L("ふうふう して たべる", "fuufuu shite taberu", "blow on it, then eat"), () => { stage = "done"; game.chime("good"); tell(game, "タマ", L("はふはふ…おいしい！", "Hafuhafu… oishii!", "Hot, hot… delicious! Now pay the cook.")); }),
      reply(L("すぐ ぜんぶ たべる", "sugu zenbu taberu", "eat it all at once"), () => tell(game, "タマ", L("あつい！ なかは とても あついです。", "Atsui! Naka wa totemo atsui desu.", "Hot! The inside is very hot."))),
    ]);
    say(L("おかいけいを おねがいします。", "Okaikei o onegai shimasu.", "Please pay at the counter."));
  }
  const iron = make(92, 52, (g, r) => {
    box(r, 0, 0, 92, 40, "#4B4470"); box(r, 4, 3, 84, 34, "#5B5076");
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) oval(g, 15 + i * 21, 12 + j * 16, 8, 6.5, INK);
    box(r, 6, 40, 8, 12, DARK_WOOD); box(r, 78, 40, 8, 12, DARK_WOOD); r(30, 42, 32, 3, RED);
  });
  const balls = (g: CanvasRenderingContext2D, t: number) => {
    if (stage === "none" || stage === "mix" || stage === "done") return;
    const colour = stage === "plate" ? (burnt ? "#8A5A34" : "#E0A040") : heat > 10 ? "#6B4030" : heat > 4 ? "#E0A040" : "#FFF0C0";
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) {
      const x = 119 + i * 21, y = 98 + j * 16;
      oval(g, x, y, 7, stage === "a" ? 4.5 : 6, colour);
      if (stage === "a") { g.fillStyle = "#D63A4F"; g.fillRect(x - 2, y - 1, 3, 2); }
      if (sauce) { g.fillStyle = sauce === "しお" ? WHITE : "#6B3020"; g.fillRect(x - 5, y - 4, 10, 2); g.fillStyle = PINK; g.fillRect(x - 3 + Math.round(Math.sin(t * 6 + i + j)), y - 6, 3, 2); }
    }
    if (stage === "a" || stage === "b") { g.fillStyle = "rgba(255,255,255,.6)"; for (let i = 0; i < 6; i++) { const up = (t * 14 + i * 9) % 20; g.fillRect(116 + i * 13, Math.round(100 - up), 3, 4); } }
  };
  const room: Room = {
    ja: "ぐるたこ", name: "Takoyaki shop", w: 280, h: 204, floor: ["#D9B07A", "#CFA570"], wall: "#FFD98A",
    people: [chef],
    things: [
      flat(label("たこやき 8こ 500えん", 8), 150, 30), flat(windowArt(44, 32), 236, 44),
      thing(counterArt(52, "#D9553A"), 58, 106, [52, 12]), on(paperArt(12, 9), 46, 92, 106),
      thing(iron, 150, 132, [92, 30]),
      flat(stool(), 150, 168), flat(stool("#FFB938"), 56, 174), thing(tableArt(40), 56, 156, [40, 12]),
      thing(make(30, 44, (_, r) => { box(r, 0, 0, 30, 44, WHITE); r(3, 4, 24, 32, "#CFE0FA"); for (let y = 8; y < 32; y += 11) for (let x = 5; x < 24; x += 6) box(r, x, y, 5, 8, x % 2 ? GOLD : LIGHT_BLUE); }), 256, 100, [30, 14]),
      thing(tableArt(40), 232, 156, [40, 12]), flat(stool("#7657B8"), 232, 174),
      thing(lanternArt("#D63A4F", "蛸"), 24, 62, [12, 4]), thing(lanternArt("#FFB938", "焼"), 196, 62, [12, 4]),
    ],
    spots: [
      spot(58, 118, "Talk", "てんちょう", order),
      spot(150, 146, "Use", "てっぱん", plate),
    ],
    update(dt) { if (stage === "a" || stage === "b") heat += dt; },
    draw: balls,
    leave() {
      if (stage !== "none") { game.say("てんちょう", stage === "done" ? "おかいけいを おねがいします。" : "たこやきが まだですよ。", stage === "done" ? "Okaikei o onegai shimasu." : "Takoyaki ga mada desu yo.", stage === "done" ? "Please pay before you go." : "Your takoyaki is not finished yet.", chef.img); return false; }
      return true;
    },
  };
  return room;
};

/* ── ピカリでんき: electric goods, a crane game and capsule toys ── */
const pix = (w: number, h: number, draw: Parameters<typeof make>[2]) => make(w, h, draw);
const GOODS_: (Said & { yen: number; icon: HTMLCanvasElement })[] = [
  { ...L("でんち", "denchi", "batteries"), yen: 300, icon: pix(12, 14, (_, r) => { box(r, 0, 2, 6, 12, GOLD); box(r, 6, 2, 6, 12, GOLD); r(2, 0, 2, 2, INK); r(8, 0, 2, 2, INK); r(1, 8, 10, 3, RED); }) },
  { ...L("かいちゅうでんとう", "kaichuu dentou", "a torch"), yen: 600, icon: pix(16, 10, (_, r) => { box(r, 0, 2, 11, 6, BLUE); box(r, 10, 0, 6, 10, STONE); r(13, 2, 2, 6, "#FFE0A0"); r(3, 1, 3, 2, RED); }) },
  { ...L("イヤホン", "iyahon", "earphones"), yen: 900, icon: pix(14, 14, (g, r) => { r(3, 6, 1, 7, INK); r(10, 6, 1, 7, INK); r(3, 12, 8, 1, INK); oval(g, 3.5, 4, 3.5, 3.5, WISTERIA); oval(g, 10.5, 4, 3.5, 3.5, WISTERIA); }) },
  { ...L("ドライヤー", "doraiyaa", "a hair dryer"), yen: 1800, icon: pix(16, 14, (g, r) => { oval(g, 7, 5, 6, 5, INK); oval(g, 7, 5, 5, 4, PINK); box(r, 11, 3, 5, 5, STONE); box(r, 4, 8, 5, 6, DEEP_PINK); }) },
];
const PRIZES: (Said & { icon: HTMLCanvasElement })[] = [
  { ...L("ねこの ぬいぐるみ", "neko no nuigurumi", "a toy cat"), icon: pix(14, 14, (g, r) => { r(2, 1, 3, 4, INK); r(9, 1, 3, 4, INK); oval(g, 7, 8, 7, 6, INK); oval(g, 7, 8, 6, 5, CREAM); r(4, 7, 1, 2, INK); r(9, 7, 1, 2, INK); r(6, 10, 2, 1, DEEP_PINK); }) },
  { ...L("くまの ぬいぐるみ", "kuma no nuigurumi", "a toy bear"), icon: pix(14, 14, (g) => { oval(g, 3, 3, 3, 3, INK); oval(g, 11, 3, 3, 3, INK); oval(g, 7, 8, 7, 6, INK); oval(g, 7, 8, 6, 5, "#C08A5A"); oval(g, 7, 10, 2.5, 2, CREAM); g.fillStyle = INK; g.fillRect(4, 7, 1, 2); g.fillRect(9, 7, 1, 2); }) },
  { ...L("ほしの クッション", "hoshi no kusshon", "a star cushion"), icon: pix(14, 14, (_, r) => { r(5, 0, 4, 14, INK); r(0, 5, 14, 4, INK); r(2, 2, 10, 10, INK); r(6, 1, 2, 12, GOLD); r(1, 6, 12, 2, GOLD); r(3, 3, 8, 8, GOLD); }) },
];
const CAPSULES: Said[] = [L("かにの キーホルダー", "kani no kii horudaa", "a crab key ring"), L("たこの キーホルダー", "tako no kii horudaa", "an octopus key ring"), L("ちょうちんの キーホルダー", "chouchin no kii horudaa", "a lantern key ring")];

const denki: RoomMaker = (game) => {
  const clerk = actor("clerk", 56, 110);
  const cart: (typeof GOODS_)[number][] = [];
  const say = (line: Said) => tell(game, "てんいん", line, clerk);
  const total = () => cart.reduce((n, g) => n + g.yen, 0);
  function shelves(note = "") {
    const rows: Row[] = GOODS_.map((w) => ({ label: w.ja, sub: `${w.romaji}, ${w.en}`, icon: w.icon, end: yen(w.yen), pick: () => {
      if (cart.length >= 8) return game.toast("もう いっぱいです。 (It is full.)");
      cart.push(w); game.chime("pickup"); game.speak(w.ja); shelves(`✓ ${w.ja}を かごに いれました。\n`);
    } }));
    if (cart.length) rows.push(reply(L("ぜんぶ もどす", "zenbu modosu", "put everything back"), () => { cart.length = 0; shelves(); }));
    game.menu("でんきせいひん", rows, `${note}かご: ${cart.length}こ、${yen(total())}`);
  }
  function register() {
    if (!cart.length) return say(L("いらっしゃいませ。どうぞ ごらん ください。", "Irasshaimase. Douzo goran kudasai.", "Welcome. Please have a look. The goods are on the shelves."));
    if (!canPay(game, total(), "てんいん", clerk)) { cart.length = 0; return; }
    const pay = () => settle(game, "てんいん", clerk, total(), () => { cart.forEach((w) => give(game, { ja: w.ja, romaji: w.romaji, en: w.en, icon: w.icon })); cart.length = 0; });
    const card = () => ask(game, "てんいん", L("ポイントカードは おもちですか。", "Pointo kaado wa omochi desu ka.", "Do you have a points card?"), [reply(L("いえ、ないです", "ie, nai desu", "no, I don't"), pay), reply(L("はい、あります", "hai, arimasu", "yes, I do"), pay)]);
    if (cart.some((w) => w.ja === "かいちゅうでんとう") && !cart.some((w) => w.ja === "でんち")) return ask(game, "てんいん", L("でんちは べつうりです。ごいっしょに いかがですか。", "Denchi wa betsuuri desu. Goissho ni ikaga desu ka.", "Batteries are sold separately. Would you like some with it?"), [
      reply(L("でんちも ください", "denchi mo kudasai", "batteries too, please"), () => { cart.push(GOODS_[0]); if (canPay(game, total(), "てんいん", clerk)) card(); else cart.length = 0; }, { end: "¥300" }),
      reply(L("いえ、だいじょうぶです", "ie, daijoubu desu", "no, I'm fine, thanks"), card),
    ]);
    card();
  }

  // The crane: five places, three toys in them.
  const slots: ((typeof PRIZES)[number] | null)[] = [PRIZES[0], null, PRIZES[1], null, PRIZES[2]];
  let at = 0, playing = false, drop = 0, held: (typeof PRIZES)[number] | null = null;
  const sx = (i: number) => 196 + i * 16;
  function steer() {
    ask(game, "クレーンゲーム", L("どこで とりますか。", "Doko de torimasu ka.", `Where will you grab? The claw is at place ${at + 1} of 5.`), [
      reply(L("ひだりへ", "hidari e", "to the left"), () => { at = Math.max(0, at - 1); game.chime("pickup"); steer(); }, { disabled: at === 0 }),
      reply(L("みぎへ", "migi e", "to the right"), () => { at = Math.min(4, at + 1); game.chime("pickup"); steer(); }, { disabled: at === 4 }),
      reply(L("ここ！", "koko!", "here!"), () => { game.closeMenu(); drop = 0.01; game.chime("bell"); }),
    ]);
  }
  function crane() {
    if (drop) return;
    if (playing) return steer();
    ask(game, "クレーンゲーム", L("いっかい ひゃくえんです。", "Ikkai hyaku en desu.", "It is ¥100 a go."), [
      reply(L("やります", "yarimasu", "I'll play"), () => { if (!game.pay(100)) return say(L("おかねが たりないようです。", "Okane ga tarinai you desu.", "You seem short of money.")); game.chime("coin"); playing = true; at = 0; steer(); }, { end: "¥100" }),
    ]);
  }
  function landed() {
    const won = held;
    drop = 0; playing = false; held = null;
    if (won) { give(game, { ja: won.ja, romaji: won.romaji, en: won.en, icon: won.icon }); game.chime("good"); say(L(`おめでとうございます！ ${won.ja}です。`, `Omedetou gozaimasu! ${won.romaji} desu.`, `Congratulations! You got ${won.en}.`)); if (!slots.some(Boolean)) slots.splice(0, 5, null, PRIZES[1], null, PRIZES[0], PRIZES[2]); }
    else { game.chime("bad"); say(L("ざんねん！ もういちど どうですか。", "Zannen! Mou ichido dou desu ka.", "What a pity! How about another go?")); }
  }
  function capsule() {
    ask(game, "ガチャガチャ", L("いっかい さんびゃくえんです。なにが でるかな。", "Ikkai sanbyaku en desu. Nani ga deru kana.", "¥300 a turn. What will come out?"), [
      reply(L("まわします", "mawashimasu", "turn the handle"), () => {
        if (!game.pay(300)) return say(L("おかねが たりないようです。", "Okane ga tarinai you desu.", "You seem short of money."));
        const c = CAPSULES[Math.floor(Math.random() * CAPSULES.length)];
        give(game, { ja: c.ja, romaji: c.romaji, en: c.en }); game.chime("good");
        tell(game, "タマ", L(`がちゃん！ ${c.ja}が でました。`, `Gachan! ${c.romaji} ga demashita.`, `Clunk! Out came ${c.en}.`));
      }, { end: "¥300" }),
    ]);
  }
  const shelf = make(70, 52, (g, r) => { box(r, 0, 0, 70, 52, DARK_WOOD); for (const y of [4, 20, 36]) { r(3, y, 64, 13, CREAM); r(3, y + 13, 64, 2, WOOD); } GOODS_.forEach((w, i) => { g.drawImage(w.icon, 6 + i * 16, 4); g.drawImage(GOODS_[(i + 1) % 4].icon, 6 + i * 16, 20); g.drawImage(GOODS_[(i + 2) % 4].icon, 6 + i * 16, 36); }); });
  const tv = make(34, 30, (g, r) => { box(r, 0, 0, 34, 24, INK); r(3, 3, 28, 18, LIGHT_BLUE); oval(g, 17, 14, 7, 6, WHITE); r(12, 6, 3, 5, CORAL); r(20, 6, 3, 5, COCOA); r(14, 13, 1, 2, INK); r(19, 13, 1, 2, INK); box(r, 10, 23, 14, 7, STONE); });
  const cabinet = make(92, 84, (_, r) => { box(r, 0, 0, 92, 16, "#D63A4F"); box(r, 2, 15, 88, 48, "#DCEBFF"); box(r, 0, 62, 92, 22, "#D63A4F"); r(8, 68, 18, 10, INK); box(r, 62, 66, 22, 8, GOLD); r(6, 18, 3, 40, WHITE); });
  const gacha = make(26, 36, (g, r) => { box(r, 0, 0, 26, 36, GOLD); r(3, 3, 20, 16, "#DCEBFF"); for (const [x, y, c] of [[8, 14, CORAL], [17, 14, WISTERIA], [12, 8, PINK], [20, 8, BLUE]] as const) oval(g, x, y, 4, 4, c); oval(g, 13, 25, 4, 4, INK); oval(g, 13, 25, 3, 3, STONE); box(r, 8, 30, 10, 5, COCOA); });
  const claw = (g: CanvasRenderingContext2D) => {
    const x = sx(at), down = drop ? Math.sin(Math.min(1, drop / 2) * Math.PI) * 26 : 0, y = 72 + down;
    slots.forEach((s, i) => s && !(held && i === at && drop >= 1) && g.drawImage(s.icon, sx(i) - 7, 95));
    g.fillStyle = INK; g.fillRect(x - 1, 63, 2, y - 63); g.fillRect(x - 6, y, 12, 3); g.fillRect(x - 6, y + 3, 2, 5); g.fillRect(x + 4, y + 3, 2, 5);
    if (held && drop >= 1) g.drawImage(held.icon, x - 7, y + 4);
  };
  const room: Room = {
    ja: "ピカリでんき", name: "Electric shop", w: 310, h: 220, floor: ["#E4E0F4", "#D8D2EC"], wall: "#DCCEFC",
    people: [clerk],
    things: [
      flat(label("でんきせいひん", 8), 96, 20), flat(label("ゲーム", 8, "#FFB938"), 228, 20),
      thing(shelf, 100, 74, [70, 14]), thing(tv, 34, 66, [34, 10]), thing(tv, 160, 66, [34, 10]),
      thing(counterArt(54, "#4F7BD9"), 56, 124, [54, 12]), on(paperArt(12, 9), 70, 110, 124),
      thing(cabinet, 228, 122, [92, 22]),
      thing(gacha, 284, 180, [26, 14]), thing(gacha, 254, 180, [26, 14]),
      // The way up to the collectors' floor.
      thing(make(34, 30, (_, r) => { box(r, 0, 0, 34, 30, "#3A2C3C"); for (let i = 0; i < 5; i++) box(r, 3 + i * 3, 24 - i * 5, 28 - i * 6, 6, i % 2 ? WOOD : "#D9A875"); }), 30, 176, [34, 12]),
      flat(label("コレクターがい ▲", 6), 34, 140),
      flat(make(100, 40, (_, r) => { r(0, 0, 100, 40, "#C9B6EF"); r(3, 3, 94, 1, WHITE); r(3, 36, 94, 1, WHITE); }), 228, 168),
    ],
    spots: [
      spot(100, 88, "Buy", "たな", () => shelves()),
      spot(56, 136, "Pay", "レジ", register),
      spot(228, 138, "Use", "クレーンゲーム", crane),
      spot(270, 194, "Use", "ガチャガチャ", capsule),
      spot(34, 192, "Go up", "かいだん", () => (cart.length ? game.say("てんいん", "おかいけいが まだです。", "Okaikei ga mada desu.", "You have not paid yet.", clerk.img) : game.enter("east2-broadway"))),
    ],
    update(dt) {
      if (!drop) return;
      const before = drop;
      drop += dt;
      // At the bottom the claw may or may not hold on.
      if (before < 1 && drop >= 1) { held = slots[at] && Math.random() < 0.75 ? slots[at] : null; if (held) game.chime("pickup"); }
      if (drop >= 2) { if (held) slots[at] = null; landed(); }
    },
    draw: claw,
    leave() {
      if (cart.length) { game.say("てんいん", "おきゃくさま、おかいけいが まだです。", "Okyakusama, okaikei ga mada desu.", "You have not paid yet. Pay at the register, or put the things back.", clerk.img); return false; }
      return true;
    },
  };
  return room;
};

/* ── Alley counters ── */
const COUNT_HON = ["いっぽん", "にほん", "さんぼん", "よんほん", "ごほん", "ろっぽん"];
const SKEWERS: (Said & { yen: number; colour: string })[] = [
  { ...L("もも", "momo", "thigh"), yen: 150, colour: "#C97F1E" },
  { ...L("かわ", "kawa", "skin"), yen: 130, colour: "#FFD98A" },
  { ...L("つくね", "tsukune", "meatball"), yen: 180, colour: "#9B5A3C" },
];
const yakitori: RoomMaker = (game) => {
  const master = actor("cook", 120, 92);
  const plate: { s: (typeof SKEWERS)[number]; tare: boolean }[] = [];
  let bill = 0, grilling = 0, ready = 0;
  const say = (line: Said) => tell(game, "たいしょう", line, master);
  function menu() {
    if (grilling) return say(L("いま やいて います。", "Ima yaite imasu.", "They are on the grill now."));
    if (ready) return ask(game, "やきとり", L("おまちどおさま！", "Omachidoosama!", "Sorry to keep you waiting!"), [
      reply(L("いただきます", "itadakimasu", "(said before eating)"), () => { ready = 0; game.chime("good"); tell(game, "タマ", L("あつくて、おいしいです！", "Atsukute, oishii desu!", "Hot and delicious! I can order more, or ask for the bill.")); }),
    ]);
    const rows: Row[] = SKEWERS.map((s) => reply(L(`${s.ja}を ください`, `${s.romaji} o kudasai`, `${s.en}, please`), () => flavour(s), { end: yen(s.yen), disabled: plate.length >= 6 }));
    if (plate.length) rows.push(reply(L("いじょうです", "ijou desu", "that's all"), () => { grilling = 5; game.chime("good"); say(L(`はい、${COUNT_HON[plate.length - 1]}ですね。`, `Hai, ${["ippon", "nihon", "sanbon", "yonhon", "gohon", "roppon"][plate.length - 1]} desu ne.`, `Right, ${plate.length} ${plate.length === 1 ? "skewer" : "skewers"}. (Long things are counted with ほん.)`)); }));
    ask(game, "たいしょう", L("なにに しましょうか。", "Nani ni shimashou ka.", "What can I get you?"), rows, plate.length ? `${plate.length} ordered: ${plate.map((p) => p.s.ja).join("、")}` : "");
  }
  function flavour(s: (typeof SKEWERS)[number]) {
    if (!canPay(game, bill + s.yen, "たいしょう", master)) return;
    const add = (tare: boolean) => { plate.push({ s, tare }); bill += s.yen; game.chime("pickup"); menu(); };
    ask(game, "たいしょう", L("たれと しお、どちらに しますか。", "Tare to shio, dochira ni shimasu ka.", "Sweet sauce or salt?"), [reply(L("たれ", "tare", "sweet soy sauce"), () => add(true)), reply(L("しお", "shio", "salt"), () => add(false))]);
  }
  function pay() {
    if (!bill) return say(L("どうぞ、おかけ ください。", "Douzo, okake kudasai.", "Take a seat first and order."));
    if (grilling || ready) return say(L("おかいけいは たべてからで いいですよ。", "Okaikei wa tabete kara de ii desu yo.", "After you have eaten is fine."));
    settle(game, "たいしょう", master, bill, () => { bill = 0; plate.length = 0; });
  }
  const grill = make(70, 24, (_, r) => { box(r, 0, 6, 70, 18, "#75645C"); r(4, 10, 62, 8, INK); for (let x = 6; x < 64; x += 5) r(x, 13, 3, 3, x % 2 ? CORAL : RED); });
  const skewers = (g: CanvasRenderingContext2D, t: number) => {
    plate.forEach((p, i) => {
      if (!grilling && !ready) return;
      const x = grilling ? 172 + i * 10 : 100 + i * 12, y = grilling ? 92 : 122;
      g.fillStyle = WOOD; g.fillRect(x, y, 1, 16);
      for (let k = 0; k < 3; k++) { g.fillStyle = INK; g.fillRect(x - 3, y + k * 4, 7, 5); g.fillStyle = p.tare ? p.s.colour : "#FFF0C0"; g.fillRect(x - 2, y + 1 + k * 4, 5, 3); }
    });
    if (grilling) { g.fillStyle = "rgba(255,255,255,.55)"; for (let i = 0; i < 6; i++) { const up = (t * 12 + i * 8) % 22; g.fillRect(170 + i * 10 + Math.round(Math.sin(t + i) * 3), Math.round(90 - up), 4, 4); } }
  };
  const bar = counterArt(170, "#9B5A3C", "#E8B878");
  const room: Room = {
    ja: "やきとり", name: "Yakitori counter", w: 260, h: 196, floor: ["#A87C5C", "#9C7152"], wall: "#F3DCC0",
    people: [master, actor("tanaka", 62, 156)],
    things: [
      flat(label("もも 150", 7), 56, 22), flat(label("かわ 130", 7), 120, 22), flat(label("つくね 180", 7), 190, 22),
      thing(grill, 196, 100, [70, 16]),
      thing(bar, 116, 132, [170, 14]),
      flat(stool(), 66, 160), flat(stool(), 120, 160), flat(stool(), 172, 160),
      thing(lanternArt("#D63A4F", "鳥"), 24, 70, [12, 4]), thing(lanternArt("#D63A4F", "鳥"), 238, 130, [12, 4]),
    ],
    spots: [
      spot(120, 148, "Sit", "カウンター", menu),
      spot(218, 148, "Pay", "おかいけい", pay),
    ],
    update(dt) { if (grilling) { grilling = Math.max(0, grilling - dt); if (!grilling) { ready = 1; game.chime("bell"); game.toast("やけました！ (They are ready.)"); } } },
    draw: skewers,
    leave() {
      if (bill) { game.say("たいしょう", "おきゃくさん、おかいけいが まだですよ！", "Okyakusan, okaikei ga mada desu yo!", "Excuse me, the bill!", master.img); return false; }
      return true;
    },
  };
  return room;
};

const POT: (Said & { yen: number })[] = [
  { ...L("だいこん", "daikon", "white radish"), yen: 120 },
  { ...L("たまご", "tamago", "egg"), yen: 130 },
  { ...L("こんにゃく", "konnyaku", "konjac"), yen: 100 },
  { ...L("ちくわ", "chikuwa", "fish cake tube"), yen: 110 },
  { ...L("はんぺん", "hanpen", "soft white fish cake"), yen: 120 },
];
const oden: RoomMaker = (game) => {
  const keeper = actor("fujita", 130, 86);
  const bowl: (typeof POT)[number][] = [];
  let karashi = false, eaten = false;
  const say = (line: Said) => tell(game, "おかみさん", line, keeper);
  const total = () => bowl.reduce((n, p) => n + p.yen, 0);
  function pot() {
    if (eaten) return say(L("おかいけいは こちらで どうぞ。", "Okaikei wa kochira de douzo.", "You can pay me here."));
    const rows: Row[] = POT.map((p) => reply(L(p.ja, p.romaji, p.en), () => {
      if (bowl.length >= 5 || !canPay(game, total() + p.yen, "おかみさん", keeper)) return;
      bowl.push(p); game.chime("pickup"); game.speak(p.ja); pot();
    }, { end: yen(p.yen), disabled: bowl.length >= 5 }));
    if (bowl.length) rows.push(reply(L("これで おねがいします", "kore de onegai shimasu", "that will do"), mustard));
    ask(game, "おでん", L("どれに しますか。", "Dore ni shimasu ka.", "Which would you like?"), rows, bowl.length ? `おわん: ${bowl.map((p) => p.ja).join("、")}\n${yen(total())}` : "");
  }
  function mustard() {
    const eat = () => ask(game, "おでん", L("はい、おまちどおさま。", "Hai, omachidoosama.", "Here you go. Sorry for the wait."), [
      reply(L("いただきます", "itadakimasu", "(said before eating)"), () => { eaten = true; game.chime("good"); tell(game, "タマ", karashi ? L("からい！ でも おいしいです。", "Karai! Demo oishii desu.", "Spicy! But delicious.") : L("あたたかくて、おいしいです。", "Atatakakute, oishii desu.", "Warm and delicious.")); }),
    ]);
    ask(game, "おかみさん", L("からしは おつけしますか。", "Karashi wa otsuke shimasu ka.", "Would you like mustard?"), [
      reply(L("はい、すこしだけ", "hai, sukoshi dake", "yes, just a little"), () => { karashi = true; eat(); }),
      reply(L("いえ、だいじょうぶです", "ie, daijoubu desu", "no, I'm fine, thanks"), () => { karashi = false; eat(); }),
    ]);
  }
  function pay() {
    if (!eaten) return say(L("おなべから えらんで ください。", "Onabe kara erande kudasai.", "Please choose from the pot."));
    settle(game, "おかみさん", keeper, total(), () => { bowl.length = 0; eaten = false; });
  }
  const nabe = make(76, 34, (g, r) => {
    box(r, 0, 4, 76, 30, "#75645C"); r(4, 8, 68, 18, "#E0B060");
    for (const x of [26, 50]) r(x, 8, 2, 18, "#75645C"); r(4, 17, 68, 2, "#75645C");
    for (const [x, y] of [[10, 12], [18, 22]]) { oval(g, x, y, 5, 4, INK); oval(g, x, y, 4, 3, CREAM); }
    for (const [x, y] of [[34, 12], [42, 22]]) oval(g, x, y, 4, 3.5, "#F5D9A0");
    r(55, 10, 12, 6, "#857A80"); r(55, 20, 14, 5, "#C97F1E");
  });
  const room: Room = {
    ja: "おでん", name: "Oden stall", w: 244, h: 190, floor: ["#A87C5C", "#9C7152"], wall: "#E8C9A0",
    people: [keeper],
    things: [
      flat(label("おでん", 10), 130, 24), flat(windowArt(40, 30), 44, 44),
      thing(counterArt(150, "#7A4B3A", "#E8B878"), 122, 124, [150, 14]), on(nabe, 96, 118, 124), on(paperArt(12, 9), 176, 112, 124),
      flat(stool("#4F7BD9"), 96, 154), flat(stool("#4F7BD9"), 176, 154),
      thing(lanternArt("#D63A4F", "酒"), 24, 120, [12, 4]), thing(lanternArt("#D63A4F", "酒"), 220, 120, [12, 4]), thing(vaseArt(), 210, 72, [14, 8]),
    ],
    spots: [
      spot(96, 142, "Take", "おなべ", pot),
      spot(176, 142, "Pay", "おかみさん", pay),
    ],
    draw(g, t) {
      g.fillStyle = "rgba(255,255,255,.55)";
      for (let i = 0; i < 5; i++) { const up = (t * 8 + i * 9) % 24; g.fillRect(66 + i * 15 + Math.round(Math.sin(t + i) * 3), Math.round(90 - up), 3, 4); }
    },
    leave() {
      if (eaten) { game.say("おかみさん", "おかいけいを おねがいします。", "Okaikei o onegai shimasu.", "Please pay before you go.", keeper.img); return false; }
      return true;
    },
  };
  return room;
};

export const cityRooms: Record<string, RoomMaker> = { "east2-crab": crab, "east2-takoyaki": takoyaki, "east2-denki": denki, "east2-yakitori": yakitori, "east2-oden": oden, "east2-broadway": broadway };
