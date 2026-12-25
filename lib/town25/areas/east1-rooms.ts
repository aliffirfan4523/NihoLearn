/** The rooms behind the doors of the cat street (こねこ どおり) and the old merchant town (すずね まち). */
import { BLUE, COCOA, CORAL, CREAM, DARK_CORAL, DARK_GOLD, DARK_WISTERIA, DARK_WOOD, DEEP_PINK, GOLD, INK, LIGHT_BLUE, LILAC, PINK, RED, STONE, WHITE, WOOD, actor, label, make, type Game, type Room, type RoomMaker, type Row } from "../rooms/api";
import { ask, box, clockArt, counterArt, flat, floorMat, inOrder, on, oval, pages, paperArt, reply, spot, tableArt, tell, thing, vaseArt, windowArt, type Line } from "../rooms/places-kit";
import { L, eat, payTray, type Line as Said, type Ware } from "../rooms/shops-kit";
import { catArt, CATS } from "./east1-art";

const flags = (game: Game) => game.save.flags;
const close = (game: Game): Row => reply(["またにします。", "mata ni shimasu", "Maybe later."], () => game.closeMenu());
/** Pay at the till with coins and notes, then carry on. */
const till = (game: Game, who: string, price: number, done: () => void) =>
  payTray(game, who, price, (down) => {
    if (!game.pay(price)) return game.closeMenu();
    game.chime("coin");
    game.closeMenu();
    if (down > price) game.toast(`おつり ¥${(down - price).toLocaleString("en")} (your change)`);
    done();
  });

/** A picture that changes while the room is open, lying on furniture whose foot is `under`. It has empty space below. */
const live = (img: HTMLCanvasElement, x: number, under: number) => ({ img, x, base: under + 0.5 });

/* ── Small pictures ── */
const shelfArt = (w: number, h = 40) => make(w, h, (_, r) => {
  box(r, 0, 0, w, h, DARK_WOOD);
  for (const y of [12, 25, h - 4]) { r(1, y, w - 2, 3, WOOD); r(1, y + 3, w - 2, 1, INK); }
});
const jar = (c: string) => make(10, 12, (_, r) => { box(r, 2, 0, 6, 3, DARK_WOOD); box(r, 0, 2, 10, 10, c); r(2, 5, 6, 3, CREAM); r(2, 3, 2, 1, WHITE); });
const cup = (drink: string, hot = true) => make(14, 14, (_, r) => {
  if (hot) { r(4, 0, 1, 3, STONE); r(7, 1, 1, 3, STONE); }
  box(r, 1, 4, 10, 9, WHITE); r(2, 5, 8, 2, drink); box(r, 10, 6, 4, 5, WHITE); r(0, 13, 13, 1, INK);
});
const barrel = () => make(22, 26, (g, r) => { box(r, 1, 3, 20, 23, WOOD); oval(g, 11, 4, 10, 4, INK); oval(g, 11, 4, 9, 3, DARK_WOOD); r(2, 9, 18, 3, DARK_WOOD); r(2, 19, 18, 3, DARK_WOOD); box(r, 7, 12, 8, 7, CREAM); r(9, 14, 4, 3, RED); });
const bale = () => make(26, 20, (g, r) => { oval(g, 13, 10, 13, 10, INK); oval(g, 13, 10, 12, 9, "#E8C468"); for (const x of [6, 13, 20]) r(x, 2, 2, 16, DARK_GOLD); r(10, 7, 7, 7, CREAM); r(12, 9, 3, 3, RED); });
const crate = (mark: string) => make(24, 22, (_, r) => { box(r, 0, 2, 24, 20, WOOD); box(r, 0, 0, 24, 5, DARK_WOOD); r(2, 11, 20, 1, DARK_WOOD); box(r, 7, 7, 10, 10, CREAM); r(10, 10, 4, 4, mark); });
const potBox = () => make(24, 22, (g, r) => { box(r, 0, 8, 24, 14, DARK_WOOD); oval(g, 8, 8, 6, 7, INK); oval(g, 8, 8, 5, 6, LIGHT_BLUE); oval(g, 17, 9, 5, 6, INK); oval(g, 17, 9, 4, 5, WHITE); r(6, 5, 2, 2, WHITE); r(2, 14, 20, 2, WOOD); });

/* ── ねこカフェ まるまる ── */
const cafe: RoomMaker = (game) => {
  const staff = actor("florist", 56, 98);
  let shoes = false, washed = false, bill = 0, paid = true, snack = 0;
  const say = (l: Line) => tell(game, "てんいんさん", l, staff.img);
  const names = [["もち", "Mochi", "しろい", "shiroi", "white"], ["くろすけ", "Kurosuke", "くろい", "kuroi", "black"], ["みかん", "Mikan", "ちゃいろい", "chairoi", "brown"]] as const;
  const petted = () => (flags(game).east1_pets as number | undefined) ?? 0;

  function reception() {
    if (bill && !paid) return ask(game, "おかいけい", [`おかえりですか。おかいけいは ${bill === 600 ? "ろっぴゃく" : "せん"}えんに なります。`, `Okaeri desu ka. Okaikei wa ${bill === 600 ? "roppyaku" : "sen"} en ni narimasu.`, `Heading home? That comes to ¥${bill}.`], [
      reply(["はい、おねがいします。", "hai, onegai shimasu", "Yes, please."], () => till(game, "てんいんさん", bill, () => { paid = true; say(["ありがとうございました。また あそびに きて ください。", "Arigatou gozaimashita. Mata asobi ni kite kudasai.", "Thank you. Come and play again."]); }), `¥${bill}`),
      reply(["もう すこし います。", "mou sukoshi imasu", "I'll stay a bit longer."], () => game.closeMenu()),
    ]);
    if (paid && bill) return say(["ありがとうございました。おきを つけて。", "Arigatou gozaimashita. Oki o tsukete.", "Thank you. Take care."]);
    if (!shoes) return say(["いらっしゃいませ。こちらで くつを おぬぎ ください。", "Irasshaimase. Kochira de kutsu o onugi kudasai.", "Welcome. First, please take off your shoes."]);
    if (!washed) return say(["ねこに さわる まえに、てあらいを おねがいします。", "Neko ni sawaru mae ni, tearai o onegai shimasu.", "Please wash your hands before touching the cats."]);
    ask(game, "コース", ["おじかんは どうなさいますか。", "Ojikan wa dou nasaimasu ka.", "How long would you like to stay?"], [
      ["さんじゅっぷん", "sanjuppun", "30 minutes", 600] as const, ["ろくじゅっぷん", "rokujuppun", "60 minutes", 1000] as const,
    ].map(([ja, ro, en, yen]) => reply([`${ja}、おねがいします。`, `${ro}, onegai shimasu`, `${en}, please (a drink is included)`], () => {
      if (game.save.yen < yen) return say(["おかねが たりないようです。", "Okane ga tarinai you desu.", "You seem short of money. The storehouse in Suzune town pays for work."]);
      drinks(yen);
    }, `¥${yen}`)).concat(close(game)));
  }
  function drinks(yen: number) {
    ask(game, "のみもの", ["おのみものは どうなさいますか。", "Onomimono wa dou nasaimasu ka.", "What would you like to drink?"], ([
      ["おちゃ", "ocha", "tea"], ["ジュース", "juusu", "juice"], ["ぎゅうにゅう", "gyuunyuu", "milk"],
    ] as Line[]).map(([ja, ro, en]) => reply([`${ja}を ください。`, `${ro} o kudasai`, `${en}, please`], () => {
      bill = yen; paid = false; game.chime("good");
      say([`おまたせしました。${ja}です。ねこは あちらです。ごゆっくり どうぞ。`, `Omatase shimashita. ${ro} desu. Neko wa achira desu. Goyukkuri douzo.`, `Here is your ${en}. The cats are over there. Take your time.`]);
    })));
  }
  function play(i: number) {
    const [ja, romaji, colour, cro, cen] = names[i];
    if (!bill) return say(["さきに うけつけを おねがいします。", "Saki ni uketsuke o onegai shimasu.", "Please check in at the desk first."]);
    if (paid) return say(["ねこは もう ねて います。", "Neko wa mou nete imasu.", "The cats are asleep now."]);
    const back = () => play(i);
    const react = (l: Line) => ask(game, ja, l, [reply(["もっと あそぶ", "motto asobu", "play more"], back), reply(["またね", "mata ne", "see you"], () => game.closeMenu())]);
    ask(game, `${ja} (${romaji})`, [`${colour} ねこの ${ja}です。`, `${cro} neko no ${romaji} desu.`, `${romaji}, the ${cen} cat.`], [
      reply(["なでる", "naderu", "stroke gently"], () => { flags(game).east1_pets = petted() + 1; game.keep(); game.chime("pickup"); react(["ゴロゴロ…。きもちが いいです。", "Gorogoro... Kimochi ga ii desu.", `Purr... that feels nice. (Strokes so far: ${petted()})`]); }),
      reply(["おやつを あげる", "oyatsu o ageru", "give a treat"], () => {
        if (snack > 0) { snack--; game.chime("good"); return react(["ペロペロ。おいしいにゃ。", "Peropero. Oishii nya.", `Lick, lick. Tasty! (Treats left: ${snack})`]); }
        ask(game, "おやつ", ["おやつは にひゃくえんです。", "Oyatsu wa nihyaku en desu.", "Treats are ¥200 for three."], [
          reply(["ください。", "kudasai", "Please."], () => { if (game.save.yen < 200 + bill || !game.pay(200)) return say(["おかねが たりないようです。", "Okane ga tarinai you desu.", "You seem short of money."]); snack = 3; game.chime("coin"); back(); }, "¥200"), close(game)]);
      }),
      reply(["しゃしんを とる", "shashin o toru", "take a photo"], () => react(["フラッシュさつえいは ごえんりょ ください。… パシャ！", "Furasshu satsuei wa goenryo kudasai. ... Pasha!", "No flash photos, please. ... Click!"])),
      reply(["だっこする", "dakko suru", "pick up"], () => { game.chime("bad"); react(["だっこは ごえんりょ ください。ねこが びっくりします。", "Dakko wa goenryo kudasai. Neko ga bikkuri shimasu.", "Please don't pick them up. It startles the cats."]); }),
    ]);
  }
  const tower = make(34, 62, (_, r) => { r(14, 8, 6, 50, "#E8C9A0"); for (let y = 12; y < 56; y += 4) r(14, y, 6, 1, DARK_GOLD); box(r, 0, 6, 26, 7, LILAC); box(r, 8, 30, 26, 7, PINK); box(r, 4, 55, 28, 7, WOOD); });
  const sink = make(30, 28, (_, r) => { box(r, 0, 10, 30, 18, WHITE); box(r, 4, 13, 22, 7, LIGHT_BLUE); box(r, 13, 2, 4, 12, STONE); box(r, 13, 2, 9, 4, STONE); r(20, 7, 1, 4, BLUE); });
  const rack = make(34, 30, (_, r) => { box(r, 0, 0, 34, 30, WOOD); for (const y of [2, 11, 20]) for (const x of [2, 13, 24]) { box(r, x, y, 9, 8, DARK_WOOD); r(x + 3, y + 3, 3, 1, GOLD); } });
  const room: Room = {
    ja: "ねこカフェ まるまる", name: "Cat cafe", w: 290, h: 206, floor: ["#F3DCC0", "#EBD0B0"], wall: "#FFE6EC",
    people: [staff],
    things: [
      flat(label("ねこカフェ まるまる", 8, CREAM), 145, 22), flat(label("だっこは しないでね", 7, "#FFE0D2"), 222, 42), flat(windowArt(44, 32), 100, 44), flat(windowArt(44, 32), 180, 44), flat(paperArt(20, 26), 36, 42),
      flat(floorMat(130, 100, "#E4D0F8"), 205, 172),
      thing(counterArt(62, WOOD), 56, 114, [62, 16]), on(cup("#C9A227"), 40, 102, 114),
      thing(rack, 28, 176, [34, 14]), thing(sink, 26, 82, [30, 14]),
      thing(tower, 262, 108, [30, 10]),
      thing(catArt(CATS.white), 170, 96, [14, 6]), thing(catArt(CATS.black), 232, 134, [14, 6]), thing(catArt(CATS.brown), 162, 160, [14, 6]),
      flat(catArt(CATS.grey, true), 258, 70), thing(vaseArt(), 122, 72, [14, 6]),
    ],
    spots: [
      spot(70, 182, "Use", "くつばこ", () => { shoes = !shoes || (bill > 0 && !paid); game.chime("pickup"); tell(game, "タマ", shoes ? ["くつを ぬいで、くつばこに いれます。", "Kutsu o nuide, kutsubako ni iremasu.", "I take my shoes off and put them in the shoe locker."] : ["くつを はきます。", "Kutsu o hakimasu.", "I put my shoes on."]); }),
      spot(56, 86, "Use", "てあらい", () => { washed = true; game.chime("pickup"); tell(game, "タマ", ["てを あらいます。きれいに なりました。", "Te o araimasu. Kirei ni narimashita.", "I wash my hands. All clean now."]); }),
      spot(56, 126, "Talk", "うけつけ", reception),
      spot(170, 108, "Use", "もち", () => play(0)),
      spot(222, 148, "Use", "くろすけ", () => play(1)),
      spot(178, 172, "Use", "みかん", () => play(2)),
      spot(122, 82, "Read", "おねがい", () => pages(game, "おねがい", [
        ["ねている ねこは おこさないで ください。", "Nete iru neko wa okosanaide kudasai.", "Please don't wake sleeping cats."],
        ["たべものの もちこみは ごえんりょ ください。", "Tabemono no mochikomi wa goenryo kudasai.", "Please don't bring in food."],
        ["ねこを おいかけないで ください。", "Neko o oikakenaide kudasai.", "Please don't chase the cats."],
      ], () => game.closeMenu())),
    ],
    leave() {
      if (bill && !paid) { game.say("てんいんさん", "おかいけいを おねがいします。", "Okaikei o onegai shimasu.", "Please pay at the desk first.", staff.img); return false; }
      return true;
    },
  };
  return room;
};

/** What the secondhand shop pays back: about half, in round tens. */
const back = (price: number) => Math.floor(price / 20) * 10;

/* ── ふるどうぐや ひなた: one of each thing; buy it, or sell it back ── */
const OLD_THINGS: { id: string; ja: string; ro: string; en: string; price: number; icon: () => HTMLCanvasElement }[] = [
  { id: "sara", ja: "おさら", ro: "osara", en: "a plate", price: 300, icon: () => make(18, 14, (g) => { oval(g, 9, 7, 9, 7, INK); oval(g, 9, 7, 8, 6, WHITE); oval(g, 9, 7, 5, 3.5, LIGHT_BLUE); oval(g, 9, 7, 2, 1.5, BLUE); }) },
  { id: "yunomi", ja: "ゆのみ", ro: "yunomi", en: "a teacup", price: 200, icon: () => make(12, 13, (_, r) => { box(r, 0, 1, 12, 12, DARK_WISTERIA); r(1, 2, 10, 2, COCOA); r(3, 7, 6, 2, CREAM); }) },
  { id: "hon", ja: "ふるい ほん", ro: "furui hon", en: "an old book", price: 150, icon: () => make(16, 14, (_, r) => { box(r, 1, 0, 14, 14, DARK_CORAL); r(4, 1, 1, 12, INK); box(r, 7, 2, 6, 6, CREAM); r(2, 12, 12, 1, CREAM); }) },
  { id: "tokei", ja: "とけい", ro: "tokei", en: "a clock", price: 900, icon: clockArt },
  { id: "kaban", ja: "かばん", ro: "kaban", en: "a bag", price: 700, icon: () => make(18, 16, (_, r) => { box(r, 5, 0, 8, 7, "#E8C9A0"); box(r, 0, 4, 18, 12, WOOD); r(1, 8, 16, 1, DARK_WOOD); r(8, 7, 2, 3, GOLD); }) },
  { id: "ningyou", ja: "にんぎょう", ro: "ningyou", en: "a doll", price: 500, icon: () => make(12, 18, (_, r) => { box(r, 2, 0, 8, 8, "#FFE0D2"); r(3, 1, 6, 2, INK); r(4, 4, 1, 1, INK); r(7, 4, 1, 1, INK); box(r, 0, 7, 12, 11, RED); r(1, 11, 10, 2, GOLD); }) },
];
const reuse: RoomMaker = (game) => {
  const keeper = actor("matsuda", 226, 96);
  const say = (l: Line) => tell(game, "てんしゅ", l, keeper.img);
  const sold = () => (flags(game).east1_sold ??= {}) as Record<string, boolean>;
  const itemId = (id: string) => `east1_${id}`;
  for (const o of OLD_THINGS) game.item(itemId(o.id), { ja: o.ja, romaji: o.ro, en: o.en, icon: o.icon() });
  const spots = [[44, 108], [100, 108], [156, 108], [44, 166], [100, 166], [200, 166]];
  const room: Room = {
    ja: "ふるどうぐや ひなた", name: "Secondhand shop", w: 270, h: 200, floor: ["#C9A27E", "#C29A75"], wall: "#EBD9C0",
    people: [keeper], things: [], spots: [],
  };
  const fill = () => {
    room.things = [
      flat(label("ふるどうぐ ひなた", 8), 135, 22), flat(shelfArt(70), 54, 54), flat(shelfArt(70), 140, 54), flat(clockArt(), 220, 34), flat(paperArt(20, 24), 246, 46),
      ...[[34, 34], [54, 34], [74, 46], [122, 46], [150, 34]].map(([x, y], i) => flat(jar([LIGHT_BLUE, CORAL, LILAC, GOLD, PINK][i]), x, y)),
      thing(counterArt(56, DARK_WOOD), 226, 112, [56, 16]), on(vaseArt(DEEP_PINK), 244, 102, 112),
      ...OLD_THINGS.flatMap((o, i) => {
        const [x, y] = spots[i], stand = thing(tableArt(34), x, y - 12, [34, 12]);
        return sold()[o.id] ? [stand, on(paperArt(14, 10), x, y - 24, y - 12)] : [stand, on(o.icon(), x, y - 25, y - 12)];
      }),
    ];
  };
  const look = (i: number) => {
    const o = OLD_THINGS[i];
    if (sold()[o.id]) return say(["そちらは もう うれて しまいました。", "Sochira wa mou urete shimaimashita.", "Sorry, that one has already sold."]);
    ask(game, o.ja, [`これは ${o.ja}です。${o.price}えんです。`, `Kore wa ${o.ro} desu. ${o.price} en desu.`, `This is ${o.en}. ¥${o.price}. There is only one.`], [
      reply(["これを ください。", "kore o kudasai", "I'll take this one."], () => till(game, "てんしゅ", o.price, () => {
        sold()[o.id] = true; game.give(itemId(o.id)); game.keep(); fill(); game.chime("good");
        ask(game, "てんしゅ", ["しんぶんしで おつつみしますか。", "Shinbunshi de otsutsumi shimasu ka.", "Shall I wrap it in newspaper?"], [
          reply(["はい、おねがいします。", "hai, onegai shimasu", "Yes, please."], () => say(["はい、どうぞ。たいせつに してね。", "Hai, douzo. Taisetsu ni shite ne.", "Here you are. Take good care of it."])),
          reply(["このままで だいじょうぶです。", "kono mama de daijoubu desu", "It's fine as it is."], () => say(["ありがとう。たいせつに してね。", "Arigatou. Taisetsu ni shite ne.", "Thank you. Take good care of it."])),
        ]);
      }), `¥${o.price}`),
      reply(["よく みる", "yoku miru", "look closely"], () => say(["すこし ふるいですが、きれいですよ。", "Sukoshi furui desu ga, kirei desu yo.", "It is a little old, but clean."])),
      close(game),
    ]);
  };
  function counter() {
    const mine = OLD_THINGS.filter((o) => (game.save.bag[itemId(o.id)] ?? 0) > 0);
    ask(game, "かいとり", ["いらっしゃい。なにか うる ものは ありますか。", "Irasshai. Nanika uru mono wa arimasu ka.", "Welcome. Do you have something to sell? (I buy things back for about half.)"],
      [...mine.map((o) => reply([`${o.ja}を うります。`, `${o.ro} o urimasu`, `I'll sell ${o.en}`], () => {
        if (!game.take(itemId(o.id))) return;
        game.earn(back(o.price)); sold()[o.id] = false; game.keep(); fill(); game.chime("coin");
        say([`${back(o.price)}えんです。ありがとう。`, `${back(o.price)} en desu. Arigatou.`, `Here is ¥${back(o.price)}. Thank you.`]);
      }, `+¥${back(o.price)}`)), reply(["みて いるだけです。", "mite iru dake desu", "I'm just looking."], () => say(["どうぞ、ごゆっくり。", "Douzo, goyukkuri.", "Please, take your time."]))]);
  }
  fill();
  room.spots = [
    ...OLD_THINGS.map((o, i) => spot(spots[i][0], spots[i][1], "Buy", o.ja, () => look(i), { mark: spots[i][1] - 40 })),
    spot(226, 124, "Talk", "てんしゅ", counter),
  ];
  return room;
};

/* ── きっさ こはる: sit, order, eat, pay at the register ── */
const coffee: RoomMaker = (game) => {
  const master = actor("host-coffee", 218, 92);
  const say = (l: Line) => tell(game, "マスター", l, master.img);
  let order: (Ware & { sound: Said }) | null = null, eaten = false;
  const ware = (ja: string, romaji: string, en: string, price: number, icon: HTMLCanvasElement, sound: Said) => ({ id: ja, ja, romaji, en, price, icon, sound });
  const sip = L("ごくごく…", "gokugoku", "gulp, gulp"), crunch = L("サクサク…", "sakusaku", "crunch, crunch");
  const MENU = [
    ware("ホットコーヒー", "hotto koohii", "hot coffee", 400, cup("#4B2A20"), sip),
    ware("アイスコーヒー", "aisu koohii", "iced coffee", 420, cup("#4B2A20", false), sip),
    ware("クリームソーダ", "kuriimu sooda", "a cream soda", 500, make(12, 20, (g, r) => { box(r, 1, 7, 10, 13, LIGHT_BLUE); r(2, 8, 8, 3, BLUE); oval(g, 6, 6, 4.5, 4, INK); oval(g, 6, 6, 3.5, 3, CREAM); r(7, 0, 2, 3, RED); }), sip),
    ware("トースト", "toosuto", "toast", 350, make(20, 14, (g, r) => { oval(g, 10, 10, 10, 4, INK); oval(g, 10, 10, 9, 3, WHITE); box(r, 4, 1, 12, 10, WOOD); r(6, 3, 8, 6, "#FFE0A8"); r(9, 4, 3, 2, GOLD); }), crunch),
  ];
  const plate = make(20, 30, () => {});
  const show = (w: Ware | null) => { const g = plate.getContext("2d")!; g.clearRect(0, 0, 20, 30); if (w) g.drawImage(w.icon, (20 - w.icon.width) / 2, 20 - w.icon.height); };
  function sit() {
    if (order && eaten) return say(["おかいけいは レジで おねがいします。", "Okaikei wa reji de onegai shimasu.", "Please pay at the register."]);
    if (order) return eat(game, order, order.sound, () => { eaten = true; show(null); });
    ask(game, "メニュー", ["ごちゅうもんは おきまりですか。", "Gochuumon wa okimari desu ka.", "Have you decided what to order?"], MENU.map((w): Row => ({
      ...reply([`${w.ja}を ひとつ ください。`, `${w.romaji} o hitotsu kudasai`, `one ${w.en}, please`], () => {
        if (game.save.yen < w.price) return say(["おかねが たりないようですね。", "Okane ga tarinai you desu ne.", "You seem short of money."]);
        const bring = (more: string) => { order = w; eaten = false; show(w); game.chime("good"); say([`おまたせしました。${w.ja}です。${more}`, `Omatase shimashita. ${w.romaji} desu.`, "Sorry to keep you waiting. Sit again to enjoy it."]); };
        if (!w.ja.includes("コーヒー")) return bring("");
        ask(game, "マスター", ["おさとうと ミルクは おつかいに なりますか。", "Osatou to miruku wa otsukai ni narimasu ka.", "Would you like sugar and milk?"], ([
          ["はい、りょうほう おねがいします。", "hai, ryouhou onegai shimasu", "Yes, both please."], ["ミルクだけ おねがいします。", "miruku dake onegai shimasu", "Just milk, please."], ["いえ、だいじょうぶです。", "ie, daijoubu desu", "No, I'm fine, thanks."],
        ] as Line[]).map((l) => reply(l, () => bring(""))));
      }, `¥${w.price}`), icon: w.icon,
    })).concat(close(game)));
  }
  function register() {
    if (!order) return say(["いらっしゃいませ。おすきな せきへ どうぞ。", "Irasshaimase. Osuki na seki e douzo.", "Welcome. Sit wherever you like."]);
    if (!eaten) return say(["どうぞ、ごゆっくり。", "Douzo, goyukkuri.", "Please, take your time."]);
    till(game, "マスター", order.price, () => { order = null; say(["ありがとうございました。また どうぞ。", "Arigatou gozaimashita. Mata douzo.", "Thank you very much. Please come again."]); });
  }
  const booth = () => make(40, 24, (_, r) => { box(r, 0, 0, 40, 16, DARK_CORAL); r(3, 2, 34, 2, CORAL); box(r, 0, 14, 40, 8, CORAL); r(3, 21, 3, 3, INK); r(34, 21, 3, 3, INK); for (let x = 9; x < 34; x += 8) r(x, 6, 2, 2, GOLD); });
  const lampShade = make(18, 22, (g, r) => { r(8, 0, 2, 9, INK); oval(g, 9, 15, 9, 7, INK); oval(g, 9, 15, 8, 6, GOLD); r(3, 14, 12, 1, DARK_GOLD); r(6, 11, 2, 2, WHITE); });
  const beans = make(46, 34, (_, r) => { box(r, 0, 0, 46, 34, DARK_WOOD); for (const y of [3, 18]) for (let x = 3; x < 40; x += 11) { box(r, x, y, 9, 12, LIGHT_BLUE); r(x + 2, y + 4, 5, 6, COCOA); } });
  const room: Room = {
    ja: "きっさ こはる", name: "Old coffee shop", w: 270, h: 196, floor: ["#A9715A", "#9E6852"], wall: "#D9B48F",
    people: [master],
    things: [
      flat(label("きっさ こはる", 8), 100, 22), flat(beans, 218, 46), flat(windowArt(52, 34), 46, 46), flat(lampShade, 140, 30), flat(clockArt(), 165, 30),
      thing(counterArt(84, DARK_WOOD, WOOD), 218, 110, [84, 16]), on(cup("#4B2A20"), 196, 100, 110), on(jar(COCOA), 244, 99, 110),
      thing(booth(), 50, 92, [40, 12]), thing(tableArt(40), 50, 122, [40, 12]), live(plate, 50, 122),
      thing(booth(), 50, 152, [40, 10]), thing(booth(), 126, 92, [40, 12]), thing(tableArt(40), 126, 122, [40, 12]),
      thing(vaseArt(PINK, CORAL), 250, 170, [14, 8]), thing(tableArt(34), 206, 168, [34, 12]), on(cup("#C9A227"), 206, 158, 168),
    ],
    spots: [
      spot(50, 134, "Sit", "せき", sit, { mark: 96 }),
      spot(206, 122, "Talk", "レジ", register),
      spot(126, 134, "Read", "しんぶん", () => tell(game, "タマ", ["しんぶんが あります。まだ むずかしいです。", "Shinbun ga arimasu. Mada muzukashii desu.", "There is a newspaper. Still too hard for me."])),
    ],
    leave() {
      if (order) { game.say("マスター", "おきゃくさん、おかいけいが まだですよ。", "Okyakusan, okaikei ga mada desu yo.", "Excuse me, you haven't paid yet.", master.img); return false; }
      return true;
    },
  };
  return room;
};

/* ── たいやきの みせ: choose a filling and how many, bake it, take it ── */
const fishCake = () => make(22, 14, (g, r) => { oval(g, 9, 7, 9, 6, INK); oval(g, 9, 7, 8, 5, GOLD); r(16, 2, 5, 10, INK); r(16, 3, 4, 8, DARK_GOLD); r(4, 5, 2, 2, INK); r(9, 4, 1, 6, DARK_GOLD); r(12, 5, 1, 4, DARK_GOLD); });
const taiyaki: RoomMaker = (game) => {
  const cook = actor("carpenter", 130, 94);
  const say = (l: Line) => tell(game, "おじさん", l, cook.img);
  const FILL: Line[] = [["あんこ", "anko", "sweet bean paste"], ["クリーム", "kuriimu", "custard cream"], ["チョコ", "choko", "chocolate"]];
  const NUM: [string, string, number][] = [["ひとつ", "hitotsu", 1], ["ふたつ", "futatsu", 2], ["みっつ", "mittsu", 3]];
  FILL.forEach(([ja, ro, en], i) => game.item(`east1_taiyaki${i}`, { ja: `たいやき (${ja})`, romaji: `taiyaki (${ro})`, en: `a fish cake with ${en}`, icon: fishCake() }));
  function order() {
    ask(game, "たいやき ひとつ ¥180", ["いらっしゃい！ なにあじに しますか。", "Irasshai! Nani aji ni shimasu ka.", "Welcome! Which flavour?"], FILL.map((f, i) => reply([`${f[0]}を ください。`, `${f[1]} o kudasai`, `${f[2]}, please`], () => {
      ask(game, "いくつ", ["いくつに しますか。", "Ikutsu ni shimasu ka.", "How many?"], NUM.map(([ja, ro, n]) => reply([`${ja} ください。`, `${ro} kudasai`, `${n}, please`], () => till(game, "おじさん", 180 * n, () => bake(i, ja, n)), `¥${180 * n}`)).concat(close(game)));
    })).concat(close(game)));
  }
  function bake(i: number, many: string, n: number) {
    pages(game, "やく", [["いっしょに やいて みますか。じゅんばんに えらんでね。", "Issho ni yaite mimasu ka. Junban ni erande ne.", "Want to help bake? Choose the steps in order."]], () => inOrder(game, "たいやきの つくりかた", [
      ["かたに きじを いれる", "kata ni kiji o ireru", "pour batter into the mould"],
      [`${FILL[i][0]}を のせる`, `${FILL[i][1]} o noseru`, "add the filling"],
      ["かたを しめる", "kata o shimeru", "close the mould"],
      ["ひっくりかえす", "hikkurikaesu", "turn it over"],
      ["かたから だす", "kata kara dasu", "take it out"],
    ], () => {
      game.give(`east1_taiyaki${i}`, n); game.chime("good");
      ask(game, "できた！", [`はい、たいやき ${many}。あついから きを つけてね。`, "Hai, taiyaki. Atsui kara ki o tsukete ne.", "Here you are. Careful, it's hot."], [
        reply(["いま たべる", "ima taberu", "eat one now"], () => { if (game.take(`east1_taiyaki${i}`)) say(["あつあつで おいしいにゃ！", "Atsuatsu de oishii nya!", "Piping hot and delicious! (Head or tail first? Your choice.)"]); }),
        reply(["もって かえります。", "motte kaerimasu", "I'll take it home."], () => say(["まいど ありがとう！", "Maido arigatou!", "Thanks, as always!"])),
      ]);
    }));
  }
  const iron = make(60, 26, (_, r) => { box(r, 0, 6, 60, 20, "#6A5E86"); for (let x = 4; x < 56; x += 14) { box(r, x, 8, 12, 9, INK); r(x + 2, 11, 7, 4, DARK_GOLD); r(x + 9, 10, 2, 6, DARK_GOLD); } r(4, 21, 52, 2, CORAL); });
  const noren = make(120, 20, (g, r) => { r(0, 0, 120, 3, DARK_WOOD); for (let i = 0; i < 4; i++) box(r, i * 30 + 1, 2, 28, 18, RED); g.fillStyle = CREAM; g.font = "900 12px sans-serif"; g.textAlign = "center"; ["た", "い", "や", "き"].forEach((c, i) => g.fillText(c, i * 30 + 15, 16)); });
  const room: Room = {
    ja: "たいやきや", name: "Taiyaki shop", w: 250, h: 190, floor: ["#E4D5CA", "#D8C5B8"], wall: "#F3DCC0",
    people: [cook],
    things: [
      flat(noren, 125, 30), flat(paperArt(26, 32), 34, 48), flat(paperArt(26, 32), 216, 48),
      thing(counterArt(130, WOOD), 130, 118, [130, 16]), on(iron, 108, 110, 118), on(fishCake(), 164, 107, 118), on(fishCake(), 186, 107, 118),
      thing(barrel(), 30, 90, [22, 10]), thing(tableArt(42), 40, 158, [42, 12]), on(fishCake(), 40, 148, 158), thing(vaseArt("#FF7F5C"), 226, 168, [14, 8]),
    ],
    spots: [spot(130, 130, "Buy", "たいやき", order), spot(40, 172, "Read", "おきゃくさんの せき", () => say(["そこで たべても いいですよ。", "Soko de tabete mo ii desu yo.", "You may eat over there."]))],
  };
  return room;
};

/* ── かねつきの やぐら: climb, read the clock, ring the bell that many times ── */
const bellArt = () => make(40, 46, (g, r) => { r(0, 0, 40, 5, INK); r(1, 1, 38, 3, DARK_WOOD); r(18, 4, 4, 6, INK); oval(g, 20, 20, 13, 12, INK); oval(g, 20, 20, 12, 11, "#8F7A4A"); box(r, 7, 18, 26, 22, "#8F7A4A"); box(r, 4, 38, 32, 6, "#8F7A4A"); r(10, 24, 20, 2, GOLD); r(10, 16, 4, 14, "#C9B27A"); });
const tower: RoomMaker = (game) => {
  const keeper = actor("monk", 204, 126);
  const say = (l: Line) => tell(game, "かねつきの ひと", l, keeper.img);
  let floor = 1, rung = 0, hour = 0;
  const HOURS: [string, string][] = [["いちじ", "ichiji"], ["にじ", "niji"], ["さんじ", "sanji"], ["よじ", "yoji"], ["ごじ", "goji"], ["ろくじ", "rokuji"]];
  const face = make(30, 30, () => {});
  const drawClock = () => {
    const g = face.getContext("2d")!;
    g.clearRect(0, 0, 30, 30);
    oval(g, 15, 15, 15, 15, INK); oval(g, 15, 15, 13, 13, CREAM);
    for (let i = 0; i < 12; i++) { g.fillStyle = COCOA; g.fillRect(Math.round(15 + Math.sin(i * Math.PI / 6) * 11) - 1, Math.round(15 - Math.cos(i * Math.PI / 6) * 11) - 1, 1, 1); }
    const hand = (a: number, len: number, c: string) => { g.strokeStyle = c; g.lineWidth = 2; g.beginPath(); g.moveTo(15, 15); g.lineTo(15 + Math.sin(a) * len, 15 - Math.cos(a) * len); g.stroke(); };
    hand(0, 11, RED);
    hand((hour || 12) * Math.PI / 6, 7, INK);
  };
  drawClock();
  function climb() {
    if (floor === 3) { floor = 1; game.chime("pickup"); return say(["いっかいに おりました。", "Ikkai ni orimashita.", "You climb back down to the first floor."]); }
    floor++;
    game.chime("pickup");
    tell(game, "タマ", floor === 2 ? ["にかいに のぼりました。まちの やねが みえます。", "Nikai ni noborimashita. Machi no yane ga miemasu.", "Second floor. I can see the roofs of the town. Once more!"] : ["さんがいです！ かねが あります。", "Sangai desu! Kane ga arimasu.", "Third floor! Here is the bell."]);
  }
  function keeperTalk() {
    if (floor < 3) return say(["かねは さんがいです。はしごを のぼって ください。", "Kane wa sangai desu. Hashigo o nobotte kudasai.", "The bell is on the third floor. Please climb the ladder."]);
    hour = 1 + Math.floor(Math.random() * 6); rung = 0; drawClock();
    const [ja, ro] = HOURS[hour - 1];
    ask(game, "とけいを よむ", ["とけいを みて ください。いま なんじですか。", "Tokei o mite kudasai. Ima nanji desu ka.", "Look at the clock (the short hand). What time is it?"],
      HOURS.map(([j, r], i) => reply([`${j}です。`, `${r} desu`, `${i + 1} o'clock`], () => {
        if (i + 1 !== hour) { game.chime("bad"); return ask(game, "とけい", ["ちがいます。みじかい はりを みてね。", "Chigaimasu. Mijikai hari o mite ne.", "Not quite. Look at the short hand."], [reply(["もういちど", "mou ichido", "try again"], keeperTalk)]); }
        say([`そうです、${ja}です。かねを その かずだけ ついて ください。`, `Sou desu, ${ro} desu. Kane o sono kazu dake tsuite kudasai.`, "Right. Now ring the bell that many times."]);
      })));
  }
  function ring() {
    if (floor < 3) return;
    const strike = () => {
      rung++; game.chime("bell");
      pull();
    };
    const pull = () => ask(game, "かね", rung ? [`ゴーン… ${["いっかい", "にかい", "さんかい", "よんかい", "ごかい", "ろっかい", "ななかい"][Math.min(rung, 7) - 1]}。`, "Goon...", `Bong... (${rung} so far)`] : ["かねの まえです。", "Kane no mae desu.", "You stand before the bell."], [
      reply(["かねを つく", "kane o tsuku", "strike the bell"], () => (rung < 7 ? strike() : pull())),
      reply(["おわります。", "owarimasu", "I'm done."], () => {
        if (!hour) return say(["じかんは かねつきの ひとに きいてね。", "Jikan wa kanetsuki no hito ni kiite ne.", "Ask the bell keeper which time to ring."]);
        if (rung !== hour) { game.chime("bad"); rung = 0; return say(["かずが ちがいます。もういちど ついてね。", "Kazu ga chigaimasu. Mou ichido tsuite ne.", "The count is wrong. Ring again from the start."]); }
        hour = 0; rung = 0; game.earn(200); game.chime("good");
        say(["ぴったりです！ ありがとう。おれいの 200えんです。", "Pittari desu! Arigatou. Orei no nihyaku en desu.", "Spot on! Thank you. Here is ¥200 for your help."]);
      }),
    ]);
    pull();
  }
  const ladder = make(24, 96, (_, r) => { r(1, 0, 4, 96, DARK_WOOD); r(19, 0, 4, 96, DARK_WOOD); for (let y = 6; y < 94; y += 10) box(r, 3, y, 18, 4, WOOD); });
  const beam = make(12, 100, (_, r) => box(r, 0, 0, 12, 100, DARK_WOOD));
  const room: Room = {
    ja: "かねつきの やぐら", name: "Bell tower", w: 240, h: 210, floor: ["#C9A27E", "#BE9672"], wall: "#7A5A4A",
    people: [keeper],
    things: [
      flat(label("かねつきの やぐら", 8), 74, 22), flat(windowArt(36, 30), 180, 42), flat(ladder, 34, 100), flat(floorMat(70, 50, "#A98466"), 122, 148),
      thing(bellArt(), 122, 112, [34, 10]), thing(beam, 72, 112, [12, 8]), thing(beam, 172, 112, [12, 8]),
      flat(face, 214, 52), thing(barrel(), 214, 184, [22, 10]), thing(crate(CORAL), 26, 184, [24, 12]),
      flat(paperArt(26, 32), 130, 46), thing(crate(GOLD), 50, 186, [24, 12]), thing(vaseArt(), 216, 82, [14, 8]),
    ],
    spots: [
      spot(34, 108, "Use", "はしご", climb, { mark: 66 }),
      spot(122, 126, "Use", "かね", () => (floor < 3 ? say(["かねは うえです。", "Kane wa ue desu.", "The bell is up above. Climb the ladder first."]) : ring())),
      spot(204, 140, "Talk", "かねつきの ひと", keeperTalk),
    ],
  };
  return room;
};

/* ── くら: a paid job. Fetch what is on the slip, the right number, to the cart. ── */
const GOODS_IN = [
  { ja: "こめだわら", ro: "komedawara", en: "rice bale", pic: bale, x: 44, y: 86 },
  { ja: "しょうゆの たる", ro: "shouyu no taru", en: "soy sauce barrel", pic: barrel, x: 108, y: 88 },
  { ja: "おちゃの はこ", ro: "ocha no hako", en: "tea box", pic: () => crate(DARK_WISTERIA), x: 172, y: 86 },
  { ja: "おさらの はこ", ro: "osara no hako", en: "box of plates", pic: potBox, x: 236, y: 86 },
];
const NUMS: [string, string][] = [["ひとつ", "hitotsu"], ["ふたつ", "futatsu"], ["みっつ", "mittsu"]];
const kura: RoomMaker = (game) => {
  const boss = actor("okami", 236, 144);
  const say = (l: Line) => tell(game, "ばんとうさん", l, boss.img);
  let want: { i: number; n: number }[] = [], cart: number[] = [], held = -1;
  const slip = () => want.map((w) => `${GOODS_IN[w.i].ja} ${NUMS[w.n - 1][0]}`).join("、 ");
  const heldPic = make(26, 26, () => {}), load = make(64, 40, () => {});
  const redraw = () => {
    const h = heldPic.getContext("2d")!; h.clearRect(0, 0, 26, 26);
    if (held >= 0) { const p = GOODS_IN[held].pic(); h.drawImage(p, (26 - p.width) / 2, 26 - p.height); }
    const g = load.getContext("2d")!; g.clearRect(0, 0, 64, 40);
    cart.forEach((c, k) => { const p = GOODS_IN[c].pic(); g.drawImage(p, 2 + (k % 3) * 19, k < 3 ? 6 : 0, p.width * 0.8, p.height * 0.8); });
  };
  function talk() {
    if (!want.length) {
      const picks = [0, 1, 2, 3].sort(() => Math.random() - 0.5).slice(0, 2);
      want = picks.map((i) => ({ i, n: 1 + Math.floor(Math.random() * 3) }));
      cart = []; redraw();
    }
    const ro = want.map((w) => `${GOODS_IN[w.i].ro} ${NUMS[w.n - 1][1]}`).join(", ");
    const en = want.map((w) => `${w.n} × ${GOODS_IN[w.i].en}`).join(", ");
    ask(game, "しごと (¥400)", [`${slip()}、にぐるまに のせて ください。`, `${ro}, niguruma ni nosete kudasai.`, `Load onto the cart: ${en}.`],
      [reply(["はい、わかりました。", "hai, wakarimashita", "Yes, understood."], () => game.closeMenu())]);
  }
  function take(i: number) {
    if (!want.length) return say(["まず わたしに こえを かけてね。", "Mazu watashi ni koe o kakete ne.", "Talk to me first."]);
    held = held === i ? -1 : i; redraw(); game.chime("pickup"); game.speak(GOODS_IN[i].ja);
    game.toast(held < 0 ? "もどしました (put back)" : `${GOODS_IN[i].ja} (${GOODS_IN[i].en}) を もちました`);
  }
  function cartSpot() {
    const rows: Row[] = [];
    if (held >= 0 && cart.length < 6) rows.push(reply(["のせる", "noseru", `put the ${GOODS_IN[held].en} on`], () => { cart.push(held); held = -1; redraw(); game.chime("pickup"); cartSpot(); }));
    if (cart.length) rows.push(reply(["ひとつ おろす", "hitotsu orosu", "take the last one off"], () => { cart.pop(); redraw(); cartSpot(); }));
    if (want.length) rows.push(reply(["できました！", "dekimashita", "All done!"], () => {
      const right = cart.length === want.reduce((n, w) => n + w.n, 0) && want.every((w) => cart.filter((c) => c === w.i).length === w.n);
      if (!right) { game.chime("bad"); return say([`ちがいます。${slip()}ですよ。`, "Chigaimasu.", "That's not right. Check the slip and the numbers."]); }
      want = []; cart = []; redraw(); game.earn(400); game.chime("coin");
      say(["ごくろうさまでした。400えんです。", "Gokurousama deshita. Yonhyaku en desu.", "Thanks for your hard work. Here is ¥400."]);
    }));
    rows.push(reply(["やめる", "yameru", "step away"], () => game.closeMenu()));
    game.menu("にぐるま (cart)", rows, `${want.length ? `でんぴょう (slip): ${slip()}` : "でんぴょうは まだ ありません。"}\nのせた かず (on the cart): ${cart.length}`);
  }
  const wheels = make(72, 22, (g, r) => { box(r, 4, 2, 64, 12, WOOD); r(5, 7, 62, 1, DARK_WOOD); r(66, 4, 6, 3, DARK_WOOD); for (const x of [16, 56]) { oval(g, x, 15, 7, 7, INK); oval(g, x, 15, 5, 5, DARK_WOOD); r(x - 1, 14, 2, 2, GOLD); } });
  const beams = make(280, 12, (_, r) => { r(0, 0, 280, 6, INK); r(0, 1, 280, 4, DARK_WOOD); for (let x = 30; x < 270; x += 60) box(r, x, 4, 6, 8, DARK_WOOD); });
  const room: Room = {
    ja: "くら", name: "Storehouse", w: 280, h: 204, floor: ["#B89C84", "#AE9078"], wall: "#EDE7E2",
    people: [boss],
    things: [
      flat(beams, 140, 16), flat(label("くら", 9), 140, 34), flat(windowArt(24, 24), 76, 42), flat(windowArt(24, 24), 204, 42),
      ...GOODS_IN.flatMap((s) => { const p = s.pic(); return [thing(p, s.x - 11, s.y - 12, [22, 10]), thing(s.pic(), s.x + 11, s.y - 12, [22, 10])]; }),
      thing(wheels, 120, 158, [72, 12]), live(load, 118, 158),
      thing(bale(), 28, 176, [26, 12]), thing(bale(), 36, 160, [26, 10]), thing(barrel(), 256, 188, [22, 10]),
    ],
    spots: [
      ...GOODS_IN.map((s, i) => spot(s.x, s.y + 2, "Take", s.ja.split("の ")[0], () => take(i), { mark: s.y - 38 })),
      spot(120, 172, "Use", "にぐるま", cartSpot),
      spot(236, 158, "Talk", "ばんとうさん", talk),
    ],
    draw(g) { if (held >= 0) { g.fillStyle = INK; g.fillRect(4, 58, 30, 30); g.fillStyle = CREAM; g.fillRect(5, 59, 28, 28); g.drawImage(heldPic, 6, 60); } },
  };
  return room;
};

/* ── ちゃや もみじ: guess the tea, then sweet dumplings ── */
const TEAS = [
  { ja: "せんちゃ", ro: "sencha", en: "green leaf tea", colour: "#E8D860", clue: ["いろは きいろです。すこし にがいです。", "Iro wa kiiro desu. Sukoshi nigai desu.", "It is yellow. A little bitter."] as Line },
  { ja: "ほうじちゃ", ro: "houjicha", en: "roasted tea", colour: "#A0522D", clue: ["いろは ちゃいろです。こうばしい においです。", "Iro wa chairo desu. Koubashii nioi desu.", "It is brown, with a toasty smell."] as Line },
  { ja: "まっちゃ", ro: "matcha", en: "powdered tea", colour: "#C9A227", clue: ["こなの おちゃです。こくて、あわが あります。", "Kona no ocha desu. Kokute, awa ga arimasu.", "A powdered tea. Thick, with foam."] as Line },
  { ja: "むぎちゃ", ro: "mugicha", en: "barley tea", colour: "#C98048", clue: ["むぎの おちゃです。つめたいです。", "Mugi no ocha desu. Tsumetai desu.", "A tea made from barley. It is cold."] as Line },
];
const chaya: RoomMaker = (game) => {
  const host = actor("fujita", 216, 96);
  const say = (l: Line) => tell(game, "おかみさん", l, host.img);
  let score = 0, dango = false;
  const cups = make(20, 24, () => {});
  const pour = (c: string | null) => { const g = cups.getContext("2d")!; g.clearRect(0, 0, 20, 24); if (c) g.drawImage(cup(c, false), 3, 0); };
  function game_(left: number[]) {
    if (!left.length) {
      const all = score === TEAS.length;
      if (all && !flags(game).east1_teaPrize) { flags(game).east1_teaPrize = true; game.earn(300); game.keep(); }
      pour(null); game.chime(all ? "good" : "bell");
      const [n, r] = [["", ""], ["いちもん", "ichimon"], ["にもん", "nimon"], ["さんもん", "sanmon"]][score] ?? ["", ""];
      return say(all ? ["ぜんぶ せいかいです！ おちゃの めいじんですね。", "Zenbu seikai desu! Ocha no meijin desu ne.", "All correct! You're a tea master. (A ¥300 prize the first time.)"] : [score ? `${n} せいかいです。また どうぞ。` : "ざんねんでした。また どうぞ。", score ? `${r} seikai desu. Mata douzo.` : "Zannen deshita. Mata douzo.", `${score} of 4 correct. Do try again.`]);
    }
    const [i, ...rest] = left, t = TEAS[i];
    pour(t.colour);
    ask(game, "これは なんの おちゃ？", t.clue, TEAS.map((o) => reply([`${o.ja}です。`, `${o.ro} desu`, o.en], () => {
      const right = o === t;
      if (right) score++;
      game.chime(right ? "pickup" : "bad");
      ask(game, "こたえ", right ? ["せいかいです！", "Seikai desu!", "Correct!"] : [`ざんねん。${t.ja}でした。`, `Zannen. ${t.ro} deshita.`, `Sorry, it was ${t.en}.`], [reply(["つぎ", "tsugi", "next"], () => game_(rest))]);
    })));
  }
  function talk() {
    ask(game, "おかみさん", ["いらっしゃいませ。なにに なさいますか。", "Irasshaimase. Nani ni nasaimasu ka.", "Welcome. What will it be?"], [
      reply(["のみくらべを おねがいします。", "nomikurabe o onegai shimasu", "I'd like the tea tasting."], () => till(game, "おかみさん", 200, () => { score = 0; game_([0, 1, 2, 3].sort(() => Math.random() - 0.5)); }), "¥200"),
      reply(["おだんごを ください。", "odango o kudasai", "Dumplings, please."], () => till(game, "おかみさん", 250, () => { dango = true; plate(); say(["どうぞ。あかい いすで おめしあがり ください。", "Douzo. Akai isu de omeshiagari kudasai.", "Here you are. Please enjoy them on the red bench."]); }), "¥250"),
      close(game),
    ]);
  }
  const sticks = make(24, 26, () => {});
  const dumplings = make(24, 18, (g, r) => { oval(g, 12, 14, 12, 4, INK); oval(g, 12, 14, 11, 3, DARK_WISTERIA); r(1, 9, 22, 2, WOOD); for (const [x, c] of [[6, PINK], [12, WHITE], [18, GOLD]] as const) { oval(g, x, 9, 4, 4, INK); oval(g, x, 9, 3, 3, c); } });
  function plate() { const g = sticks.getContext("2d")!; g.clearRect(0, 0, 24, 26); if (dango) g.drawImage(dumplings, 0, 0); }
  const bench = make(64, 20, (_, r) => { box(r, 0, 0, 64, 13, RED); r(3, 2, 58, 2, CORAL); box(r, 4, 12, 5, 8, DARK_WOOD); box(r, 55, 12, 5, 8, DARK_WOOD); });
  const umbrella = make(64, 62, (g, r) => { r(31, 18, 3, 44, DARK_WOOD); g.fillStyle = INK; g.beginPath(); g.ellipse(32, 24, 32, 22, 0, Math.PI, 0); g.fill(); g.fillStyle = RED; g.beginPath(); g.ellipse(32, 23, 30, 20, 0, Math.PI, 0); g.fill(); for (const x of [6, 18, 32, 46, 58]) { g.strokeStyle = DARK_CORAL; g.beginPath(); g.moveTo(32, 4); g.lineTo(x, 23); g.stroke(); } });
  const room: Room = {
    ja: "ちゃや もみじ", name: "Teahouse", w: 270, h: 200, floor: ["#E8D3A0", "#E2CB95"], wall: "#FFF6E6",
    people: [host],
    things: [
      flat(label("ちゃや もみじ", 8), 135, 22), flat(paperArt(30, 34), 54, 48), flat(windowArt(52, 34), 196, 46),
      thing(counterArt(70, DARK_WOOD), 216, 114, [70, 16]), live(cups, 204, 114), on(jar(DARK_WISTERIA), 236, 103, 114),
      thing(umbrella, 34, 118, [8, 8]), thing(bench, 76, 136, [64, 12]), live(sticks, 76, 136),
      thing(vaseArt("#FF7F5C"), 134, 74, [14, 8]), thing(vaseArt(), 246, 174, [14, 8]),
      flat(floorMat(84, 40, "#D9C084"), 196, 178), thing(bench, 196, 170, [64, 12]), on(cup("#E8D860"), 184, 162, 170), on(dumplings, 208, 163, 170),
      thing(barrel(), 110, 78, [22, 10]), flat(paperArt(20, 26), 92, 46),
    ],
    spots: [
      spot(216, 128, "Talk", "おかみさん", talk),
      spot(76, 150, "Sit", "いす", () => {
        if (!dango) return tell(game, "タマ", ["あかい いすです。ひとやすみ します。", "Akai isu desu. Hitoyasumi shimasu.", "A red bench. I take a little rest."]);
        dango = false; plate(); game.chime("good"); tell(game, "タマ", ["もちもちで おいしいです。ごちそうさまでした。", "Mochimochi de oishii desu. Gochisousama deshita.", "Soft, chewy and delicious. Thank you for the food."]);
      }),
    ],
  };
  return room;
};

/* ── しょうゆや まるとら: taste, choose a bottle, wrap it ── */
const bottle = (c: string, h = 18) => make(10, h, (_, r) => { box(r, 3, 0, 4, 4, RED); box(r, 3, 3, 4, 4, c); box(r, 0, 6, 10, h - 6, c); box(r, 2, h - 9, 6, 6, CREAM); });
const shoyu: RoomMaker = (game) => {
  const seller = actor("ogawa", 70, 98);
  const say = (l: Line) => tell(game, "みせの ひと", l, seller.img);
  const KINDS = [
    { id: "koi", ja: "こいくち", ro: "koikuchi", en: "dark soy sauce", c: "#4B2A20", taste: ["いろが こいです。いちばん よく つかいます。", "Iro ga koi desu. Ichiban yoku tsukaimasu.", "A deep colour. It is the one used most."] as Line },
    { id: "usu", ja: "うすくち", ro: "usukuchi", en: "light-coloured soy sauce", c: "#A0522D", taste: ["いろは うすいですが、あじは しっかりです。", "Iro wa usui desu ga, aji wa shikkari desu.", "Pale in colour, but it has plenty of taste."] as Line },
  ];
  const SIZES = [["ちいさい びん", "chiisai bin", "small bottle", 300], ["おおきい びん", "ookii bin", "large bottle", 600]] as const;
  for (const k of KINDS) game.item(`east1_shoyu_${k.id}`, { ja: `しょうゆ (${k.ja})`, romaji: `shouyu (${k.ro})`, en: k.en, icon: bottle(k.c) });
  function buy() {
    ask(game, "しょうゆ", ["どちらに なさいますか。", "Dochira ni nasaimasu ka.", "Which one will you have?"], KINDS.map((k) => reply([`${k.ja}を ください。`, `${k.ro} o kudasai`, `the ${k.en}, please`], () => {
      ask(game, "おおきさ", ["おおきさは どうなさいますか。", "Ookisa wa dou nasaimasu ka.", "What size?"], SIZES.map(([ja, ro, en, price]) => reply([`${ja}で おねがいします。`, `${ro} de onegai shimasu`, `the ${en}, please`], () => {
        ask(game, "つつみ", ["ごじたくようですか、プレゼントですか。", "Gojitakuyou desu ka, purezento desu ka.", "Is it for yourself, or a present?"], ([["プレゼントです。つつんで ください。", "purezento desu. tsutsunde kudasai", "A present. Please wrap it.", 100], ["じたくようです。", "jitakuyou desu", "It's for me.", 0]] as const).map(([j, r, e, extra]) =>
          reply([j, r, e], () => till(game, "みせの ひと", price + extra, () => {
            game.give(`east1_shoyu_${k.id}`); game.chime("good");
            say(extra ? ["きれいに つつみました。ありがとうございます。", "Kirei ni tsutsumimashita. Arigatou gozaimasu.", "I wrapped it nicely. Thank you."] : ["われものですので、おきを つけて ください。ありがとうございます。", "Waremono desu node, oki o tsukete kudasai. Arigatou gozaimasu.", "It breaks easily, so take care. Thank you."]);
          }), extra ? `+¥${extra}` : "")));
      }, `¥${price}`)).concat(close(game)));
    })).concat(close(game)));
  }
  const dish = make(14, 8, (g) => { oval(g, 7, 4, 7, 4, INK); oval(g, 7, 4, 6, 3, WHITE); oval(g, 7, 4, 3, 1.5, COCOA); });
  const big = make(52, 56, (g, r) => { box(r, 2, 6, 48, 46, WOOD); oval(g, 26, 7, 24, 6, INK); oval(g, 26, 7, 23, 5, DARK_WOOD); for (const y of [16, 40]) box(r, 1, y, 50, 5, DARK_WOOD); box(r, 14, 23, 24, 15, CREAM); oval(g, 26, 30, 6, 6, RED); r(4, 52, 6, 4, INK); r(42, 52, 6, 4, INK); });
  const rows = make(80, 46, (g, r) => { box(r, 0, 0, 80, 46, DARK_WOOD); for (const y of [2, 24]) { for (let x = 4, i = 0; x < 72; x += 12, i++) g.drawImage(bottle(i % 2 ? "#A0522D" : "#4B2A20"), x, y); r(1, y + 18, 78, 3, WOOD); } });
  const room: Room = {
    ja: "しょうゆや まるとら", name: "Soy sauce shop", w: 270, h: 198, floor: ["#B89C84", "#AE9078"], wall: "#EBD9C0",
    people: [seller],
    things: [
      flat(label("しょうゆ まるとら", 8), 135, 22), flat(rows, 60, 54), flat(windowArt(36, 30), 135, 46),
      thing(big, 190, 100, [50, 18]), thing(big, 242, 104, [50, 18]),
      thing(counterArt(70, DARK_WOOD), 70, 116, [70, 16]), on(bottle("#4B2A20"), 46, 106, 116), on(bottle("#A0522D"), 96, 106, 116),
      thing(tableArt(54), 196, 154, [54, 12]), on(dish, 182, 144, 154), on(dish, 210, 144, 154),
      thing(barrel(), 28, 172, [22, 10]),
    ],
    spots: [
      spot(70, 130, "Buy", "しょうゆ", buy),
      spot(196, 168, "Use", "あじみ", () => ask(game, "あじみ", ["あじみを どうぞ。", "Ajimi o douzo.", "Please have a taste."], KINDS.map((k) => reply([k.ja, k.ro, k.en], () => { game.chime("pickup"); say(k.taste); })).concat(close(game)))),
      spot(218, 118, "Read", "おけ", () => say(["しょうゆは だいずと こむぎと しおから つくります。", "Shouyu wa daizu to komugi to shio kara tsukurimasu.", "Soy sauce is made from soybeans, wheat and salt."])),
    ],
  };
  return room;
};

export const rooms: Record<string, RoomMaker> = {
  east1_cafe: cafe, east1_reuse: reuse, east1_coffee: coffee, east1_taiyaki: taiyaki,
  east1_tower: tower, east1_kura: kura, east1_chaya: chaya, east1_shoyu: shoyu,
};
