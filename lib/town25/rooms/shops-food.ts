/** The ramen shop, the bakery and the beach house. */
import { actor, make, type Room, type RoomMaker, type Thing, type Row } from "./api";
import {
  good, OWN, L, ask, reply, tell, basket, lookIn, shelfMenu, checkout, unpaid, eat, stand, onWall, sign, spot, box, fine, counter,
  register, plant, stool, colours as C, wallet, lowMoney, yen, moneyRows, onTop, payTray, said, coins, BAG_QUESTION, pointQuestion, type Ware,
} from "./shops-kit";

/* ── Ramen ── */
const ticketMachine = () => fine(34, 52, (g, r) => {
  box(r, 0, 0, 34, 52, C.RED);
  box(r, 2, 2, 30, 9, C.CREAM);
  g.fillStyle = C.INK; g.font = "900 7px 'Zen Kaku Gothic New',sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("しょっけん", 17, 7);
  for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { box(r, 3 + i * 10, 14 + j * 7, 8, 6, j ? C.WHITE : C.GOLD); r(5 + i * 10, 16 + j * 7, 4, 1, C.INK); }
  box(r, 4, 37, 12, 5, C.STONE); r(6, 39, 8, 1, C.INK);
  box(r, 21, 37, 8, 5, C.STONE); r(24, 38, 2, 3, C.INK);
  box(r, 6, 44, 22, 6, C.COCOA);
});
/** A long counter with a red edge, sticks and seasonings on it. */
const ramenBar = () => make(160, 24, (_, r) => {
  box(r, 0, 0, 160, 24, C.DARK_WOOD);
  box(r, 0, 2, 160, 9, C.WOOD); r(1, 3, 158, 1, "#E0B080"); r(1, 11, 158, 2, C.RED);
  for (const x of [42, 100]) { box(r, x, 1, 6, 7, C.CREAM); r(x + 2, 0, 1, 2, C.DARK_WOOD); r(x + 4, 0, 1, 2, C.DARK_WOOD); box(r, x + 8, 2, 5, 6, C.RED); }
  for (let x = 8; x < 156; x += 14) r(x, 15, 1, 7, C.INK);
});
const pots = () => make(60, 26, (_, r) => {
  for (const x of [2, 32]) {
    box(r, x, 8, 26, 16, C.STONE); box(r, x - 1, 7, 28, 4, "#D8D4DC"); r(x + 3, 13, 2, 8, C.WHITE);
    for (const [dx, dy] of [[6, 1], [12, 3], [18, 0]]) { r(x + dx, dy, 3, 3, C.WHITE); r(x + dx + 2, dy + 3, 2, 3, "#FFFFFFAA"); }
  }
  r(0, 24, 60, 2, C.INK);
});
const lantern = () => make(16, 24, (_, r) => {
  r(7, 0, 2, 3, C.INK); box(r, 3, 3, 10, 3, C.INK); box(r, 1, 5, 14, 14, C.RED); box(r, 3, 19, 10, 3, C.INK);
  for (const y of [8, 11, 14]) r(2, y, 12, 1, C.DARK_CORAL); r(4, 7, 2, 9, C.PINK); r(7, 22, 2, 2, C.GOLD);
});
const water = () => make(30, 30, (_, r) => {
  box(r, 0, 16, 30, 14, C.WOOD); box(r, 4, 0, 11, 17, C.LIGHT_BLUE); r(6, 3, 2, 9, C.WHITE); box(r, 5, 0, 9, 3, C.STONE);
  for (const x of [17, 23]) { box(r, x, 10, 5, 7, "#EAF4FF"); }
});

const ramen: RoomMaker = (game) => {
  lowMoney(game);
  const cook = actor("cook", 178, 88);
  const WHO = "たいしょう (ramen cook)";
  const MENU: Ware[] = [good("ramen"), OWN.chashumen, good("gyoza"), good("rice")];
  const flags = game.save.flags;
  /** Tickets bought and not yet eaten, so money is never lost. */
  const tickets = () => (Array.isArray(flags.shops_tickets) ? (flags.shops_tickets as string[]) : []);
  const setTickets = (t: string[]) => { flags.shops_tickets = t; game.keep(); };
  const dish = (id: string) => MENU.find((w) => w.id === id) ?? MENU[0];

  let ordered: string[] = [], waiting = 0, served: Ware | null = null, bowl: Thing | null = null, seatX = 0;

  /* The machine takes money first, then a button prints a ticket. */
  const machine = (credit = 0, printed = "") => {
    const buttons: Row[] = MENU.map((w): Row => ({
        label: w.ja, sub: `${w.romaji}, ${w.en}`, end: yen(w.price), icon: w.icon, disabled: credit < w.price,
        pick: () => {
          if (!game.pay(w.price)) return;
          setTickets([...tickets(), w.id]);
          game.chime("good"); game.speak(w.ja);
          machine(credit - w.price, `✓ しょっけん「${w.ja}」が でました。\n`);
        },
      }));
    const money = moneyRows(game, credit, (v) => machine(credit + v));
    const rows: Row[] = [
      ...(credit < Math.min(...MENU.map((w) => w.price)) ? [...money, ...buttons] : [...buttons, ...money]),
      reply(L("おつり", "otsuri", "take your change"), () => {
        game.closeMenu(); game.chime("coin");
        if (credit) game.toast(`おつり: ${coins(credit)}`);
      }),
    ];
    const [ja, ro] = said(credit);
    ask(game, "けんばいき (ticket machine)", credit
      ? L(`${ja}えん はいって います。`, `${ro} en haitte imasu`, `${credit} yen is in.`)
      : L("おかねを いれて、ボタンを おして ください。", "okane o irete, botan o oshite kudasai", "Put money in, then press a button."),
    rows, `${printed}いれた おかね (put in): ${yen(credit)}\nしょっけん (tickets): ${tickets().map((id) => dish(id).ja).join("、") || "なし"}\n${wallet(game)}`);
  };

  const serve = () => {
    served = dish(ordered[0]);
    bowl = { img: onTop(served, 13), x: seatX, base: 112.5 };
    room.things = [...room.things, bowl];
    game.chime("bell");
    tell(game, WHO, L(`はい、おまち！${served.ja}です。`, `hai, omachi! ${served.romaji} desu`, `Here you are! Your ${served.en}.`), cook);
  };

  const seat = (x: number) => () => {
    if (served) {
      if (x !== seatX) return tell(game, WHO, L("おきゃくさんの せきは あちらです。", "okyakusan no seki wa achira desu", "Your seat is over there."), cook);
      return eat(game, served, served.id === "gyoza" || served.id === "rice" ? L("もぐもぐ…", "mogu mogu", "munch, munch") : L("ずるずる…", "zuru zuru", "slurp, slurp (slurping noodles is fine in Japan)"), () => {
        const t = tickets(); t.splice(t.indexOf(ordered[0]), 1); setTickets(t);
        ordered.shift();
        room.things = room.things.filter((th) => th !== bowl);
        served = null; bowl = null;
        if (ordered.length) { waiting = 2.5; return game.toast("つぎの りょうりを つくって います…"); }
        tell(game, WHO, L("まいど！ありがとう ございました！", "maido! arigatou gozaimashita", "Thanks as always! Thank you very much!"), cook);
      });
    }
    if (waiting > 0) return game.toast("いま つくって います… (It is being made.)");
    if (!tickets().length) return tell(game, WHO, L("さきに、しょっけんを かって ください。", "saki ni, shokken o katte kudasai", "Please buy a meal ticket first."), cook);
    seatX = x;
    ask(game, WHO, L("いらっしゃい！しょっけんを おねがいします。", "irasshai! shokken o onegai shimasu", "Welcome! Your ticket, please."), [
      reply(L("はい、おねがいします。", "hai, onegai shimasu", "Here you are."), () => {
        const hard = (l: ReturnType<typeof L>, say: ReturnType<typeof L>) => reply(l, () => {
          ordered = [...tickets()]; waiting = 4; game.chime("coin");
          tell(game, WHO, say, cook);
        });
        ask(game, WHO, L("めんの かたさは どうしますか。", "men no katasa wa dou shimasu ka", "How firm would you like your noodles?"), [
          hard(L("かためで。", "katame de", "Firm."), L("かため いっちょう！", "katame icchou", "One firm, coming up!")),
          hard(L("ふつうで。", "futsuu de", "Normal."), L("はいよ、ふつう！", "hai yo, futsuu", "Right, normal!")),
          hard(L("やわらかめで。", "yawarakame de", "Soft."), L("はいよ、やわらかめ！", "hai yo, yawarakame", "Right, soft!")),
        ]);
      }, { end: tickets().map((id) => dish(id).ja).join("、") }),
    ]);
  };

  const seats = [138, 178, 218];
  const room: Room = {
    ja: "ラーメンや", name: "Ramen shop", w: 280, h: 200,
    floor: ["#D9B08C", "#CDA07C"], wall: "#8A4A3A",
    people: [cook, actor("carpenter", 250, 134)],
    things: [
      stand(pots(), 122, 80, 16),
      onWall(lantern(), 16, 34), onWall(lantern(), 264, 34),
      sign("ラーメン ¥700", 90, 24, C.CREAM, C.INK, 7), sign("ぎょうざ ¥320", 154, 24, C.CREAM, C.INK, 7), sign("チャーハン ¥650", 222, 24, C.CREAM, C.INK, 7),
      sign("まいど ありがとうございます", 154, 42, C.RED, C.WHITE, 6),
      stand(ramenBar(), 178, 112, 16),
      ...seats.map((x) => ({ img: stool(), x, base: 128, flat: true })),
      { img: stool(), x: 250, base: 134, flat: true },
      stand(ticketMachine(), 36, 108, 14),
      stand(water(), 32, 168, 14),
      sign("おみず (セルフ)", 32, 132, C.LIGHT_BLUE, C.INK, 6),
      stand(plant(), 262, 188, 8),
    ],
    spots: [
      spot(36, 118, "Buy", "しょっけん", () => machine(), { mark: 52 }),
      ...seats.map((x, i) => spot(x, 124, "Sit", `せき ${i + 1}`, seat(x), { mark: 82 })),
      spot(32, 178, "Drink", "おみず", () => { game.chime("pickup"); tell(game, "おみず", L("つめたい おみずを のみました。", "tsumetai omizu o nomimashita", "You drank some cold water.")); }, { mark: 126 }),
    ],
    update(dt) {
      if (waiting <= 0) return;
      waiting -= dt;
      if (waiting <= 0) serve();
    },
    leave() {
      if (!served && waiting <= 0) return true;
      game.chime("bad");
      tell(game, WHO, L("おきゃくさん、まだ りょうりが ありますよ。", "okyakusan, mada ryouri ga arimasu yo", "Hey, your food is still here."), cook);
      return false;
    },
  };
  return room;
};

/* ── Bakery ── */
/** A display table of bread: a basket for each kind, with its price. */
const breadShelf = (wares: Ware[]) => fine(wares.length * 30 + 4, 34, (g, r) => {
  const w = wares.length * 30 + 4;
  box(r, 0, 8, w, 26, C.WOOD); r(1, 9, w - 2, 2, "#E0B080");
  wares.forEach((ware, i) => {
    const x = 3 + i * 30;
    box(r, x, 10, 28, 12, C.DARK_GOLD); r(x + 2, 12, 24, 8, C.CREAM);
    g.drawImage(ware.icon, x + 1, 6); g.drawImage(ware.icon, x + 12, 8);
    box(r, x + 5, 24, 18, 8, C.WHITE);
    g.fillStyle = C.INK; g.font = "900 5px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(`¥${ware.price}`, x + 14, 28.2);
  });
});
/** A stack of trays, with the tongs hung beside it. */
const trays = () => make(44, 30, (_, r) => {
  box(r, 0, 14, 44, 16, C.WOOD); r(1, 15, 42, 2, "#E0B080");
  for (const y of [11, 8, 5]) { box(r, 2, y, 28, 4, C.CORAL); r(3, y + 1, 26, 1, C.PINK); }
  for (let i = 0; i < 12; i++) { r(36 - Math.floor(i / 4), 2 + i, 2, 1, C.STONE); r(38 + Math.floor(i / 4), 2 + i, 2, 1, C.STONE); }
  box(r, 35, 0, 6, 3, C.STONE);
});
const oven = () => make(44, 40, (_, r) => {
  box(r, 0, 0, 44, 40, C.STONE); box(r, 5, 9, 34, 20, C.COCOA); r(8, 14, 28, 12, C.GOLD);
  for (const x of [9, 19, 29]) box(r, x, 18, 7, 5, C.DARK_GOLD);
  for (const x of [8, 16, 24]) { box(r, x, 3, 4, 4, C.WHITE); } r(8, 32, 28, 3, C.INK);
});

const bakery: RoomMaker = (game) => {
  lowMoney(game);
  const b = basket("トレー", "tray");
  let tray = false;
  const baker = actor("nakamura", 60, 140);
  const WHO = "なかむら (baker)";
  const left = [good("melonBread"), OWN.anpan, OWN.curryBread];
  const right = [OWN.croissant, good("sandwich"), OWN.bread];
  const sweet = [good("cake")];
  const take = (title: string, wares: Ware[]) => () => tray ? shelfMenu(game, title, wares, b)
    : tell(game, WHO, L("トレーと トングを どうぞ。", "toree to tongu o douzo", "Please take a tray and tongs."), baker);
  const room: Room = {
    ja: "パンや", name: "Bakery", w: 270, h: 200,
    floor: ["#F3D9B4", "#EACB9F"], wall: "#E0A868",
    people: [baker, actor("yui", 112, 118)],
    things: [
      stand(breadShelf(left), 58, 80, 20),
      stand(oven(), 135, 74, 16),
      stand(breadShelf(right), 212, 80, 20),
      sign("やきたて パン", 58, 26, C.RED, C.WHITE), sign("まいあさ やいて います", 212, 26, C.CREAM, C.INK, 6),
      stand(breadShelf(sweet), 160, 130, 16),
      sign("ケーキ", 160, 96, C.PINK, C.INK, 6),
      stand(counter(76), 60, 160, 16),
      { img: register(), x: 46, base: 146 },
      stand(trays(), 228, 176, 14),
      sign("トレー・トング", 228, 142, C.CREAM, C.INK, 6),
      stand(plant(), 20, 100, 8),
    ],
    spots: [
      spot(58, 89, "Take", "メロンパン", take("パン (bread)", left), { mark: 46 }),
      spot(212, 89, "Take", "クロワッサン", take("パン (bread)", right), { mark: 46 }),
      spot(160, 139, "Take", "ケーキ", take("ケーキ (cake)", sweet), { mark: 90 }),
      spot(228, 186, "Take", "トレー", () => {
        if (tray) return lookIn(game, b);
        tray = true;
        game.chime("pickup");
        tell(game, "トレー", L("トレーと トングを もちました。", "toree to tongu o mochimashita", "You picked up a tray and tongs."));
      }, { mark: 134 }),
      spot(60, 169, "Pay", "レジ", () => checkout(game, {
        who: WHO, face: baker, basket: b, key: "bakery",
        questions: [BAG_QUESTION, pointQuestion(game, "bakery")],
        paid: () => { tray = false; tell(game, WHO, L("ありがとう ございました。やきたてですよ。", "arigatou gozaimashita. yakitate desu yo", "Thank you very much. It is fresh from the oven."), baker); },
      }), { mark: 122 }),
    ],
    leave: unpaid(game, b, WHO, baker),
  };
  return room;
};

/* ── Beach house ── */
const SYRUPS = [
  { ...L("いちご", "ichigo", "strawberry"), c: "#D63A4F" },
  { ...L("レモン", "remon", "lemon"), c: "#FFD84A" },
  { ...L("ブルーハワイ", "buruu hawai", "Blue Hawaii"), c: "#3F8CF0" },
  { ...L("ぶどう", "budou", "grape"), c: "#7657B8" },
];
/** Shaved ice with the chosen syrup on top. */
const iceWith = (colour: string) => make(14, 17, (_, r) => {
  r(5, 1, 4, 2, colour); r(3, 3, 8, 2, colour); r(2, 5, 10, 3, colour); r(3, 7, 2, 2, "#FFFFFF"); r(8, 6, 2, 3, "#FFFFFF"); r(2, 8, 10, 2, "#FFFFFF");
  box(r, 2, 10, 10, 4, C.LIGHT_BLUE); box(r, 4, 14, 6, 3, C.LIGHT_BLUE); r(11, 2, 1, 8, C.CORAL);
});
const iceStall = () => make(96, 40, (_, r) => {
  box(r, 0, 18, 96, 22, C.WOOD); box(r, 0, 16, 96, 6, C.CREAM);
  for (let x = 6; x < 92; x += 12) r(x, 24, 1, 13, C.DARK_WOOD);
  box(r, 8, 0, 20, 18, C.LIGHT_BLUE); box(r, 12, 6, 12, 8, "#FFFFFF"); r(16, 2, 4, 4, C.INK); r(27, 3, 4, 2, C.INK);
  SYRUPS.forEach((s, i) => { box(r, 40 + i * 13, 4, 9, 13, s.c); r(43 + i * 13, 1, 3, 4, C.INK); r(42 + i * 13, 9, 5, 4, "#FFFFFF"); });
});
const flag = () => fine(24, 34, (g, r) => {
  r(1, 0, 2, 34, C.DARK_WOOD); box(r, 3, 2, 18, 24, C.WHITE);
  g.fillStyle = C.RED; g.font = "900 13px 'Zen Kaku Gothic New',sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("氷", 12, 12);
  for (let x = 4; x < 20; x += 4) r(x, 21, 2, 3, C.BLUE);
});
const table = () => make(56, 24, (_, r) => { box(r, 0, 0, 56, 16, C.WOOD); r(1, 1, 54, 2, "#E0B080"); box(r, 4, 15, 5, 9, C.DARK_WOOD); box(r, 47, 15, 5, 9, C.DARK_WOOD); });
const cushion = () => make(18, 10, (_, r) => { box(r, 0, 0, 18, 10, C.CORAL); r(2, 2, 14, 1, C.PINK); r(8, 4, 2, 2, C.GOLD); });
const floats = () => make(34, 30, (_, r) => {
  for (const [y, c] of [[14, C.RED], [2, C.GOLD]] as const) { box(r, 2, y, 30, 14, c); box(r, 10, y + 4, 14, 6, "#FFF3DC"); r(6, y + 2, 5, 3, C.WHITE); r(24, y + 9, 5, 3, C.WHITE); }
});
const sea = () => make(84, 36, (_, r) => {
  box(r, 0, 0, 84, 36, C.WOOD); r(3, 3, 78, 14, "#BFE0FF"); r(3, 17, 78, 10, C.BLUE); r(3, 27, 78, 6, "#F3D49A");
  for (const [x, y] of [[10, 20], [30, 23], [52, 19], [66, 24]]) r(x, y, 8, 1, C.WHITE);
  box(r, 62, 5, 7, 7, C.GOLD); r(24, 9, 2, 9, C.INK); r(26, 10, 7, 6, C.WHITE); r(20, 17, 13, 2, C.RED); r(41, 2, 2, 32, C.WOOD);
});

const beach: RoomMaker = (game) => {
  lowMoney(game);
  const b = basket("かご", "basket");
  const nami = actor("nami", 58, 84);
  const WHO = "なみ (beach house)";
  const shop = [good("watermelon"), good("strawHat"), OWN.ramune];

  let order: { dish: Ware; wait: number; line: ReturnType<typeof L> } | null = null;
  let food: { dish: Ware; thing: Thing } | null = null;
  /** The dish paid for, by its syrup or "yakisoba". */
  const owe = (what: string) => { game.save.flags.shops_beach = what; game.keep(); };
  const iceOf = (s: (typeof SYRUPS)[number]): Ware => ({ ...good("shavedIce"), ja: `${s.ja}の かきごおり`, romaji: `${s.romaji} no kakigoori`, en: `${s.en} shaved ice`, icon: iceWith(s.c) });
  const owed = game.save.flags.shops_beach;
  if (owed) {
    const s = SYRUPS.find((x) => x.ja === owed), dish = s ? iceOf(s) : OWN.yakisoba;
    order = { dish, wait: 1, line: L("おまたせしました！どうぞ。", "omatase shimashita! douzo", "Sorry to keep you waiting! Here you are.") };
  }

  const buy = (what: string, dish: Ware, after: ReturnType<typeof L>) => payTray(game, WHO, dish.price, (down) => {
    if (!game.pay(dish.price)) return;
    order = { dish, wait: 3, line: after };
    owe(what);
    game.chime("coin");
    const change = down - dish.price;
    tell(game, WHO, L("はい、すこし まって ください。", "hai, sukoshi matte kudasai", "Right, please wait a little."), nami);
    if (change) game.toast(`おつり: ${coins(change)}`);
  });

  const counterMenu = () => {
    if (order) return game.toast("いま つくって います… (It is being made.)");
    if (food) return tell(game, WHO, L("テーブルで どうぞ。", "teeburu de douzo", "Please enjoy it at the table."), nami);
    const ice = good("shavedIce"), noodles = OWN.yakisoba;
    ask(game, WHO, L("いらっしゃいませ！ごちゅうもんは？", "irasshaimase! gochuumon wa", "Welcome! What would you like?"), [
      reply(L("かきごおりを ください。", "kakigoori o kudasai", "Shaved ice, please."), () => ask(game, WHO, L("シロップは なにに しますか。", "shiroppu wa nani ni shimasu ka", "Which syrup would you like?"),
        SYRUPS.map((s) => reply(L(`${s.ja}を おねがいします。`, `${s.romaji} o onegai shimasu`, `${s.en}, please`), () => {
          buy(s.ja, iceOf(s), L(`おまたせしました！${s.ja}の かきごおりです。`, `omatase shimashita! ${s.romaji} no kakigoori desu`, `Sorry to keep you waiting! Your ${s.en} shaved ice.`));
        }, { icon: iceWith(s.c) }))), { icon: ice.icon, end: yen(ice.price) }),
      reply(L("やきそばを ください。", "yakisoba o kudasai", "Fried noodles, please."), () =>
        buy("yakisoba", noodles, L("おまたせしました！やきそばです。", "omatase shimashita! yakisoba desu", "Sorry to keep you waiting! Your fried noodles.")), { icon: noodles.icon, end: yen(noodles.price) }),
      reply(L("おかいけい おねがいします。", "okaikei onegai shimasu", "I'd like to pay for my things."), pay, { disabled: !b.items.length, end: `${b.items.length}こ` }),
    ], wallet(game));
  };
  const pay = () => checkout(game, { who: WHO, face: nami, basket: b, questions: [BAG_QUESTION] });

  const room: Room = {
    ja: "うみのいえ", name: "Beach house", w: 280, h: 200,
    floor: ["#F3D49A", "#E8C485"], wall: "#FFF0D6",
    people: [nami, actor("ryou", 244, 176)],
    things: [
      stand(iceStall(), 60, 100, 14),
      onWall(flag(), 120, 46),
      onWall(sea(), 170, 46),
      sign("かきごおり・やきそば", 58, 18, C.BLUE, C.WHITE, 7),
      stand(floats(), 252, 82, 14),
      stand(shopStand(shop), 236, 128, 14),
      { img: cushion(), x: 112, base: 178, flat: true },
      stand(table(), 112, 162, 14),
      stand(plant(), 20, 184, 8),
    ],
    spots: [
      spot(60, 109, "Order", "ちゅうもん", counterMenu, { mark: 58 }),
      spot(236, 137, "Take", "おみせ", () => shelfMenu(game, "おみせ (things to buy)", shop, b), { mark: 82 }),
      spot(112, 172, "Sit", "テーブル", () => {
        if (!food) return tell(game, WHO, L("さきに ちゅうもんして ください。", "saki ni chuumon shite kudasai", "Please order first."), nami);
        const { dish, thing } = food;
        const sound = dish.id === "shavedIce" ? L("シャリシャリ… つめたい！", "shari shari... tsumetai", "crunch, crunch... cold!") : L("もぐもぐ… あつい！", "mogu mogu... atsui", "munch... hot!");
        eat(game, dish, sound, () => {
          room.things = room.things.filter((t) => t !== thing);
          food = null;
          owe("");
          tell(game, WHO, L("ありがとう ございました！", "arigatou gozaimashita", "Thank you very much!"), nami);
        });
      }, { mark: 132 }),
    ],
    update(dt) {
      if (!order || (order.wait -= dt) > 0) return;
      food = { dish: order.dish, thing: { img: onTop(order.dish, 12), x: 112, base: 162.5 } };
      room.things = [...room.things, food.thing];
      game.chime("bell");
      tell(game, WHO, order.line, nami);
      order = null;
    },
    leave() {
      if (order || food) {
        game.chime("bad");
        tell(game, WHO, L("あっ、まだ たべて いませんよ！", "a, mada tabete imasen yo", "Oh, you have not eaten it yet!"), nami);
        return false;
      }
      return unpaid(game, b, WHO, nami)();
    },
  };
  return room;
};
/** A low stand for watermelons, hats and soda. */
function shopStand(wares: Ware[]) {
  return fine(64, 34, (g, r) => {
    box(r, 0, 12, 64, 18, C.WOOD); r(1, 13, 62, 2, "#E0B080");
    wares.forEach((w, i) => {
      const cx = 12 + i * 20;
      g.drawImage(w.icon, cx - w.icon.width / 2, 17 - w.icon.height);
      box(r, cx - 9, 20, 18, 8, C.WHITE);
      g.fillStyle = C.INK; g.font = "900 5px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(`¥${w.price}`, cx, 24.2);
    });
    r(3, 30, 4, 4, C.INK); r(57, 30, 4, 4, C.INK);
  });
}

export const food: Record<string, RoomMaker> = { ramen, bakery, beach };
