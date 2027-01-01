/** Rooms of Harapeko Street: takoyaki, okonomiyaki, kushikatsu and the comedy theatre. */
import { BLUE, COCOA, CORAL, CREAM, DARK_CORAL, DARK_GOLD, DARK_WISTERIA, DARK_WOOD, DEEP_PINK, GOLD, INK, LIGHT_BLUE, PINK, RED, STONE, WHITE, WISTERIA, WOOD, label, make, type Room, type RoomMaker } from "../rooms/api";
import { ask, benchArt, box, counterArt, flat, inOrder, on, oval, paperArt, reply, shuffle, spot, tableArt, thing, type Line } from "../rooms/places-kit";
import { barrel, beam, jars, moving, paid, person, poster, say, standLamp, yen } from "./old2-kit";

const menuStrips = (w: number, names: string[]) => make(w, 30, (g, r) => {
  const each = w / names.length;
  names.forEach((n, i) => { box(r, i * each + 2, 0, each - 4, 28, CREAM); r(i * each + 4, 2, each - 8, 3, RED); g.fillStyle = INK; g.font = "900 6px sans-serif"; g.textAlign = "center"; g.fillText(n, i * each + each / 2, 18); });
});
/** A pan of round hollows, filled as far as the cooking has gone. */
function takoPan(state: () => number) {
  return moving(62, 42, (g, r, t) => {
    const at = state();
    box(r, 0, 0, 62, 30, "#3A2C3C"); r(2, 30, 58, 4, INK);
    for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) {
      const x = 7 + i * 10, y = 6 + j * 9;
      oval(g, x, y, 4.2, 3.6, INK);
      if (at >= 1) oval(g, x, y, 3.4, 2.8, at >= 4 ? "#C97F1E" : "#FFE9A8");
      if (at >= 2 && at < 4) r(x - 1, y - 1, 3, 2, DEEP_PINK);
      if (at >= 3 && at < 4) r(x + 1, y, 1, 1, RED);
      if (at >= 5) { r(x - 3, y - 2, 6, 2, COCOA); r(x - 2, y, 4, 1, CREAM); }
    }
    if (at >= 1) for (let i = 0; i < 4; i++) { const up = (t * 8 + i * 7) % 12; r(10 + i * 13, 10 - up * 0.8, 1, 3, "rgba(255,255,255,.7)"); }
  });
}
const boat8 = () => make(26, 14, (g, r) => { box(r, 1, 7, 24, 7, WOOD); for (let i = 0; i < 4; i++) for (const y of [5, 8]) { oval(g, 5 + i * 5.5, y, 3, 3, INK); oval(g, 5 + i * 5.5, y, 2.2, 2.2, "#C97F1E"); r(4 + i * 5.5, y - 2, 3, 1, COCOA); } r(21, 0, 1, 6, DARK_WOOD); });

/* ── たこぽん ── */
const TOPPINGS: Line[] = [["ソース", "soosu", "sauce"], ["しょうゆ", "shouyu", "soy sauce"], ["しお", "shio", "salt"]];
const ORDERS: { say: Line; answer: number }[] = [
  { say: ["ろっこ ください。", "Rokko kudasai.", "Six, please."], answer: 0 },
  { say: ["やっつ おねがいします。", "Yattsu onegaishimasu.", "Eight, please."], answer: 1 },
  { say: ["じゅうにこ ください。", "Juuni ko kudasai.", "Twelve, please."], answer: 2 },
  { say: ["はっこ ください。", "Hakko kudasai.", "Eight pieces, please."], answer: 1 },
  { say: ["むっつ おねがい。", "Muttsu onegai.", "Six, please."], answer: 0 },
];
const COUNTS = ["6こ", "8こ", "12こ"];
const tako: RoomMaker = (game) => {
  const auntie = person("host-dumplings", 76, 96);
  let cook = 0, turned = 0, t = 0;
  const pan = takoPan(() => cook);
  const giveBoat = (top: Line) => {
    const id = `たこやき（${top[0]}）`;
    game.item(id, { ja: id, romaji: `takoyaki (${top[1]})`, en: `takoyaki with ${top[2]}`, icon: boat8() });
    game.give(id);
  };
  const order = () => ask(game, "たこぽん", ["まいど！ あじは どれに する？", "Maido! Aji wa dore ni suru?", "Hello! Which flavour?"],
    TOPPINGS.map((top) => ({ ...reply([`${top[0]}で ひとつ ください。`, `${top[1]} de hitotsu kudasai.`, `one with ${top[2]}, please`], () => {
      if (!paid(game, 500)) return;
      giveBoat(top); say(game, "とみこさん", ["おおきに！ あついから きを つけてや。", "Ookini! Atsui kara ki o tsukete ya.", "Thank you! Careful, it's hot."], auntie);
    }, yen(500)), icon: boat8() })));
  // Turning your own, step by step.
  const grill = () => {
    if (cook === 0) return ask(game, "やいて みる", ["じぶんで やく？ よんひゃくえんやで。", "Jibun de yaku? Yonhyaku en ya de.", "Want to cook them yourself? It's ¥400."], [
      reply(["はい、やります！", "Hai, yarimasu!", "Yes, I'll do it!"], () => { if (!paid(game, 400)) return; inOrder(game, "やきかた", [
        ["きじを ながす", "kiji o nagasu", "pour the batter"], ["たこを いれる", "tako o ireru", "put in the octopus"], ["ねぎと しょうがを いれる", "negi to shouga o ireru", "add onion and ginger"]], () => { cook = 3; t = 0; turned = 0; say(game, "とみこさん", ["ええ かんじ！ すこし まってな。", "Ee kanji! Sukoshi matte na.", "Looking good! Wait a little."], auntie); }); }, yen(400)),
    ]);
    if (cook === 3) {
      const ready = t > 3;
      return ask(game, "くるり", ["いつ ひっくりかえす？", "Itsu hikkurikaesu?", "When will you turn them?"], [
        reply(["いま、くるり！", "Ima, kururi!", "turn them now"], () => {
          if (!ready) { game.chime("bad"); return say(game, "とみこさん", ["まだ はやいわ！ もう ちょっと。", "Mada hayai wa! Mou chotto.", "Too soon! A bit longer."], auntie); }
          turned++; game.chime("pickup");
          if (turned < 3) return grill();
          cook = 4; say(game, "とみこさん", ["じょうず！ さいごは あじつけや。", "Jouzu! Saigo wa ajitsuke ya.", "Well done! Now season them."], auntie);
        }, `${turned}/3`),
      ]);
    }
    if (cook === 4) return ask(game, "あじつけ", ["なにを かける？", "Nani o kakeru?", "What will you put on?"], TOPPINGS.map((top) => reply(top, () => { cook = 5; giveBoat(top); game.chime("good"); say(game, "タマ", ["できました！ じぶんの たこやきです。", "Dekimashita! Jibun no takoyaki desu.", "Done! My very own takoyaki."]); })));
    cook = 0; say(game, "タマ", ["てっぱんが きれいに なりました。", "Teppan ga kirei ni narimashita.", "The pan is clean again."]);
  };
  // Working at the counter: hear the order, hand over the right box.
  const work = () => {
    const list = shuffle(ORDERS).slice(0, 3);
    const serve = (i: number, wrong: boolean) => {
      if (i === list.length) { game.earn(450); game.chime("coin"); return say(game, "とみこさん", ["おつかれさん！ よんひゃくごじゅうえんや。", "Otsukaresan! Yonhyaku gojuu en ya.", "Good work! Here is ¥450."], auntie); }
      const o = list[i];
      ask(game, `おきゃくさん ${i + 1}/3`, wrong ? [`ちがいます。${o.say[0]}`, `Chigaimasu. ${o.say[1]}`, `Not that. ${o.say[2]}`] : o.say,
        COUNTS.map((c, n) => ({ label: `${c}の はこ`, sub: `${[6, 8, 12][n]} pieces`, pick: () => { if (n === o.answer) { game.chime("pickup"); serve(i + 1, false); } else { game.chime("bad"); serve(i, true); } } })));
    };
    serve(0, false);
  };
  const room: Room = {
    ja: "たこぽん", name: "Takopon takoyaki", w: 290, h: 204, floor: ["#C9A06E", "#BD9462"], wall: "#D9553A",
    people: [auntie, person("student", 118, 172)],
    things: [
      flat(beam(282), 145, 22), flat(menuStrips(132, ["たこやき500", "アルバイト", "ラムネ"]), 190, 48), flat(label("たこぽん", 8), 66, 36),
      thing(counterArt(92, RED), 76, 122, [92, 12]), on(boat8(), 54, 109, 122), on(boat8(), 96, 109, 122),
      thing(counterArt(72, DARK_WOOD), 214, 122, [72, 12]), { img: pan.img, x: 214, base: 122.5 },
      thing(tableArt(40), 52, 172, [40, 12]), thing(benchArt(34, RED), 52, 190, [34, 6]),
      thing(make(20, 30, (g, r) => { box(r, 1, 8, 18, 22, BLUE); for (const x of [4, 11]) { box(r, x, 2, 5, 10, LIGHT_BLUE); r(x + 1, 0, 3, 2, INK); } }), 268, 180, [20, 10]),
      flat(paperArt(20, 26, CREAM, RED), 268, 46),
      thing(barrel(), 18, 88, [18, 8]), thing(barrel("#A87F56"), 148, 84, [18, 8]), thing(jars(46, [DARK_CORAL, COCOA, CREAM]), 262, 86, [46, 8]),
      thing(standLamp(), 20, 140, [10, 6]), thing(tableArt(40), 210, 174, [40, 12]), on(boat8(), 210, 162, 174), thing(benchArt(34, RED), 210, 192, [34, 6]),
    ],
    spots: [
      spot(76, 134, "Buy", "ちゅうもん", order),
      spot(214, 134, "Cook", "てっぱん", grill),
      spot(246, 176, "Work", "アルバイト", work),
    ],
    update(dt) { t += dt; pan.step(dt); },
  };
  return room;
};

/* ── じゅうじゅうや ── */
const FILLINGS = [
  { ja: "ぶたたま", romaji: "butatama", en: "pork and egg", price: 800 },
  { ja: "いかたま", romaji: "ikatama", en: "squid and egg", price: 850 },
  { ja: "ミックス", romaji: "mikkusu", en: "mixed", price: 1000 },
];
const hera = () => make(30, 14, (_, r) => { for (const x of [2, 18]) { box(r, x, 6, 10, 8, STONE); r(x + 4, 0, 2, 7, DARK_WOOD); } });
const okono: RoomMaker = (game) => {
  const staff = person("host-steak", 48, 100);
  /** 0 order, 1 mix and pour, 2 first side, 3 second side, 4 top, 5 eat. */
  let step = 0, order = 0, t = 0, owe = 0;
  const plate = moving(72, 40, (g, r, at) => {
    box(r, 0, 0, 72, 40, DARK_WOOD); box(r, 4, 3, 64, 34, "#3A2C3C");
    if (step >= 2) {
      oval(g, 36, 20, 21, 14, INK); oval(g, 36, 20, 20, 13, step === 2 ? "#FFE9A8" : "#C97F1E");
      if (step === 2) for (let i = 0; i < 18; i++) r(22 + ((i * 11) % 28), 12 + ((i * 7) % 16), 3, 2, i % 2 ? PINK : CREAM);
      if (step >= 4) { oval(g, 36, 20, 17, 10, "#7A3A22"); for (let x = 23; x < 50; x += 6) for (let y = 0; y < 14; y += 2) r(x + (y % 4), 13 + y, 2, 2, CREAM); for (let i = 0; i < 14; i++) r(22 + ((i * 13) % 28), 12 + ((i * 5) % 16) + Math.sin(at * 3 + i), 3, 2, "#F5C9A0"); }
      for (let i = 0; i < 4; i++) { const up = (at * 9 + i * 6) % 14; r(20 + i * 11, 14 - up, 1, 3, "rgba(255,255,255,.6)"); }
    }
  });
  const call = () => {
    if (step > 0) return say(game, "てんいんさん", ["てっぱんで やいて ください。", "Teppan de yaite kudasai.", "Please cook it on the hot plate."], staff);
    ask(game, "メニュー", ["ごちゅうもんは おきまりですか。", "Gochuumon wa okimari desu ka.", "Are you ready to order?"], FILLINGS.map((f, i) => reply([`${f.ja}を おねがいします。`, `${f.romaji} o onegaishimasu.`, `${f.en}, please`], () => {
      order = i; step = 1; owe += f.price; say(game, "てんいんさん", ["はい！ ざいりょうです。じぶんで やいてね。", "Hai! Zairyou desu. Jibun de yaite ne.", "Here are the ingredients. Cook it yourself."], staff);
    }, yen(f.price))));
  };
  const cook = () => {
    if (step === 0) return say(game, "タマ", ["さきに ちゅうもん します。", "Saki ni chuumon shimasu.", "I'll order first."]);
    if (step === 1) return inOrder(game, "やきかた", [["まぜる", "mazeru", "mix"], ["てっぱんに ながす", "teppan ni nagasu", "pour onto the plate"], ["まるく する", "maruku suru", "make it round"]], () => { step = 2; t = 0; say(game, "てんいんさん", ["じゅうじゅう。すこし まって。", "Juu juu. Sukoshi matte.", "Sizzle. Wait a bit."], staff); });
    if (step === 2 || step === 3) return ask(game, "ひっくりかえす", [step === 2 ? "いつ ひっくりかえしますか。" : "もう できましたか。", step === 2 ? "Itsu hikkurikaeshimasu ka." : "Mou dekimashita ka.", step === 2 ? "When will you flip it?" : "Is it done yet?"], [
      reply(step === 2 ? ["えいっ！", "Eit!", "flip!"] : ["できました！", "Dekimashita!", "it's done"], () => {
        if (t < 3) { game.chime("bad"); return say(game, "てんいんさん", ["まだ はやいです。", "Mada hayai desu.", "Still too early."], staff); }
        step++; t = 0; game.chime("good"); say(game, "タマ", step === 3 ? ["じょうずに かえせました。", "Jouzu ni kaesemashita.", "A neat flip."] : ["いい いろです。つぎは ソース。", "Ii iro desu. Tsugi wa soosu.", "A good colour. Sauce next."]);
      }),
    ]);
    if (step === 4) return inOrder(game, "しあげ", [["ソースを ぬる", "soosu o nuru", "brush on sauce"], ["マヨネーズを かける", "mayoneezu o kakeru", "add mayonnaise"], ["かつおぶしを のせる", "katsuobushi o noseru", "scatter fish flakes"]], () => { step = 5; say(game, "タマ", ["かつおぶしが おどって います！", "Katsuobushi ga odotte imasu!", "The fish flakes are dancing!"]); });
    ask(game, FILLINGS[order].ja, ["たべますか。", "Tabemasu ka.", "Eat it?"], [reply(["いただきます！", "Itadakimasu!", "let's eat"], () => { step = 0; game.chime("good"); say(game, "タマ", ["おいしい！ おかいけいは でぐちの ちかくです。", "Oishii! Okaikei wa deguchi no chikaku desu.", "Delicious! The till is near the way out."]); })]);
  };
  const till = () => {
    if (!owe) return say(game, "てんいんさん", ["ごゆっくり どうぞ。", "Goyukkuri douzo.", "Take your time."], staff);
    ask(game, "おかいけい", [`おかいけい、${owe}えんに なります。`, `Okaikei, ${owe} en ni narimasu.`, `Your bill is ${yen(owe)}.`], [reply(["おかいけい おねがいします。", "Okaikei onegaishimasu.", "The bill, please."], () => { if (!paid(game, owe)) return; owe = 0; say(game, "てんいんさん", ["ありがとうございました！", "Arigatou gozaimashita!", "Thank you very much!"], staff); }, yen(owe))]);
  };
  const room: Room = {
    ja: "じゅうじゅうや", name: "Okonomiyaki house", w: 290, h: 204, floor: ["#A87F56", "#9C744E"], wall: "#FFF3DC",
    people: [staff, person("tourist", 30, 170), person("runner", 74, 170)],
    things: [
      thing(tableArt(40, 20, "#4B4470"), 52, 178, [30, 10]), on(make(18, 10, (g, r) => { oval(g, 9, 5, 9, 4.5, INK); oval(g, 9, 5, 8, 3.5, "#C97F1E"); r(5, 3, 8, 1, CREAM); r(5, 6, 8, 1, CREAM); }), 52, 166, 178),
      thing(jars(54, [COCOA, CREAM, DARK_CORAL]), 118, 84, [54, 8]), thing(barrel(), 272, 88, [18, 8]), thing(barrel("#A87F56"), 250, 84, [18, 8]),
      thing(standLamp(), 16, 90, [10, 6]), thing(standLamp(), 132, 184, [10, 6]),
      flat(beam(282), 145, 22), flat(menuStrips(150, ["ぶたたま800", "いかたま850", "ミックス1000"]), 180, 48), flat(label("じゅうじゅうや", 8), 62, 36),
      thing(counterArt(54, DARK_CORAL), 48, 122, [54, 12]),
      thing(plate.img, 190, 140, [72, 22]), on(hera(), 190, 144, 144),
      thing(benchArt(40, DARK_CORAL), 130, 134, [30, 8]), thing(benchArt(40, DARK_CORAL), 250, 134, [30, 8]),
      thing(counterArt(46, WOOD), 252, 184, [46, 12]), on(label("おかいけい", 6), 252, 177, 184),
    ],
    spots: [
      spot(48, 134, "Order", "ちゅうもん", call),
      spot(190, 152, "Cook", "てっぱん", cook),
      spot(212, 188, "Pay", "レジ", till),
    ],
    update(dt) { t += dt; plate.step(dt); },
    // Not paying is not allowed; with too little money she may come back later and pay.
    leave() {
      if (!owe || game.save.yen < owe) return true;
      say(game, "てんいんさん", ["あ、おかいけいを おねがいします！", "A, okaikei o onegaishimasu!", "Ah, the bill, please!"], staff);
      return false;
    },
  };
  return room;
};

/* ── くしのすけ ── */
const SKEWERS = [
  { ja: "ぶた", romaji: "buta", en: "pork", price: 150 },
  { ja: "えび", romaji: "ebi", en: "prawn", price: 200 },
  { ja: "れんこん", romaji: "renkon", en: "lotus root", price: 120 },
  { ja: "たまご", romaji: "tamago", en: "quail egg", price: 120 },
  { ja: "チーズ", romaji: "chiizu", en: "cheese", price: 150 },
];
const skewer = () => make(10, 22, (g, r) => { r(4, 10, 2, 12, DARK_WOOD); oval(g, 5, 7, 4.5, 7, INK); oval(g, 5, 7, 3.5, 6, "#C97F1E"); r(3, 4, 2, 2, "#FFD98A"); r(6, 8, 1, 2, "#FFD98A"); });
const tray = () => make(48, 18, (_, r) => { box(r, 0, 3, 48, 15, STONE); r(3, 6, 42, 9, "#4B2A20"); r(6, 8, 20, 1, "#A9702C"); });
const kushi = (game: Parameters<RoomMaker>[0]): Room => {
  const chef = person("cook", 96, 96);
  /** Skewers ordered but not eaten, and whether the one in hand has been dipped. */
  let plate: number[] = [], sticks = 0, owe = 0, dipped = false;
  const things = [
    flat(beam(282), 145, 22), flat(menuStrips(176, ["ぶた150", "えび200", "れんこん120", "たまご120", "チーズ150"]), 180, 48),
    flat(label("にどづけ きんし", 8, GOLD), 50, 40),
    thing(counterArt(188, BLUE), 116, 122, [188, 12]), on(tray(), 116, 112, 122), on(make(20, 12, (g, r) => { oval(g, 10, 8, 10, 4, INK); oval(g, 10, 7, 9, 3, WHITE); oval(g, 7, 5, 5, 3, "#FFF3DC"); oval(g, 13, 5, 5, 3, "#F4E4BC"); r(9, 3, 2, 5, "#D8BF88"); }), 180, 110, 122),
    ...[52, 84, 116, 148, 190].map((x) => thing(benchArt(20, WOOD), x, 152, [16, 6])),
    thing(jars(62, [COCOA, DARK_WISTERIA, GOLD]), 180, 82, [62, 8]), thing(jars(36, [CREAM, BLUE]), 30, 84, [36, 8]),
    flat(poster(CREAM, CORAL), 268, 50), thing(barrel(), 272, 92, [18, 8]), thing(standLamp(), 20, 184, [10, 6]), thing(standLamp(), 186, 184, [10, 6]),
    thing(counterArt(46, DARK_WOOD), 250, 176, [46, 12]), on(label("おかいけい", 6), 250, 169, 176),
  ];
  let held = [] as typeof things;
  const show = () => {
    for (const s of held) things.splice(things.indexOf(s), 1);
    held = plate.map((_, i) => on(skewer(), 40 + i * 11, 114, 122));
    for (let i = 0; i < Math.min(sticks, 8); i++) held.push(on(make(2, 12, (_, r) => r(0, 0, 2, 12, "#E8C9A0")), 222 + i * 4, 112, 122));
    things.push(...held);
  };
  const order = () => {
    if (plate.length >= 5) return say(game, "たいしょう", ["さきに たべてや。", "Saki ni tabete ya.", "Eat those first."], chef);
    ask(game, "くしかつ", ["なに あげましょか。", "Nani agemasho ka.", "What shall I fry?"], [
      ...SKEWERS.map((s, i) => reply([`${s.ja} ください。`, `${s.romaji} kudasai.`, `${s.en}, please`], () => { plate.push(i); owe += s.price; show(); game.chime("pickup"); order(); }, yen(s.price))),
      reply(["いじょうです。", "Ijou desu.", "That's all."], () => say(game, "たいしょう", ["はいよ！ あつあつやで。", "Hai yo! Atsuatsu ya de.", "Here you are! Piping hot."], chef)),
    ], );
  };
  const eat = () => {
    if (!plate.length) return say(game, "タマ", ["おさらは からです。ちゅうもん しましょう。", "Osara wa kara desu. Chuumon shimashou.", "The plate is empty. Let's order."]);
    const s = SKEWERS[plate[0]];
    const done = () => { plate.shift(); sticks++; dipped = false; show(); game.chime("good"); say(game, "タマ", [`${s.ja}、おいしい！`, `${s.romaji}, oishii!`, `The ${s.en} is delicious!`]); };
    ask(game, `${s.ja}の くし`, dipped ? ["ソースを つけました。どうしますか。", "Soosu o tsukemashita. Dou shimasu ka.", "You have dipped it. What now?"] : ["ソースは どうしますか。", "Soosu wa dou shimasu ka.", "What about sauce?"], [
      reply(dipped ? ["もう いちど ソースに つける", "mou ichido soosu ni tsukeru", "dip it again"] : ["ソースに つける", "soosu ni tsukeru", "dip it in the sauce"], () => {
        if (!dipped) { dipped = true; game.chime("pickup"); return eat(); }
        game.chime("bad"); say(game, "たいしょう", ["あかん あかん！ にどづけは きんしや！", "Akan akan! Nidozuke wa kinshi ya!", "No, no! No double dipping!"], chef);
      }),
      reply(["キャベツで ソースを かける", "kyabetsu de soosu o kakeru", "spoon sauce over with cabbage"], () => { dipped = true; game.chime("pickup"); eat(); }),
      reply(["たべる", "taberu", "eat it"], done),
    ]);
  };
  const till = () => {
    if (!owe) return say(game, "たいしょう", ["ゆっくりしてってや。", "Yukkuri shitette ya.", "Stay as long as you like."], chef);
    ask(game, "おかいけい", [`くしを かぞえます。ぜんぶで ${owe}えんや。`, `Kushi o kazoemasu. Zenbu de ${owe} en ya.`, `Counting your sticks. ${yen(owe)} in all.`], [reply(["はい、どうぞ。", "Hai, douzo.", "Here you are."], () => { if (!paid(game, owe)) return; owe = 0; plate = []; sticks = 0; show(); say(game, "たいしょう", ["おおきに！", "Ookini!", "Thank you!"], chef); }, yen(owe))]);
  };
  return {
    ja: "くしのすけ", name: "Kushikatsu counter", w: 290, h: 200, floor: ["#857A80", "#7A6F76"], wall: "#F3DCC0",
    people: [chef, person("driver", 52, 150), person("clerk", 190, 150)], things,
    spots: [
      spot(70, 140, "Order", "ちゅうもん", order),
      spot(162, 140, "Eat", "くしかつ", eat),
      spot(250, 188, "Pay", "レジ", till),
    ],
    leave() {
      if (!owe || game.save.yen < owe) return true;
      say(game, "たいしょう", ["ちょっと！ おかいけい まだやで。", "Chotto! Okaikei mada ya de.", "Hey! You haven't paid yet."], chef);
      return false;
    },
  };
};

/* ── わらいぼし げきじょう ── */
const SEATS = [
  { ja: "まえの せき", romaji: "mae no seki", en: "a front seat", price: 1200, y: 134 },
  { ja: "まんなかの せき", romaji: "mannaka no seki", en: "a middle seat", price: 1000, y: 156 },
  { ja: "うしろの せき", romaji: "ushiro no seki", en: "a back seat", price: 800, y: 178 },
];
/** Who speaks (0 the silly one, 1 the sharp one), the line, and whether it calls for a comeback. */
const ACT: [0 | 1, Line, boolean?][] = [
  [1, ["どうも！ わらいぼしコンビです！", "Doumo! Waraiboshi konbi desu!", "Hello! We are the Laughing Star pair!"]],
  [0, ["きのう、すごい ものを みたんや。", "Kinou, sugoi mono o mitan ya.", "I saw something amazing yesterday."]],
  [1, ["なにを みたん？", "Nani o mitan?", "What did you see?"]],
  [0, ["ふとんが ふっとんだ！", "Futon ga futtonda!", "A futon flew off! (futon / futtonda)"], true],
  [0, ["ほんで、ねこが ねころんだ。", "Honde, neko ga nekoronda.", "Then a cat lay down. (neko / nekoronda)"]],
  [1, ["ふつうや！ ねこは よく ねるわ。", "Futsuu ya! Neko wa yoku neru wa.", "That's normal! Cats sleep a lot."]],
  [0, ["アルミかんの うえに ある みかん。", "Arumikan no ue ni aru mikan.", "A tangerine on an aluminium can. (arumikan / aru mikan)"], true],
  [1, ["もう ええわ！ ありがとうございました！", "Mou ee wa! Arigatou gozaimashita!", "That's enough! Thank you very much!"]],
];
const stage = () => make(220, 62, (_, r) => {
  box(r, 0, 46, 220, 16, DARK_WOOD); r(1, 47, 218, 4, WOOD);
  for (const x of [0, 196]) { box(r, x, 0, 24, 48, RED); for (let i = x + 4; i < x + 22; i += 6) r(i, 1, 2, 46, DARK_CORAL); }
  box(r, 0, 0, 220, 8, RED); for (let x = 3; x < 216; x += 10) r(x, 7, 5, 3, GOLD);
  r(109, 26, 2, 20, INK); box(r, 106, 22, 8, 6, STONE);
});
const theatre: RoomMaker = (game) => {
  const boke = person("singer", 122, 106), tsukkomi = person("tanaka", 178, 106), booth = person("clerk", 36, 130);
  const who = [{ name: "ボケ", face: boke }, { name: "ツッコミ", face: tsukkomi }];
  let seat = -1, at = 0, joke = 0;
  const desk = () => {
    if (seat >= 0) return say(game, "うけつけの ひと", ["おせきで おまちください。", "Oseki de omachi kudasai.", "Please wait at your seat."], booth);
    ask(game, "きっぷうりば", ["おせきは どちらに なさいますか。", "Oseki wa dochira ni nasaimasu ka.", "Which seat would you like?"], SEATS.map((s, i) => reply([s.ja, s.romaji, s.en], () => { if (!paid(game, s.price)) return; seat = i; at = 0; joke = 0; say(game, "うけつけの ひと", ["こちら、チケットです。ごゆっくり おたのしみ ください。", "Kochira, chiketto desu. Goyukkuri otanoshimi kudasai.", "Here is your ticket. Enjoy the show."], booth); }, yen(s.price))));
  };
  const show = () => {
    if (at === ACT.length) return ask(game, "おわり", ["おもしろかったですね。どう しますか。", "Omoshirokatta desu ne. Dou shimasu ka.", "That was funny. What will you do?"], [
      reply(["ぱちぱち！ はくしゅ する", "pachi pachi! hakushu suru", "clap"], () => { game.chime("good"); const top = joke === 2; seat = -1; say(game, "ツッコミ", top ? ["ええ ツッコミやったで！ おおきに！", "Ee tsukkomi yatta de! Ookini!", "Great comebacks from you! Thank you!"] : ["おおきに！ また きてや！", "Ookini! Mata kite ya!", "Thank you! Come again!"], tsukkomi); }),
    ]);
    const [by, line, turn] = ACT[at];
    ask(game, who[by].name, line, turn ? [
      reply(["なんでやねん！", "Nande ya nen!", "Why would that be!"], () => { joke++; at++; game.chime("good"); game.toast("どっ！ The whole theatre laughs."); show(); }),
      reply(["そうですね。", "Sou desu ne.", "I see."], () => { at++; game.chime("bad"); game.toast("しーん。 Silence..."); show(); }),
    ] : [reply(["つづき", "tsuzuki", "go on"], () => { at++; show(); }, `${at + 1}/${ACT.length}`)]);
  };
  const sit = (i: number) => () => {
    if (seat < 0) return say(game, "タマ", ["さきに きっぷを かいます。", "Saki ni kippu o kaimasu.", "I'll buy a ticket first."]);
    if (seat !== i) return say(game, "タマ", [`わたしの せきは ${SEATS[seat].ja}です。`, `Watashi no seki wa ${SEATS[seat].romaji} desu.`, `My seat is ${SEATS[seat].en}.`]);
    show();
  };
  const room: Room = {
    ja: "わらいぼし げきじょう", name: "Laughing Star Theatre", w: 300, h: 216, floor: ["#4B4470", "#443E66"], wall: "#7657B8",
    people: [boke, tsukkomi, booth, person("granny", 100, 156), person("student", 224, 134), person("tourist", 198, 178), person("chef", 232, 156)],
    things: [
      flat(poster(CREAM, GOLD), 20, 46), flat(poster(CREAM, CORAL), 280, 46),
      thing(standLamp(), 20, 196, [10, 6]), thing(standLamp(), 280, 196, [10, 6]), thing(standLamp(), 20, 100, [10, 6]), thing(standLamp(), 280, 100, [10, 6]),
      thing(barrel(RED), 272, 134, [18, 8]),
      flat(stage(), 150, 114), thing(make(1, 1, () => {}), 150, 114, [220, 58]),
      flat(label("わらいぼし げきじょう", 8, GOLD), 150, 34),
      thing(counterArt(52, DARK_GOLD), 36, 150, [52, 12]), on(label("きっぷ", 6), 36, 143, 150),
      ...SEATS.flatMap((s) => [thing(benchArt(46, RED), 112, s.y + 8, [46, 6]), thing(benchArt(46, RED), 212, s.y + 8, [46, 6])]),
    ],
    spots: [
      spot(36, 162, "Buy", "きっぷ", desk),
      ...SEATS.map((s, i) => spot(150, s.y, "Sit", s.ja, sit(i), { reach: 10 })),
    ],
  };
  return room;
};

export const foodRooms: Record<string, RoomMaker> = { "old2-tako": tako, "old2-okono": okono, "old2-kushi": kushi, "old2-theatre": theatre };
