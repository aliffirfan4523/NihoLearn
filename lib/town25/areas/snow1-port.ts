/** The rooms of Lamp Canal Town: the glass shop, the music box shop, the seafood market and the seafood bowl shop. */
import { BLUE, COCOA, CORAL, CREAM, DARK_CORAL, DARK_WISTERIA, DARK_WOOD, DEEP_PINK, GOLD, INK, LIGHT_BLUE, LILAC, PINK, RED, STONE, WHITE, WISTERIA, WOOD, actor, label, make, type Actor, type Room, type RoomMaker } from "../rooms/api";
import { box, clockArt, counterArt, flat, floorMat, inOrder, on, oval, spot, tableArt, thing, windowArt } from "../rooms/places-kit";
import { eat } from "../rooms/shops-kit";
import { L, ask, berries, bowl, close, flag, know, remember, reply, rug, shelf, tell, till, ware, yen, type Line, type Ware } from "./snow1-kit";
import { FOLK_LOOKS, crates, barrels } from "./snow1-art";

const icon = (w: number, h: number, draw: Parameters<typeof make>[2]) => make(w, h, draw);
const glassCup = (c: string) => icon(12, 16, (_, r) => { box(r, 0, 0, 12, 14, c); r(2, 2, 2, 9, WHITE); r(2, 14, 8, 2, INK); });
const bell = (c: string) => icon(14, 22, (g, r) => { r(6, 0, 1, 4, INK); oval(g, 7, 9, 7, 6, INK); oval(g, 7, 9, 6, 5, c); r(3, 6, 2, 2, WHITE); r(6, 13, 1, 4, INK); box(r, 4, 16, 6, 6, CREAM); });
const ball = (c: string) => icon(14, 14, (g, r) => { oval(g, 7, 7, 7, 7, INK); oval(g, 7, 7, 6, 6, c); r(4, 3, 3, 2, WHITE); });
const gift = () => icon(16, 14, (_, r) => { box(r, 0, 3, 16, 11, LILAC); r(7, 3, 2, 11, RED); r(4, 0, 8, 3, RED); });

/* ── ガラス こうぼう: buy and have it wrapped, or blow your own and collect it next visit ── */
const COLOURS = [["あお", "ao", "blue", LIGHT_BLUE], ["あか", "aka", "red", CORAL], ["むらさき", "murasaki", "purple", WISTERIA]] as const;
const glass: RoomMaker = (game) => {
  const maker: Actor = { img: FOLK_LOOKS.glass(), x: 204, y: 98 };
  const say = (l: Line) => tell(game, "てんいんさん", l, maker);
  const WARES = [
    ware("snow1_glass_cup", "ガラスの コップ", "garasu no koppu", "a glass cup", 800, glassCup(LIGHT_BLUE)),
    ware("snow1_furin", "ふうりん", "fuurin", "a wind chime", 700, bell(PINK)),
    ware("snow1_tama", "ガラスだま", "garasudama", "a glass marble", 200, ball(WISTERIA)),
  ];
  know(game, WARES);
  COLOURS.forEach(([ja, ro, en, c]) => game.item(`snow1_mycup_${ro}`, { ja: `わたしの コップ (${ja})`, romaji: "watashi no koppu", en: `the ${en} cup I made`, icon: glassCup(c) }));
  // Glass must cool: a cup made on one visit is ready on the next.
  let ready = flag(game, "cooling", "");
  function buy(w: Ware) {
    ask(game, w.ja, L(`${w.ja}は ${w.price}えんです。`, `${w.romaji} wa ${w.price} en desu.`, `${w.en} is ${yen(w.price)}.`), [
      reply(L("これを ください。", "kore o kudasai", "This one, please."), () => till(game, "てんいんさん", maker, w.price, () => {
        game.give(w.id); game.chime("good");
        ask(game, "てんいんさん", L("プレゼントようですか。", "Purezento you desu ka.", "Is it for a present?"), [
          reply(L("はい、つつんで ください。", "hai, tsutsunde kudasai", "Yes, please wrap it."), () => say(L("かしこまりました。われないように おつつみしますね。", "Kashikomarimashita. Warenai you ni otsutsumi shimasu ne.", "Certainly. I'll wrap it so it won't break."))),
          reply(L("いいえ、じぶんようです。", "iie, jibun you desu", "No, it's for me."), () => say(L("ありがとうございました。", "Arigatou gozaimashita.", "Thank you very much."))),
        ]);
      }), { end: yen(w.price) }),
      close(game),
    ]);
  }
  function bench() {
    if (flag(game, "cooling", "")) return say(L("コップは まだ ひやして います。あとで また おこし ください。", "Koppu wa mada hiyashite imasu. Ato de mata okoshi kudasai.", "Your cup is still cooling. Please come back later. (Go out and come back.)"));
    ask(game, "たいけん", L("ガラスの コップづくり たいけんは いかがですか。せんにひゃくえんです。", "Garasu no koppu-zukuri taiken wa ikaga desu ka. Sen nihyaku en desu.", "Would you like to try blowing a glass cup? It is ¥1,200."),
      COLOURS.map(([ja, ro, en]) => reply(L(`${ja}に します。`, `${ro} ni shimasu`, `I'll have ${en}.`), () => till(game, "てんいんさん", maker, 1200, () => inOrder(game, "ふきガラス", [
        ["ガラスを とかす", "garasu o tokasu", "melt the glass"],
        ["ぼうに まきとる", "bou ni makitoru", "gather it on the pipe"],
        ["いきを ふく", "iki o fuku", "blow into it"],
        ["かたちを つくる", "katachi o tsukuru", "shape it"],
        ["ゆっくり ひやす", "yukkuri hiyasu", "cool it slowly"],
      ], () => { remember(game, "cooling", ro); game.chime("good"); say(L("じょうずですね！ ひえるまで まって ください。", "Jouzu desu ne! Hieru made matte kudasai.", "Well done! Please wait until it cools. Come back later to collect it.")); }))))
        .concat(close(game)));
  }
  function desk() {
    if (!ready) return say(L("いらっしゃいませ。ゆっくり みて ください。", "Irasshaimase. Yukkuri mite kudasai.", "Welcome. Take your time looking."));
    game.give(`snow1_mycup_${ready}`); ready = ""; remember(game, "cooling", ""); game.chime("good");
    say(L("おまたせしました。おきゃくさまの コップです。", "Omatase shimashita. Okyakusama no koppu desu.", "Sorry to keep you waiting. Here is the cup you made."));
  }
  const furnace = make(50, 52, (g, r) => { box(r, 0, 4, 50, 48, "#A8483C"); for (let y = 10; y < 50; y += 7) r(1, y, 48, 1, "#7E3230"); oval(g, 25, 28, 12, 12, INK); oval(g, 25, 28, 11, 11, "#FF7F5C"); oval(g, 25, 30, 6, 6, "#FFD98A"); box(r, 18, 0, 14, 8, STONE); });
  const room: Room = {
    ja: "ガラス こうぼう ゆきのね", name: "Glass shop", w: 290, h: 204, floor: ["#C9906A", "#BF855F"], wall: "#E4ECFA",
    people: [maker, actor("yui", 96, 172)],
    things: [
      flat(rug(90, 40, "#4F7BD9"), 145, 176), thing(berries(), 272, 196, [14, 8]), thing(berries(), 20, 92, [14, 8]), thing(crates(), 262, 190, [38, 12]),
      flat(label("ガラス こうぼう ゆきのね", 8), 110, 18), flat(shelf(130), 72, 44), ...[18, 38, 58, 78, 98, 118].map((x, i) => flat([glassCup(LIGHT_BLUE), bell(PINK), ball(WISTERIA), glassCup(CORAL), bell(LIGHT_BLUE), ball(GOLD)][i], x, 40)),
      thing(furnace, 256, 88, [50, 18]),
      thing(counterArt(56, DARK_WOOD), 204, 114, [56, 16]),
      ...WARES.flatMap((w, i) => { const x = 40 + i * 52; return [thing(tableArt(40, 20, CREAM), x, 120, [40, 12]), on(w.icon, x, 107, 120), flat(label(yen(w.price), 6), x, 134)]; }),
      thing(tableArt(40), 252, 160, [40, 12]), on(glassCup(LIGHT_BLUE), 252, 149, 160), flat(floorMat(60, 34, "#B9D4F4"), 58, 188),
    ],
    spots: [
      ...WARES.map((w, i) => spot(40 + i * 52, 150, "Buy", w.ja, () => buy(w), { mark: 88 })),
      spot(204, 128, "Talk", "レジ", desk, { mark: 72 }),
      spot(256, 104, "Use", "ふきガラス", bench),
    ],
  };
  return room;
};

/* ── オルゴールの みせ: choose a box and a tune, put it together, listen ── */
const BOXES = [["きの はこ", "ki no hako", "a wooden box", WOOD], ["あおい はこ", "aoi hako", "a blue box", BLUE], ["ピンクの はこ", "pinku no hako", "a pink box", DEEP_PINK]] as const;
const TUNES = [["ゆきの よる", "yuki no yoru", "Snowy Night"], ["みなとの あさ", "minato no asa", "Harbour Morning"], ["ねこの さんぽ", "neko no sanpo", "The Cat's Walk"]] as const;
const musicBox = (c: string) => icon(20, 18, (g, r) => { box(r, 0, 7, 20, 11, c); box(r, 2, 0, 16, 8, c); r(4, 2, 12, 4, LILAC); oval(g, 10, 12, 3, 3, GOLD); });
const orgel: RoomMaker = (game) => {
  const owner = actor("host-clock", 214, 96);
  const say = (l: Line) => tell(game, "てんしゅ", l, owner);
  BOXES.forEach(([ja, ro, en, c], i) => TUNES.forEach(([tj, tr, te], k) => game.item(`snow1_orgel${i}${k}`, { ja: `オルゴール (${tj})`, romaji: `orugooru (${tr})`, en: `a music box, "${te}", in ${en.slice(2)}`, icon: musicBox(c) })));
  const chimes = () => [0, 350, 700, 1200].forEach((ms) => setTimeout(() => game.chime("bell"), ms));
  function listen(k: number) {
    const [ja, ro, en] = TUNES[k];
    chimes();
    tell(game, "タマ", L(`♪ 「${ja}」です。きれいな おと。`, `"${ro}" desu. Kirei na oto.`, `This one is "${en}". What a pretty sound.`));
  }
  function order() {
    ask(game, "はこ", L("どの はこに なさいますか。", "Dono hako ni nasaimasu ka.", "Which box would you like?"), BOXES.map(([ja, ro, en, c], i) => reply(L(`${ja}に します。`, `${ro} ni shimasu`, `I'll take ${en}.`), () => {
      ask(game, "きょく", L("きょくは どれに なさいますか。", "Kyoku wa dore ni nasaimasu ka.", "Which tune would you like?"), TUNES.map(([tj, tr, te], k) => reply(L(tj, tr, te), () => till(game, "てんしゅ", owner, 1500, () => inOrder(game, "オルゴールを くむ", [
        ["きかいを はこに いれる", "kikai o hako ni ireru", "put the works in the box"],
        ["ねじで とめる", "neji de tomeru", "fix it with screws"],
        ["ふたを しめる", "futa o shimeru", "close the lid"],
        ["ねじを まく", "neji o maku", "wind it up"],
      ], () => { game.give(`snow1_orgel${i}${k}`); chimes(); say(L("できました！ せかいに ひとつの オルゴールです。", "Dekimashita! Sekai ni hitotsu no orugooru desu.", "All done! A music box like no other.")); })))));
    }, { icon: musicBox(c), end: "¥1,500" })).concat(close(game)));
  }
  const room: Room = {
    ja: "オルゴールの みせ ほしね", name: "Music box shop", w: 280, h: 200, floor: ["#8A5A4A", "#805242"], wall: "#D9B48F",
    people: [owner, actor("painter", 214, 164), actor("student", 96, 188)],
    things: [
      thing(berries(), 262, 188, [14, 8]), thing(berries(), 16, 92, [14, 8]),
      flat(label("オルゴール ほしね", 8), 110, 18), flat(windowArt(40, 32), 252, 46), flat(clockArt(), 190, 28), flat(shelf(130), 80, 46),
      ...[24, 52, 80, 108, 136].map((x, i) => flat(musicBox(BOXES[i % 3][3]), x, 42)),
      thing(counterArt(72, DARK_WOOD), 214, 112, [72, 16]), on(musicBox(WOOD), 240, 101, 112),
      ...TUNES.flatMap((_, k) => { const x = 46 + k * 56; return [thing(tableArt(36, 22), x, 126, [36, 12]), on(musicBox(BOXES[k][3]), x, 112, 126)]; }),
      thing(tableArt(60), 56, 176, [60, 12]), on(musicBox(BLUE), 44, 164, 176), on(musicBox(DEEP_PINK), 68, 164, 176), flat(floorMat(80, 50, "#A86A8A"), 214, 170),
    ],
    spots: [
      ...TUNES.map(([ja], k) => spot(46 + k * 56, 140, "Listen", ja, () => listen(k), { mark: 86 })),
      spot(214, 126, "Talk", "てんしゅ", order, { mark: 70 }),
    ],
  };
  return room;
};

/* ── かいさん いちば: ask the price, haggle once, then eat, carry or send it ── */
const crab = () => icon(24, 16, (g, r) => { for (const x of [1, 19]) { r(x, 1, 4, 4, DARK_CORAL); r(x, 9, 4, 2, DARK_CORAL); r(x + 1, 13, 4, 2, DARK_CORAL); } oval(g, 12, 9, 8, 6, INK); oval(g, 12, 9, 7, 5, CORAL); r(9, 6, 2, 2, INK); r(14, 6, 2, 2, INK); });
const scallop = () => icon(16, 14, (g, r) => { oval(g, 8, 8, 8, 6, INK); oval(g, 8, 8, 7, 5, "#F3C9A0"); for (const x of [4, 7, 10]) r(x, 4, 1, 8, DARK_CORAL); r(5, 12, 6, 2, INK); });
const fish = () => icon(24, 12, (g, r) => { oval(g, 10, 6, 10, 5, INK); oval(g, 10, 6, 9, 4, "#9DB9F2"); r(4, 7, 12, 2, PINK); r(18, 1, 5, 10, INK); r(19, 3, 3, 6, "#9DB9F2"); r(4, 4, 2, 2, INK); });
const kelp = () => icon(18, 14, (_, r) => { box(r, 2, 0, 14, 14, "#4B3A50"); r(5, 2, 2, 10, "#75645C"); r(10, 2, 2, 10, "#75645C"); r(2, 6, 14, 3, CREAM); });
const market: RoomMaker = (game) => {
  const seller = actor("fisher", 80, 96);
  const say = (l: Line) => tell(game, "さかなやさん", l, seller);
  const WARES = [
    ware("snow1_kani", "かに", "kani", "a crab", 2000, crab()), ware("snow1_hotate", "ほたて", "hotate", "a scallop", 400, scallop()),
    ware("snow1_shake", "しゃけ", "shake", "a salmon", 900, fish()), ware("snow1_konbu", "こんぶ", "konbu", "kelp", 500, kelp()),
  ];
  know(game, WARES);
  function stall(w: Ware, price = w.price) {
    ask(game, w.ja, L(`いらっしゃい！ ${w.ja}は ${price}えんだよ。`, `Irasshai! ${w.romaji} wa ${price} en da yo.`, `Welcome! ${w.en} is ${yen(price)}.`), [
      reply(L("これを ください。", "kore o kudasai", "I'll take it."), () => till(game, "さかなやさん", seller, price, () => after(w)), { end: yen(price) }),
      ...(price === w.price ? [reply(L("もう すこし やすく なりませんか。", "mou sukoshi yasuku narimasen ka", "Could it be a little cheaper?"), () => stall(w, w.price - 100))] : []),
      close(game),
    ]);
  }
  function after(w: Ware) {
    ask(game, "さかなやさん", L("まいど！ どう しましょう？", "Maido! Dou shimashou?", "Thanks! What shall we do with it?"), [
      reply(L("もちかえりで。", "mochikaeri de", "To take home, please."), () => { game.give(w.id); say(L("こおりを いれて おくね。", "Koori o irete oku ne.", "I'll pop some ice in with it.")); }),
      reply(L("おくって ください。", "okutte kudasai", "Please send it."), () => till(game, "さかなやさん", seller, 800, () => say(L("あした とどくよ。たのしみに してね。", "Ashita todoku yo. Tanoshimi ni shite ne.", "It will arrive tomorrow. Look forward to it."))), { end: "¥800" }),
      ...(w.id === "snow1_hotate" || w.id === "snow1_kani" ? [reply(L("ここで やいて ください。", "koko de yaite kudasai", "Please grill it here."), () => eat(game, w, L("じゅうじゅう… もぐもぐ", "juujuu... mogumogu", "sizzle... munch"), () => say(L("どうだい、おいしいだろう！", "Dou dai, oishii darou!", "Well? Tasty, isn't it!"))))] : []),
    ]);
  }
  const ice = (w: Ware) => icon(48, 24, (g, r) => { box(r, 0, 4, 48, 20, WHITE); r(2, 6, 44, 8, "#D3E2F7"); r(1, 18, 46, 5, BLUE); for (const x of [1, 24]) g.drawImage(w.icon, x, 1); });
  const room: Room = {
    ja: "かいさん いちば", name: "Seafood market", w: 310, h: 206, floor: ["#C9D2E0", "#BCC6D6"], wall: "#4F7BD9",
    people: [seller, actor("chef", 230, 96), actor("granny", 100, 160), actor("tourist", 214, 170)],
    things: [
      flat(label("かいさん いちば", 10, CREAM), 155, 24), flat(label("あさ とれた さかな", 7, "#FFE0A8"), 56, 44), flat(label("たくはいびん あります", 7), 248, 44),
      thing(ice(WARES[0]), 56, 118, [48, 16]), thing(ice(WARES[1]), 122, 118, [48, 16]), thing(ice(WARES[2]), 188, 118, [48, 16]), thing(ice(WARES[3]), 254, 118, [48, 16]),
      ...WARES.map((w, i) => flat(label(yen(w.price), 7), 56 + i * 66, 132)),
      thing(crates(), 26, 84, [38, 14]), thing(crates(), 286, 84, [38, 14]), thing(barrels(), 34, 186, [44, 14]),
      thing(tableArt(50), 260, 180, [50, 12]), on(icon(30, 12, (_, r) => { box(r, 0, 2, 30, 10, "#3A2E50"); for (let x = 3; x < 28; x += 4) r(x, 4, 1, 6, CORAL); }), 260, 168, 180),
    ],
    spots: WARES.map((w, i) => spot(56 + i * 66, 148, "Buy", w.ja, () => stall(w), { mark: 84 })),
  };
  return room;
};

/* ── かいせんどん なみまる: sit, build your bowl, eat, pay at the door ── */
const TOPS = [["まぐろ", "maguro", "tuna", "#D63A4F"], ["しゃけ", "shake", "salmon", CORAL], ["ほたて", "hotate", "scallop", CREAM], ["えび", "ebi", "prawn", PINK], ["いくら", "ikura", "salmon roe", "#F08030"], ["たまご", "tamago", "egg", GOLD]] as const;
const don: RoomMaker = (game) => {
  const cook = actor("host-sushi", 210, 94);
  const say = (l: Line) => tell(game, "てんいんさん", l, cook);
  let order: Ware | null = null, eaten = false, bill = 0;
  const plate = make(22, 34, () => {});
  const show = (w: Ware | null) => { const g = plate.getContext("2d")!; g.clearRect(0, 0, 22, 34); if (w) g.drawImage(w.icon, 0, 0); };
  function seat() {
    if (order && !eaten) return eat(game, order, L("ぱくぱく…", "pakupaku", "munch, munch"), () => { eaten = true; show(null); });
    if (order) return say(L("おかいけいは レジで おねがいします。", "Okaikei wa reji de onegai shimasu.", "Please pay at the register."));
    ask(game, "ごはんの りょう", L("ごはんは なみと おおもり、どちらに なさいますか。", "Gohan wa nami to oomori, dochira ni nasaimasu ka.", "Would you like regular or large rice?"), [
      reply(L("なみで おねがいします。", "nami de onegai shimasu", "Regular, please."), () => pick(1200, []), { end: "¥1,200" }),
      reply(L("おおもりで おねがいします。", "oomori de onegai shimasu", "Large, please."), () => pick(1400, []), { end: "¥1,400" }),
      close(game),
    ]);
  }
  function pick(price: number, got: number[]) {
    if (got.length === 3) return wasabi(price, got);
    ask(game, `ネタ ${got.length + 1}/3`, L("ネタを みっつ えらんで ください。", "Neta o mittsu erande kudasai.", "Please choose three toppings."),
      TOPS.map(([ja, ro, en], i) => reply(L(ja, ro, en), () => pick(price, [...got, i]), { disabled: got.includes(i) })));
  }
  function wasabi(price: number, got: number[]) {
    ask(game, "てんいんさん", L("わさびは だいじょうぶですか。", "Wasabi wa daijoubu desu ka.", "Is wasabi all right?"),
      [L("はい、だいじょうぶです。", "hai, daijoubu desu", "Yes, it's fine."), L("わさび ぬきで おねがいします。", "wasabi nuki de onegai shimasu", "No wasabi, please.")].map((l) => reply(l, () => {
        bill = price; eaten = false;
        order = ware("snow1_don", "かいせんどん", "kaisendon", "a seafood rice bowl", price, bowl(got.map((i) => TOPS[i][3]), WHITE));
        show(order); game.chime("good");
        say(L("おまたせしました。かいせんどんです。", "Omatase shimashita. Kaisendon desu.", "Sorry to keep you waiting. Your seafood bowl."));
      })));
  }
  function register() {
    if (!order) return say(L("いらっしゃいませ。おすきな せきへ どうぞ。", "Irasshaimase. Osuki na seki e douzo.", "Welcome. Sit anywhere you like."));
    if (!eaten) return say(L("どうぞ、ごゆっくり。", "Douzo, goyukkuri.", "Please, take your time."));
    if (game.save.yen < bill) {
      // Never kept in: the shop lets a short purse go.
      order = null;
      return say(L("おかねが たりませんか。じゃあ、こんどで いいですよ。", "Okane ga tarimasen ka. Jaa, kondo de ii desu yo.", "Short of money? Then you can pay next time."));
    }
    till(game, "てんいんさん", cook, bill, () => { order = null; say(L("ありがとうございました。また どうぞ。", "Arigatou gozaimashita. Mata douzo.", "Thank you very much. Please come again.")); });
  }
  const room: Room = {
    ja: "かいせんどん なみまる", name: "Seafood bowl shop", w: 270, h: 196, floor: ["#D8B08A", "#CFA680"], wall: "#FFF3DC",
    people: [cook, actor("runner", 214, 156)],
    things: [
      flat(rug(70, 46, "#4F7BD9"), 135, 176), thing(berries(), 16, 92, [14, 8]), thing(berries(), 254, 190, [14, 8]), thing(barrels(), 140, 92, [44, 14]), on(bowl([RED, CORAL], WHITE), 234, 162, 172), flat(label("きょうの おすすめ いくら", 6, "#FFE0A8"), 150, 44),
      flat(label("かいせんどん なみまる", 8, "#4F7BD9", WHITE), 90, 20), flat(label("なみ ¥1,200  おおもり ¥1,400", 6), 90, 40), flat(windowArt(52, 32), 220, 44),
      thing(counterArt(90, DARK_WOOD, CREAM), 210, 112, [90, 16]), on(bowl([CORAL, PINK, GOLD], WHITE), 232, 101, 112), on(fish(), 184, 100, 112),
      thing(tableArt(48), 58, 108, [48, 12]), { img: plate, x: 58, base: 108.5 }, thing(tableArt(48), 58, 166, [48, 12]), thing(tableArt(48), 214, 172, [48, 12]),
      ...[[58, 126], [58, 182]].map(([x, y]) => flat(icon(18, 8, (_, r) => box(r, 0, 0, 18, 8, DARK_WISTERIA)), x, y)),
    ],
    spots: [
      spot(58, 122, "Sit", "せき", seat, { mark: 80 }),
      spot(210, 126, "Talk", "レジ", register, { mark: 70 }),
    ],
    leave() {
      if (order) { say(L("おきゃくさま、おかいけいが まだです。", "Okyakusama, okaikei ga mada desu.", "Excuse me, you have not paid yet.")); return false; }
      return true;
    },
  };
  return room;
};

export const portRooms: Record<string, RoomMaker> = { snow1_glass: glass, snow1_orgel: orgel, snow1_market: market, snow1_don: don };
