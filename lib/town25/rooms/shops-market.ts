/** The supermarket and the konbini. */
import { actor, label, make, type Room, type RoomMaker, type Game, type Row } from "./api";
import {
  good, OWN, L, ask, reply, tell, basket, lookIn, shelfMenu, checkout, unpaid, stand, onWall, sign, spot, box, fine, gondola, fridge, counter,
  register, clock, window_, colours as C, wallet, lowMoney, yen, said, BAG_QUESTION, pointQuestion, type Basket, type Question, type Ware,
} from "./shops-kit";

/* ── Supermarket ── */
const basketStack = () => make(24, 24, (_, r) => {
  for (const y of [14, 9, 4]) { box(r, 1, y, 22, 10, C.CORAL); for (let x = 4; x < 20; x += 4) r(x, y + 3, 2, 5, C.DARK_CORAL); r(2, y + 1, 20, 1, C.PINK); }
  r(6, 0, 12, 2, C.INK); r(6, 0, 2, 5, C.INK); r(16, 0, 2, 5, C.INK);
});
/** A slanted stand of fruit and vegetables. */
const produce = (wares: Ware[]) => fine(72, 34, (g, r) => {
  box(r, 0, 6, 72, 20, C.WOOD);
  wares.forEach((w, i) => {
    const x = 1 + i * 17.5;
    box(r, x, 7, 18, 18, C.DARK_WOOD);
    for (const [dx, dy] of [[2, 14], [6, 18], [2, 22]] as const) g.drawImage(w.icon, x + dx - 1, dy - 7, w.icon.width * 0.8, w.icon.height * 0.8);
    r(x + 1, 25, 16, 7, C.WHITE);
    g.fillStyle = C.INK; g.font = "900 5px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(`¥${w.price}`, x + 9, 29);
  });
  r(2, 32, 4, 2, C.INK); r(66, 32, 4, 2, C.INK);
});
/** Fish on ice. */
const fishCase = (w: Ware) => fine(70, 36, (g, r) => {
  box(r, 0, 4, 70, 32, C.STONE);
  box(r, 2, 6, 66, 18, "#EAF4FF");
  for (let x = 4; x < 66; x += 5) { r(x, 8 + (x % 3), 2, 2, C.WHITE); r(x + 2, 19 - (x % 4), 2, 2, C.LIGHT_BLUE); }
  for (const [x, y] of [[5, 8], [27, 8], [48, 8], [16, 15], [38, 15]]) g.drawImage(w.icon, x, y);
  r(1, 25, 68, 3, C.BLUE);
  box(r, 26, 27, 18, 8, C.WHITE);
  g.fillStyle = C.INK; g.font = "900 5px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(`¥${w.price}`, 35, 31.2);
});
const conveyor = () => make(66, 26, (_, r) => {
  box(r, 0, 6, 66, 20, "#D8D4E4");
  box(r, 0, 6, 66, 8, C.COCOA);
  for (let x = 3; x < 42; x += 6) r(x, 7, 1, 6, C.INK);
  box(r, 46, 8, 16, 5, C.LIGHT_BLUE); r(48, 10, 12, 1, C.RED);
  r(2, 17, 62, 2, C.CORAL); r(2, 22, 62, 1, C.STONE);
});

const packingTable = () => make(40, 24, (_, r) => {
  box(r, 0, 4, 40, 12, C.CREAM); r(1, 5, 38, 2, C.WHITE); box(r, 3, 15, 4, 9, C.DARK_WOOD); box(r, 33, 15, 4, 9, C.DARK_WOOD);
  box(r, 8, 0, 9, 9, C.WHITE); r(10, 0, 5, 2, C.INK); box(r, 23, 6, 12, 6, C.LILAC);
});
/** These break or squash, so they go into the bag last. */
const SOFT = [OWN.egg.id, OWN.tofu.id, OWN.bread.id, OWN.banana.id];
/** What Grandma asks for, one list after another. */
const ERRANDS: Ware[][] = [
  [OWN.milk, OWN.egg, good("apple")],
  [OWN.tofu, good("fish"), OWN.onion],
  [OWN.carrot, OWN.bread, good("tea")],
  [OWN.banana, good("onigiri"), good("cracker")],
];
const THANKS = 200;
/** Buy what is on the list, hand it over, and Grandma pays for it and a little more. */
function errand(game: Game) {
  const n = Number(game.save.flags.shops_errand ?? 0), list = ERRANDS[n % ERRANDS.length];
  const got = (w: Ware) => (game.save.bag[w.id] ?? 0) > 0;
  const back = list.reduce((sum, w) => sum + w.price, THANKS);
  ask(game, "おつかいメモ (shopping list)", L("これを かって きて ください。", "kore o katte kite kudasai", "Please buy these for me."), [
    ...list.map((w): Row => ({ label: w.ja, sub: `${w.romaji}, ${w.en}`, icon: w.icon, end: got(w) ? "✓" : "まだ", pick: () => game.speak(w.ja) })),
    reply(L("おばあちゃんに とどける。", "obaachan ni todokeru", "deliver them to Grandma"), () => {
      if (!list.every(got)) return;
      for (const w of list) game.take(w.id);
      game.save.flags.shops_errand = n + 1;
      game.earn(back);
      game.chime("good");
      tell(game, "おばあちゃん (Grandma)", L("ありがとう！たすかりました。", "arigatou! tasukarimashita", "Thank you! That was a great help."));
      game.toast(`おこづかい: ${yen(back)}`);
    }, { disabled: !list.every(got), end: yen(back) }),
  ], "おばあちゃんより (from Grandma)\nおかねは あとで かえします。(I'll pay you back, and a little more.)");
}

const supermarket: RoomMaker = (game) => {
  lowMoney(game);
  const b = basket("かご", "basket");
  let have = false;
  const suzuki = actor("suzuki", 62, 178);
  const ahead = actor("granny", 74, 208);
  const shopper = actor("tanaka", 160, 170);
  const dairy = [OWN.milk, OWN.egg, OWN.tofu], drinks = [good("tea"), OWN.juice, good("ice")];
  // Every third visit the lunch boxes have a half price sticker on them.
  const visits = Number(game.save.flags.shops_visits ?? 0) + 1;
  game.save.flags.shops_visits = visits;
  game.keep();
  const sale = visits % 3 === 2;
  const bento = sale ? { ...OWN.bento, price: OWN.bento.price / 2 } : OWN.bento;
  if (sale) game.toast("おべんとう はんがく！ (Half price!)");
  const snacks = [good("sweets"), good("cracker")], staples = [OWN.bread, good("onigiri"), bento];
  /** Paid for and not yet in Tama's bags. */
  let packing: Ware[] = [];
  const pack = (note = "") => {
    ask(game, "サッカーだい (packing table)", L("ふくろに いれましょう。", "fukuro ni iremashou", "Let's put them in the bag."),
      packing.map((w): Row => ({
        label: w.ja, sub: `${w.romaji}, ${w.en}`, icon: w.icon,
        pick: () => {
          if (SOFT.includes(w.id) && packing.some((x) => !SOFT.includes(x.id))) {
            game.chime("bad");
            return pack(`✗ ${w.ja}は やわらかいです。あとで いれましょう。\n(That one is soft. Heavy things first.)`);
          }
          packing.splice(packing.indexOf(w), 1);
          game.chime("pickup");
          game.speak(w.ja);
          if (packing.length) return pack(`✓ ${w.ja}を いれました。`);
          tell(game, "サッカーだい", L("じょうずに いれました！かごを もどしましょう。", "jouzu ni iremashita! kago o modoshimashou", "Nicely packed! Now let's return the basket."));
        },
      })), `${note || "おもい ものを さきに いれます。(Heavy things go in first.)"}\nのこり (left): ${packing.length}こ`);
  };
  const fruit = [good("apple"), OWN.banana, OWN.carrot, OWN.onion];
  const WHO = "すずき (cashier)";

  /** A shelf is only of use with a basket in hand. */
  const shelf = (title: string, wares: Ware[]) => () => have ? shelfMenu(game, title, wares, b)
    : tell(game, WHO, L("いりぐちの かごを おつかい ください。", "iriguchi no kago o otsukai kudasai", "Please use a basket from the entrance."), suzuki);

  const till: Question[] = [];
  const pay = () => {
    till.length = 0;
    till.push(BAG_QUESTION, pointQuestion(game, "supermarket"));
    if (packing.length) return tell(game, WHO, L("さきに、あちらで ふくろに いれて ください。", "saki ni, achira de fukuro ni irete kudasai", "Please bag your shopping over there first."), suzuki);
    checkout(game, {
      who: WHO, face: suzuki, basket: b, questions: till, key: "supermarket",
      paid: (bought) => {
        packing = [...bought];
        tell(game, WHO, L("ありがとう ございました。あちらの だいで どうぞ。", "arigatou gozaimashita. achira no dai de douzo", "Thank you very much. Please pack at the table over there."), suzuki);
      },
    });
  };

  let going = false;
  const tillSpot = spot(116, 206, "Queue", "ならぶ", () => {
    if (!b.items.length) return tell(game, WHO, L("さきに、かごに しょうひんを いれて ください。", "saki ni, kago ni shouhin o irete kudasai", "Please put some items in your basket first."), suzuki);
    if (!room.people.includes(ahead)) return pay();
    if (going) return;
    going = true;
    game.chime("pickup");
    tell(game, "おばあさん (ahead of you)", L("ごめんね、ちょっと まってね。いま はらってるから。", "gomen ne, chotto matte ne. ima haratteru kara", "Sorry, hang on a sec. I'm just paying."), ahead);
  });

  let beeps = 0, time = 0;
  const room: Room = {
    ja: "スーパー", name: "Supermarket", w: 320, h: 220,
    floor: ["#FFF6EA", "#F6E6D4"], wall: "#FFC59A",
    people: [suzuki, ahead, shopper],
    things: [
      stand(fridge(66, dairy, "れいぞうこ"), 44, 76, 18),
      stand(fridge(66, drinks, "のみもの・アイス"), 114, 76, 18),
      sign("いらっしゃいませ", 184, 22, C.RED, C.WHITE),
      onWall(clock(), 184, 42),
      sign("さかな", 270, 20, C.BLUE, C.WHITE),
      stand(fishCase(good("fish")), 270, 82, 24),
      stand(gondola(78, snacks), 96, 134, 14),
      sign("おかし", 96, 96, C.WISTERIA, C.WHITE, 6),
      stand(gondola(84, staples), 204, 134, 14),
      sign("パン・べんとう", 204, 96, C.WISTERIA, C.WHITE, 6),
      stand(produce(fruit), 274, 182, 22),
      sign("やさい・くだもの", 274, 150, C.CORAL, C.WHITE, 6),
      stand(conveyor(), 62, 196, 14),
      { img: register(), x: 40, base: 185 },
      sign("レジ ①", 30, 160, C.CREAM, C.INK, 6),
      stand(basketStack(), 196, 196, 10),
      sign("かご", 196, 170, C.CREAM, C.INK, 6),
      stand(packingTable(), 30, 130, 12),
      sign("サッカーだい", 30, 98, C.CREAM, C.INK, 6),
      onWall(label("おつかい", 6, C.GOLD), 186, 54),
    ],
    spots: [
      spot(44, 84, "Look", "たまご・ぎゅうにゅう", shelf("れいぞうこ (fridge)", dairy), { mark: 40 }),
      spot(114, 84, "Look", "のみもの", shelf("のみもの (drinks)", drinks), { mark: 40 }),
      spot(270, 92, "Look", "さかな", shelf("さかな うりば (fish)", [good("fish")]), { mark: 62 }),
      spot(96, 142, "Take", "おかし", shelf("おかし (snacks)", snacks)),
      spot(204, 142, "Take", "パン・べんとう", shelf("パン・べんとう (bread, lunches)", staples)),
      spot(274, 192, "Take", "やさい・くだもの", shelf("やさい・くだもの (fruit and veg)", fruit)),
      spot(34, 140, "Pack", "サッカーだい", () => packing.length ? pack()
        : tell(game, "サッカーだい", L("かいものの あとで、ここで ふくろに いれます。", "kaimono no ato de, koko de fukuro ni iremasu", "After shopping, you bag things here.")), { mark: 100 }),
      spot(186, 72, "Read", "おつかいメモ", () => errand(game), { mark: 40 }),
      spot(196, 205, "Basket", "かご", () => {
        if (have && !b.items.length && !packing.length) {
          have = false;
          game.chime("pickup");
          return tell(game, "かご", L("かごを もどしました。", "kago o modoshimashita", "You put the basket back."));
        }
        if (have) return lookIn(game, b);
        have = true;
        game.chime("pickup");
        tell(game, "かご", L("かごを とりました。", "kago o torimashita", "You took a basket."));
      }, { mark: 168 }),
      tillSpot,
    ],
    update(dt) {
      if (!going) return;
      time += dt;
      if (time > beeps * 0.7 && beeps < 4) { beeps++; game.chime("pickup"); game.toast("ピッ… " + "ピッ… ".repeat(beeps - 1)); }
      if (time < 3) return;
      ahead.y = Math.min(212, ahead.y + 30 * dt);
      ahead.x += 60 * dt;
      if (ahead.x < 160) return;
      going = false;
      room.people = room.people.filter((p) => p !== ahead);
      Object.assign(tillSpot, { x: 66, label: "Pay", name: "レジ" });
      game.chime("bell");
      tell(game, WHO, L("おつぎの おきゃくさま、どうぞ。", "otsugi no okyakusama, douzo", "Next customer, please."), suzuki);
    },
    leave() {
      if (!packing.length) return unpaid(game, b, WHO, suzuki)();
      game.chime("bad");
      tell(game, WHO, L("おきゃくさま、おわすれものです！", "okyakusama, owasuremono desu", "Excuse me, you've forgotten your shopping!"), suzuki);
      return false;
    },
  };
  return room;
};

/* ── Konbini ── */
const atm = () => fine(30, 48, (g, r) => {
  box(r, 0, 0, 30, 48, C.DARK_WISTERIA);
  box(r, 2, 2, 26, 9, C.WHITE);
  g.fillStyle = C.DARK_WISTERIA; g.font = "900 7px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("ATM", 15, 7);
  box(r, 4, 14, 22, 15, C.LIGHT_BLUE); r(7, 17, 16, 2, C.WHITE); r(7, 22, 10, 2, C.BLUE);
  box(r, 3, 31, 24, 9, C.STONE); for (let x = 5; x < 16; x += 4) { r(x, 33, 3, 2, C.WHITE); r(x, 36, 3, 2, C.WHITE); }
  r(19, 33, 6, 1, C.INK); r(19, 36, 6, 2, C.GOLD);
  r(3, 43, 24, 1, C.INK);
});
const hotCase = () => make(30, 22, (_, r) => {
  box(r, 0, 0, 30, 22, "#FFE7B8"); r(1, 1, 28, 3, C.RED); r(1, 11, 28, 1, C.STONE); r(1, 19, 28, 2, C.STONE);
  for (const x of [3, 12, 21]) { box(r, x, 6, 7, 5, C.DARK_GOLD); r(x + 1, 7, 2, 1, C.GOLD); box(r, x, 14, 7, 5, C.WHITE); }
});
const magazines = () => make(46, 30, (_, r) => {
  box(r, 0, 0, 46, 30, C.STONE);
  for (const y of [3, 16]) for (let i = 0; i < 4; i++) { box(r, 3 + i * 11, y, 8, 11, [C.CORAL, C.LILAC, C.GOLD, C.PINK][(i + y) % 4]); r(5 + i * 11, y + 2, 4, 2, C.WHITE); r(5 + i * 11, y + 6, 3, 1, C.INK); }
});

/** Money in Tama's account, which grandmother tops up. Never refused when she has almost nothing. */
function atmMenu(game: Game) {
  const who = "ATM";
  const stop = () => game.closeMenu();
  const cancel = reply(L("とりけし", "torikeshi", "cancel"), stop);
  const done = (amount: number) => {
    const last = Number(game.save.flags.shops_atm ?? 0);
    // Once in three minutes, unless she is nearly out.
    if (game.save.yen >= 500 && Date.now() - last < 180000) {
      return ask(game, who, L("いまは おひきだし できません。", "ima wa ohikidashi dekimasen", "You cannot withdraw just now."), [reply(L("わかりました。", "wakarimashita", "I see."), stop)], `すこし まってから、また どうぞ。(Try again in a few minutes.)\n${wallet(game)}`);
    }
    game.save.flags.shops_atm = Date.now();
    game.earn(amount);
    game.chime("coin");
    ask(game, who, L("カードと げんきんを おとり ください。", "kaado to genkin o otori kudasai", "Please take your card and cash."),
      [reply(L("うけとる", "uketoru", "take them"), () => { stop(); game.toast(`${yen(amount)} おろしました。おばあちゃん、ありがとう！`); })], `${yen(1000)} × ${amount / 1000}\n${wallet(game)}`);
  };
  const amounts = () => ask(game, who, L("きんがくを えらんで ください。", "kingaku o erande kudasai", "Please choose an amount."),
    [...[1000, 2000, 3000].map((n) => reply(L(`${said(n)[0]}えん`, `${said(n)[1]} en`, ""), () => done(n), { end: yen(n) })), cancel]);
  const pin = () => ask(game, who, L("あんしょうばんごうを おして ください。", "anshou bangou o oshite kudasai", "Please enter your PIN."),
    ["1234", "0222", "9999"].map((n): Row => ({
      label: n, sub: "", pick: () => (n === "0222" ? amounts() : (game.chime("bad"), ask(game, who, L("あんしょうばんごうが ちがいます。", "anshou bangou ga chigaimasu", "That PIN is wrong."), [reply(L("もう いちど", "mou ichido", "once more"), pin), cancel], "ヒント: ねこの ひ (Cat Day, 22 February)"))),
    })), "ヒント (hint): Tama の ばんごうは ねこの ひ、にがつ にじゅうににち。\n(Tama's number is Cat Day, 22 February: 02 22.)");
  ask(game, who, L("いらっしゃいませ。カードを おいれ ください。", "irasshaimase. kaado o oire kudasai", "Welcome. Please insert your card."),
    [
      reply(L("おひきだし", "ohikidashi", "withdraw"), pin),
      reply(L("ざんだか しょうかい", "zandaka shoukai", "check the balance"), () => ask(game, who, L("おばあちゃんから おこづかいが はいって います。", "obaachan kara okozukai ga haitte imasu", "Pocket money from Grandma is in your account."), [reply(L("おひきだし", "ohikidashi", "withdraw"), pin), cancel], wallet(game))),
      cancel,
    ], wallet(game));
}

const konbini: RoomMaker = (game) => {
  lowMoney(game);
  const b: Basket = basket("かご", "basket");
  const satou = actor("satou", 62, 142);
  const WHO = "さとう (shop assistant)";
  const rice = [good("onigiri"), good("sandwich"), OWN.bento], drinks = [good("tea"), OWN.juice, OWN.milk], sweets = [good("sweets"), OWN.anpan];
  const hot = [OWN.karaage, OWN.nikuman];
  const shelf = (title: string, wares: Ware[]) => () => shelfMenu(game, title, wares, b);
  const has = (w: Ware) => b.items.includes(w);

  const pay = () => {
    const q: Question[] = [];
    let warmed = false;
    if (has(OWN.bento)) {
      q.push({
        line: L("おべんとう、あたためますか。", "obentou, atatamemasu ka", "Shall I warm up your lunch?"),
        answers: [
          { ...L("はい、おねがいします。", "hai, onegai shimasu", "Yes, please."), then: () => { warmed = true; game.chime("bell"); } },
          L("いいえ、そのままで。", "iie, sono mama de", "No, as it is."),
        ],
      }, {
        line: L("おはしは おつけしますか。", "ohashi wa otsuke shimasu ka", "Shall I include chopsticks?"),
        under: () => (warmed ? "チン！ おべんとうが あたたかく なりました。\n(Ding! Your lunch is warm.)" : ""),
        answers: [L("はい、おねがいします。", "hai, onegai shimasu", "Yes, please."), L("いえ、だいじょうぶです。", "ie, daijoubu desu", "No, I'm fine.")],
      });
    }
    if (b.items.some((w) => w.id === "ice")) q.push({
      line: L("スプーンは おつけしますか。", "supuun wa otsuke shimasu ka", "Shall I include a spoon?"),
      answers: [L("はい、ひとつ ください。", "hai, hitotsu kudasai", "Yes, one please."), L("いえ、だいじょうぶです。", "ie, daijoubu desu", "No, I'm fine.")],
    });
    q.push(BAG_QUESTION, pointQuestion(game, "konbini"));
    checkout(game, { who: WHO, face: satou, basket: b, questions: q, key: "konbini" });
  };

  const room: Room = {
    ja: "コンビニ", name: "Convenience store", w: 300, h: 200,
    floor: ["#FFFFFF", "#ECE6FA"], wall: "#DCCEFC",
    people: [satou, actor("student", 206, 168)],
    things: [
      stand(fridge(70, drinks, "のみもの"), 46, 76, 18),
      stand(gondola(84, rice, C.STONE), 132, 78, 18),
      sign("おにぎり・べんとう", 132, 30, C.CORAL, C.WHITE, 6),
      stand(fridge(48, [good("ice")], "アイス"), 204, 76, 18),
      sign("２４じかん", 264, 22, C.DARK_WISTERIA, C.WHITE),
      onWall(window_(44), 264, 50),
      stand(gondola(62, sweets, C.STONE), 184, 136, 14),
      stand(counter(88, C.WHITE, C.WISTERIA), 62, 160, 16),
      { img: register(), x: 46, base: 146 },
      { img: hotCase(), x: 88, base: 148 },
      sign("ホットスナック", 90, 124, C.RED, C.WHITE, 5),
      stand(atm(), 274, 126, 14),
      stand(magazines(), 262, 178, 12),
    ],
    spots: [
      spot(46, 84, "Take", "のみもの", shelf("のみもの (drinks)", drinks), { mark: 40 }),
      spot(132, 86, "Take", "おにぎり", shelf("おにぎり・べんとう", rice), { mark: 46 }),
      spot(204, 84, "Take", "アイス", shelf("アイス (freezer)", [good("ice")]), { mark: 40 }),
      spot(184, 144, "Take", "おかし", shelf("おかし (snacks)", sweets)),
      spot(44, 169, "Pay", "レジ", pay, { mark: 128 }),
      spot(92, 169, "Buy", "ホットスナック", () => {
        const order = (added = "") => ask(game, WHO, L("ホットスナックは いかがですか。", "hotto sunakku wa ikaga desu ka", "Would you like a hot snack?"),
          [
            ...hot.map((w) => reply(L(`${w.ja}を ください。`, `${w.romaji} o kudasai`, `${w.en}, please`), () => {
              if (b.items.length >= 20) return game.toast("もう いっぱいです。 (It is full.)");
              b.items.push(w); game.chime("pickup"); order(`✓ ${w.ja}を ${b.ja}に いれました。\n`);
            }, { icon: w.icon, end: yen(w.price) })),
            reply(L("おかいけい おねがいします。", "okaikei onegai shimasu", "I'd like to pay."), pay, { disabled: !b.items.length }),
          ], `${added}${b.ja}: ${b.items.length}こ`);
        order();
      }, { mark: 128 }),
      spot(274, 135, "Use", "ATM", () => atmMenu(game), { mark: 76 }),
      spot(262, 188, "Read", "ざっし", () => tell(game, "ざっし", L("たちよみは ごえんりょ ください。", "tachiyomi wa goenryo kudasai", "Please do not stand and read the magazines."))),
    ],
    leave: unpaid(game, b, WHO, satou),
  };
  return room;
};

export const market: Record<string, RoomMaker> = { supermarket, konbini };
