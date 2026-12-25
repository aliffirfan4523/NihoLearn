/** Rooms of Salt Cat Bay: the glass studio, the island shrine, the boathouse, the lighthouse and the cats' inn. */
import { BLUE, COCOA, CORAL, CREAM, DARK_CORAL, DARK_WOOD, DEEP_PINK, GOLD, INK, LIGHT_BLUE, LILAC, PINK, RED, STONE, WHITE, WISTERIA, WOOD, label, make, type Draw, type Game, type Room, type RoomMaker } from "../rooms/api";
import { ask, benchArt, box, counterArt, flat, on, oval, paperArt, reply, shuffle, spot, tableArt, thing, vaseArt, windowArt, type Line } from "../rooms/places-kit";
import { beam, flag, paid, person, remember, say, shelves, yen } from "./east3-kit";
import { catArt, fishArt, gateArt, glassArt, type CatCoat } from "./east3-art";

/** A picture that is painted again as time passes. */
function moving(w: number, h: number, paint: (g: CanvasRenderingContext2D, r: Draw, t: number) => void) {
  let t = 0;
  const img = make(w, h, () => {});
  const g = img.getContext("2d")!;
  const r: Draw = (x, y, rw, rh, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), rw, rh); };
  const step = (dt: number) => { t += dt; g.clearRect(0, 0, w, h); paint(g, r, t); };
  step(0);
  return { img, step };
}

/* ── ガラス こうぼう ── */
const SHAPES = [
  { id: "cup", ja: "コップ", romaji: "koppu", en: "a glass" },
  { id: "bell", ja: "ふうりん", romaji: "fuurin", en: "a wind chime" },
  { id: "fish", ja: "さかなの かざり", romaji: "sakana no kazari", en: "a glass fish" },
] as const;
const TINTS: { ja: string; romaji: string; en: string; colour: string }[] = [
  { ja: "あおい", romaji: "aoi", en: "blue", colour: LIGHT_BLUE }, { ja: "あかい", romaji: "akai", en: "red", colour: CORAL }, { ja: "きいろい", romaji: "kiiroi", en: "yellow", colour: GOLD },
];
const GLASS = 900;

const glass: RoomMaker = (game) => {
  const nami = person("nami", 62, 108);
  /** 0 choose, 1 heat, 2 blow, 3 shape, 4 cool, 5 ready. */
  let step = 0, puffs = 0, cool = 0;
  let shape: (typeof SHAPES)[number] = SHAPES[0], tint = TINTS[0];
  const furnace = moving(56, 60, (g, r, t) => {
    box(r, 0, 6, 56, 54, "#A04F3C"); for (let y = 12; y < 58; y += 7) r(1, y, 54, 1, COCOA); r(20, 0, 16, 7, INK); r(22, 1, 12, 6, STONE);
    // The mouth glows hotter and cooler in turn.
    const hot = Math.sin(t * 2.2) > 0.4;
    oval(g, 28, 32, 16, 15, INK); oval(g, 28, 32, 14, 13, hot ? GOLD : DARK_CORAL); oval(g, 28, 34, 8, 7, hot ? "#FFF3DC" : CORAL);
  });
  let glow = 0;
  const hot = () => Math.sin(glow * 2.2) > 0.4;
  const counter = () => {
    if (step > 0 && step < 5) return say(game, "なみさん", ["つづきを つくりましょう。", "Tsuzuki o tsukurimashou.", "Let's finish the one you started: furnace, then blowing bench, then cooling shelf."], nami);
    if (step === 5) return say(game, "なみさん", ["できましたよ。たなから どうぞ。", "Dekimashita yo. Tana kara douzo.", "It's ready. Please take it from the cooling shelf."], nami);
    ask(game, "ガラス こうぼう", ["なにを つくって みますか。ひとつ きゅうひゃくえんです。", "Nani o tsukutte mimasu ka. Hitotsu kyuuhyaku en desu.", "What would you like to try making? It is ¥900 each."],
      SHAPES.map((s) => ({ ...reply([s.ja, s.romaji, s.en], () => ask(game, "いろ", ["なにいろに しますか。", "Nani iro ni shimasu ka.", "What colour would you like?"],
        TINTS.map((c) => reply([`${c.ja} ${s.ja}`, `${c.romaji} ${s.romaji}`, `${c.en}: ${s.en}`], () => {
          if (!paid(game, GLASS)) return;
          shape = s; tint = c; step = 1; puffs = 0;
          say(game, "なみさん", ["ろが まっかに なったら、ガラスを あたためて ください。", "Ro ga makka ni nattara, garasu o atatamete kudasai.", "When the furnace burns bright, warm the glass."], nami);
        }))), yen(GLASS)) })));
  };
  const heat = () => {
    if (step !== 1) return say(game, "タマ", ["あついです。さわらないで おきましょう。", "Atsui desu. Sawaranaide okimashou.", "It is hot. Best not to touch it now."]);
    ask(game, "ろ", ["いまだと おもったら、いれて ください。", "Ima da to omottara, irete kudasai.", "Put it in when you think the fire is bright."], [
      reply(["いれる！", "ireru!", "in it goes"], () => {
        if (!hot()) { game.chime("bad"); return say(game, "なみさん", ["まだ ひが よわいです。もう いちど。", "Mada hi ga yowai desu. Mou ichido.", "The fire was low just then. Try again when it is bright."], nami); }
        step = 2; game.chime("good");
        say(game, "なみさん", ["いいですね。つぎは ふきます。", "Ii desu ne. Tsugi wa fukimasu.", "Good. Next you blow, at the bench."], nami);
      }),
    ]);
  };
  const blow = () => {
    if (step === 2) return ask(game, "ふく", [`そっと さんかい ふきます。`, "Sotto sankai fukimasu.", `Blow gently three times. (${puffs}/3)`], [
      reply(["そっと ふく", "sotto fuku", "blow gently"], () => { puffs++; game.chime("pickup"); if (puffs < 3) return blow(); step = 3; blow(); }),
      reply(["つよく ふく", "tsuyoku fuku", "blow hard"], () => { step = 1; puffs = 0; game.chime("bad"); say(game, "なみさん", ["あ、つよすぎます。もう いちど あたためましょう。", "A, tsuyosugimasu. Mou ichido atatamemashou.", "Too hard. Let's warm it again."], nami); }),
    ]);
    if (step === 3) return ask(game, "かたち", ["かたちを ととのえます。どうしますか。", "Katachi o totonoemasu. Dou shimasu ka.", "Shape it. What do you do?"], [
      reply(["ぼうを まわす", "bou o mawasu", "keep the rod turning"], () => { step = 4; cool = 0; game.chime("good"); say(game, "なみさん", ["じょうずです。たなで ゆっくり ひやします。", "Jouzu desu. Tana de yukkuri hiyashimasu.", "Well done. It cools slowly on the shelf."], nami); }),
      reply(["ぼうを とめる", "bou o tomeru", "hold the rod still"], () => { game.chime("bad"); say(game, "なみさん", ["とめると まがりますよ。まわして ください。", "Tomeru to magarimasu yo. Mawashite kudasai.", "If you stop, it sags. Keep it turning."], nami); }),
    ]);
    say(game, "タマ", step === 1 ? ["さきに ろで あたためます。", "Saki ni ro de atatamemasu.", "First the glass needs the furnace."] : ["ながい ぼうが あります。", "Nagai bou ga arimasu.", "A long blowing pipe."]);
  };
  const shelf = () => {
    if (step === 4) return say(game, "なみさん", ["まだ あついです。すこし まちましょう。", "Mada atsui desu. Sukoshi machimashou.", "Still hot. Let's wait a little."], nami);
    if (step !== 5) return say(game, "タマ", ["きれいな ガラスが ならんで います。", "Kirei na garasu ga narande imasu.", "Pretty glass things stand in a row."]);
    const id = `${tint.ja} ${shape.ja}`;
    game.item(id, { ja: id, romaji: `${tint.romaji} ${shape.romaji}`, en: `${shape.en} (${tint.en})`, icon: glassArt(tint.colour, shape.id) });
    game.give(id); step = 0; game.chime("good");
    say(game, "タマ", [`${id}が できました！`, `${tint.romaji} ${shape.romaji} ga dekimashita!`, `I made it: ${shape.en}, ${tint.en}.`]);
  };
  const room: Room = {
    ja: "ガラス こうぼう", name: "Glass studio", w: 288, h: 204, floor: ["#B8ADB0", "#ADA1A5"], wall: "#C86A52",
    people: [nami],
    things: [
      flat(beam(280), 144, 22),
      flat(shelves(84, (r) => { for (let i = 0; i < 7; i++) for (const y of [8, 25]) { const c = [PINK, GOLD, LIGHT_BLUE, WISTERIA, CORAL][(i + y) % 5]; box(r, 5 + i * 11, y, 7, 11, c); r(7 + i * 11, y + 2, 1, 5, WHITE); } }), 52, 58),
      flat(label("ガラス こうぼう", 8), 144, 36),
      thing(furnace.img, 228, 92, [56, 18]),
      thing(counterArt(62, "#4F7BD9"), 62, 130, [62, 14]), on(glassArt(LIGHT_BLUE, "cup"), 48, 117, 130), on(glassArt(CORAL, "fish"), 74, 117, 130),
      thing(tableArt(56, 24), 228, 160, [56, 16]), on(make(44, 6, (g_, r) => { r(0, 2, 36, 2, STONE); r(0, 2, 6, 2, DARK_WOOD); oval(g_, 39, 3, 4, 3, CORAL); }), 228, 150, 160),
      thing(shelves(50, (r) => { for (let i = 0; i < 4; i++) box(r, 5 + i * 11, 9, 7, 10, [LIGHT_BLUE, CORAL, GOLD, WISTERIA][i]); }), 60, 188, [50, 12]),
    ],
    spots: [
      spot(62, 142, "Buy", "うけつけ", counter),
      spot(228, 104, "Use", "ろ", heat),
      spot(228, 174, "Use", "ふく", blow),
      spot(100, 182, "Look", "たな", shelf),
    ],
    update(dt) {
      glow += dt; furnace.step(dt);
      if (step === 4 && (cool += dt) > 5) { step = 5; game.toast("ひえました。 Your glass has cooled."); }
    },
  };
  return room;
};

/* ── ねこしま じんじゃ ── */
const SEA_FORTUNES: Line[] = [
  ["だいきち。いい ことが たくさん あります。", "Daikichi. Ii koto ga takusan arimasu.", "Great luck. Many good things."],
  ["ちゅうきち。あたらしい ともだちが できます。", "Chuukichi. Atarashii tomodachi ga dekimasu.", "Middle luck. You will make a new friend."],
  ["しょうきち。ゆっくり あるきましょう。", "Shoukichi. Yukkuri arukimashou.", "A little luck. Walk slowly."],
  ["きち。まいにち べんきょうすると いいです。", "Kichi. Mainichi benkyou suru to ii desu.", "Luck. It is good to study every day."],
];
const taiArt = (c: string) => make(14, 10, (g, r) => { oval(g, 6, 5, 6, 4.5, INK); oval(g, 6, 5, 5, 3.5, c); r(10, 1, 4, 8, INK); r(10, 2, 3, 6, c); r(3, 3, 1, 2, INK); r(1, 0, 2, 3, WHITE); });

const island: RoomMaker = (game) => {
  const miko = person("miko", 68, 108);
  const box_ = make(60, 34, (_, r) => { box(r, 0, 8, 60, 26, "#8F6A4A"); r(2, 10, 56, 6, COCOA); });
  const g = box_.getContext("2d")!;
  for (let i = 0; i < 9; i++) g.drawImage(taiArt(i % 2 ? CORAL : PINK), 3 + (i % 5) * 10 + (i > 4 ? 5 : 0), i > 4 ? 8 : 2);
  const fishFortune = () => ask(game, "たいみくじ", ["つりざおで たいを つって ください。にひゃくえんです。", "Tsurizao de tai o tsutte kudasai. Nihyaku en desu.", "Hook a sea bream with the little rod. It is ¥200."], [
    ...([["あかい たいを つる", "akai tai o tsuru", "hook a red one"], ["ピンクの たいを つる", "pinku no tai o tsuru", "hook a pink one"]] as Line[]).map((w) => reply(w, () => {
      if (!paid(game, 200)) return;
      const got = SEA_FORTUNES[Math.floor(Math.random() * SEA_FORTUNES.length)];
      ask(game, "たい", ["たいの なかに かみが あります。", "Tai no naka ni kami ga arimasu.", "There is a paper inside the fish."], [
        reply(["ひらく", "hiraku", "open it"], () => { game.chime("good"); say(game, "おみくじ", got); }),
      ]);
    }, yen(200))),
  ]);
  const wish = () => ask(game, "かいがら", ["かいがらに ねがいを かきます。ひゃくえんです。", "Kaigara ni negai o kakimasu. Hyaku en desu.", "Write a wish on a shell. It is ¥100."], ([
    ["うみが しずかで ありますように", "umi ga shizuka de arimasu you ni", "may the sea stay calm"],
    ["ねこが げんきで いますように", "neko ga genki de imasu you ni", "may the cats stay well"],
    ["また ここに こられますように", "mata koko ni koraremasu you ni", "may I come here again"],
  ] as Line[]).map((w) => reply(w, () => {
    if (!paid(game, 100)) return;
    remember(game, "shells", flag(game, "shells", 0) + 1); drawShells(); game.chime("good");
    say(game, "タマ", [`${w[0]}。`, `${w[1]}.`, `${w[2]}.`]);
  }, yen(100))));
  const shells = make(64, 28, () => {});
  const drawShells = () => {
    const s = shells.getContext("2d")!;
    s.fillStyle = DARK_WOOD; s.fillRect(0, 6, 64, 2); s.fillRect(0, 18, 64, 2); s.fillRect(3, 0, 3, 28); s.fillRect(58, 0, 3, 28);
    for (let i = 0; i < Math.min(14, 5 + flag(game, "shells", 0)); i++) oval(s, 10 + (i % 7) * 7.5, i < 7 ? 11 : 23, 3.4, 3.4, i % 3 ? WHITE : PINK);
  };
  drawShells();
  const bell = () => ask(game, "すず", ["おまいりを しますか。", "Omairi o shimasu ka.", "Will you pray?"], [
    reply(["すずを ならす", "suzu o narasu", "ring the bell"], () => { game.chime("bell"); say(game, "タマ", ["からん、からん。", "Karan, karan.", "Jingle, jingle."]); }),
    reply(["てを あわせる", "te o awaseru", "put your hands together"], () => say(game, "みこ", ["しまの ねこは うみの ともだちです。", "Shima no neko wa umi no tomodachi desu.", "The island's cats are friends of the sea."], miko)),
  ]);
  const altar = make(70, 62, (g_, r) => {
    box(r, 6, 20, 58, 42, "#8F6A4A"); box(r, 20, 28, 30, 34, COCOA); r(34, 29, 2, 32, GOLD);
    for (let y = 0; y < 18; y++) { const w = 40 + y * 1.7; r(35 - w / 2, 4 + y, w, 1, y % 4 === 3 ? DARK_CORAL : CORAL); }
    box(r, 20, 0, 30, 6, GOLD); r(12, 24, 46, 2, "#E8C9A0"); for (const x of [16, 28, 42, 52]) r(x, 26, 3, 5, WHITE);
    r(34, 6, 2, 22, RED); oval(g_, 35, 30, 4, 4, INK); oval(g_, 35, 30, 3, 3, GOLD);
  });
  const room: Room = {
    ja: "ねこしま じんじゃ", name: "Cat Island Shrine", w: 264, h: 192, floor: ["#FFE3B8", "#F7D6A6"], wall: "#9DB9F2",
    people: [miko],
    things: [
      flat(make(256, 38, (g_, r) => { r(0, 24, 256, 14, BLUE); for (let x = 6; x < 250; x += 24) r(x, 29 + (x % 3) * 2, 10, 1, WHITE); oval(g_, 40, 10, 14, 5, WHITE); oval(g_, 214, 12, 18, 6, WHITE); }), 132, 49),
      flat(gateArt(), 40, 50), thing(altar, 132, 78, [58, 20]),
      thing(catArt("shiro"), 90, 80, [14, 6]), thing(catArt("kuro"), 176, 80, [14, 6]),
      thing(box_, 206, 130, [60, 16]), on(label("たいみくじ", 7), 206, 141, 130),
      thing(shells, 58, 172, [64, 8]),
      thing(vaseArt(), 236, 182, [14, 8]), thing(catArt("mike", true), 154, 180, [16, 6]),
    ],
    spots: [
      spot(206, 146, "Use", "たいみくじ", fishFortune),
      spot(58, 184, "Use", "かいがら", wish),
      spot(132, 92, "Use", "すず", bell),
    ],
  };
  return room;
};

/* ── ふなごや ── */
const CATCH = [
  { id: "いわし", romaji: "iwashi", en: "a sardine", sell: 150, colour: "#C6D8F8", w: 16 },
  { id: "あじ", romaji: "aji", en: "a horse mackerel", sell: 250, colour: STONE, w: 18 },
  { id: "たい", romaji: "tai", en: "a sea bream", sell: 600, colour: CORAL, w: 20 },
];
const BAITS: Line[] = [["えび", "ebi", "a little shrimp"], ["パン", "pan", "a crumb of bread"]];

const boat: RoomMaker = (game) => {
  const fisher = person("fisher", 222, 112);
  for (const f of CATCH) game.item(f.id, { ja: f.id, romaji: f.romaji, en: f.en, icon: fishArt(f.colour, f.w) });
  /** 0 nothing out, 1 waiting, 2 a bite. */
  let line = 0, wait = 0, bait = BAITS[0];
  const water = moving(150, 56, (g, r, t) => {
    box(r, 0, 0, 150, 56, DARK_WOOD); r(3, 3, 144, 50, BLUE); r(3, 3, 144, 6, LIGHT_BLUE);
    for (let i = 0; i < 9; i++) r(8 + ((i * 31 + t * 7) % 130), 12 + ((i * 13) % 36), 7, 1, LIGHT_BLUE);
    for (let i = 0; i < 3; i++) { const x = 20 + ((t * (8 + i * 3) + i * 47) % 108), y = 22 + i * 10; oval(g, x, y, 6, 2.5, "rgba(42,28,24,.4)"); r(x - 9, y - 2, 3, 4, "rgba(42,28,24,.4)"); }
    if (line) {
      const bob = line === 2 ? 4 + Math.sin(t * 30) * 2 : Math.sin(t * 3);
      r(75, 28, 1, 28, WHITE); r(72, 22 + bob, 7, 4, RED); r(72, 26 + bob, 7, 3, WHITE);
      if (line === 2) { r(84, 12, 3, 9, GOLD); r(84, 23, 3, 3, GOLD); }
    }
  });
  const rod = () => {
    if (line === 2) {
      return ask(game, "つり", ["うきが しずみました！", "Uki ga shizumimashita!", "The float went under!"], [
        reply(["ひく！", "hiku!", "pull"], () => {
          if (line !== 2) return say(game, "タマ", ["にげました。", "Nigemashita.", "It got away."]);
          const luck = Math.random(), f = luck < (bait === BAITS[0] ? 0.25 : 0.1) ? CATCH[2] : luck < 0.6 ? CATCH[1] : CATCH[0];
          line = 0; game.give(f.id); game.chime("good");
          say(game, "タマ", [`${f.id}が つれました！`, `${f.romaji} ga tsuremashita!`, `I caught ${f.en}.`]);
        }),
      ]);
    }
    if (line === 1) return say(game, "りょうしさん", ["しずかに まちましょう。", "Shizuka ni machimashou.", "Let's wait quietly."], fisher);
    ask(game, "つり", ["えさは どれに しますか。", "Esa wa dore ni shimasu ka.", "Which bait? (Fishing is free.)"], BAITS.map((b) => reply(b, () => {
      bait = b; line = 1; wait = 2 + Math.random() * 3; game.closeMenu(); game.toast("うきを みて ください。 Watch the float.");
    })));
  };
  const sell = () => {
    const rows = CATCH.filter((f) => game.save.bag[f.id]).map((f) => ({
      ...reply([`${f.id}を うる`, `${f.romaji} o uru`, `sell ${f.en}`], () => { if (!game.take(f.id)) return; game.earn(f.sell); game.chime("coin"); sell(); }, yen(f.sell)),
      icon: fishArt(f.colour, f.w),
    }));
    if (!rows.length) return say(game, "りょうしさん", ["さかなが つれたら、かいとりますよ。ねこに あげても いいですよ。", "Sakana ga tsuretara, kaitorimasu yo. Neko ni agete mo ii desu yo.", "If you catch a fish, I will buy it. You can give it to a cat too."], fisher);
    ask(game, "さかなを うる", ["どれを うりますか。", "Dore o urimasu ka.", "Which will you sell?"], rows);
  };
  const room: Room = {
    ja: "ふなごや", name: "Boathouse", w: 280, h: 200, floor: ["#A87F56", "#9C744D"], wall: "#6E4636",
    people: [fisher],
    things: [
      flat(beam(272), 140, 22),
      flat(make(80, 36, (g, r) => { box(r, 0, 0, 80, 36, DARK_WOOD); r(3, 3, 74, 30, "#DCEBFF"); r(3, 20, 74, 13, BLUE); oval(g, 62, 10, 6, 6, CORAL); r(14, 16, 20, 4, COCOA); r(22, 6, 2, 10, COCOA); }), 56, 48),
      flat(make(50, 34, (_, r) => { for (let i = 0; i < 4; i++) { r(4 + i * 12, 0, 2, 32, "#C9A06E"); r(3 + i * 12, 24, 4, 8, DARK_WOOD); } r(0, 6, 50, 2, INK); }), 232, 48),
      thing(water.img, 96, 112, [150, 52]),
      flat(make(54, 40, (g, r) => { r(0, 0, 54, 2, DARK_WOOD); for (let i = 0; i < 9; i++) for (let k = 0; k < 5; k++) { r(3 + i * 6, 2 + k * 6, 1, 6, "#E8C9A0"); r(3 + i * 6, 7 + k * 6, 6, 1, "#E8C9A0"); } for (const x of [8, 26, 44]) { oval(g, x, 34, 4, 4, INK); oval(g, x, 34, 3, 3, CORAL); } }), 160, 50),
      thing(make(26, 30, (g, r) => { box(r, 4, 6, 18, 24, WOOD); r(5, 12, 16, 2, INK); r(5, 23, 16, 2, INK); oval(g, 13, 6, 9, 3, INK); oval(g, 13, 6, 8, 2, BLUE); }), 160, 178, [24, 12]),
      flat(make(40, 24, (g, r) => { oval(g, 14, 12, 12, 11, INK); oval(g, 14, 12, 11, 10, "#E8C9A0"); oval(g, 14, 12, 6, 5, INK); oval(g, 14, 12, 5, 4, "#9C744D"); r(26, 8, 12, 3, "#E8C9A0"); }), 96, 160),
      thing(make(44, 40, (g, r) => { oval(g, 22, 20, 20, 8, INK); oval(g, 22, 19, 18, 6, WOOD); r(6, 26, 4, 12, DARK_WOOD); r(34, 26, 4, 12, DARK_WOOD); }), 40, 182, [40, 10]),
      thing(counterArt(52, "#4F7BD9"), 222, 130, [52, 14]), on(fishArt("#C6D8F8"), 210, 116, 130), on(fishArt(STONE), 234, 116, 130),
      thing(make(30, 22, (_, r) => { box(r, 0, 4, 30, 18, WOOD); r(1, 10, 28, 1, DARK_WOOD); r(3, 0, 24, 5, "#C6D8F8"); r(3, 0, 24, 1, INK); }), 250, 184, [30, 12]),
    ],
    spots: [
      spot(96, 126, "Use", "つりざお", rod),
      spot(222, 144, "Talk", "りょうしさん", sell),
    ],
    update(dt) {
      water.step(dt);
      if (!line) return;
      wait -= dt;
      if (wait > 0) return;
      // A bite lasts a few seconds, then the fish is gone.
      if (line === 1) { line = 2; wait = 3.5; game.chime("bell"); game.toast("あ！ ひいて います！ A bite!"); }
      else { line = 0; game.toast("にげました。 It got away."); }
    },
  };
  return room;
};

/* ── とうだい ── */
const FLOORS: [string, string, string][] = [["いっかい", "ikkai", "the first floor"], ["にかい", "nikai", "the second floor"], ["さんがい", "sangai", "the third floor"]];
const VIEWS: [Line, Line, string][] = [
  [["きた", "kita", "north"], ["おかと あかい とりいが みえます。", "Oka to akai torii ga miemasu.", "You can see the hill and the red gates."], "hill"],
  [["みなみ", "minami", "south"], ["ひろい うみです。ふねが みえます。", "Hiroi umi desu. Fune ga miemasu.", "The wide sea. You can see a boat."], "sea"],
  [["にし", "nishi", "west"], ["ねこしまの じんじゃが みえます。", "Nekoshima no jinja ga miemasu.", "You can see the shrine on Cat Island."], "isle"],
  [["ひがし", "higashi", "east"], ["あさは、こちらから たいようが でます。", "Asa wa, kochira kara taiyou ga demasu.", "In the morning the sun rises from this side."], "sun"],
];

const light: RoomMaker = (game) => {
  let floor = 0, view = "sea", lit = false;
  const scene = moving(128, 72, (g, r, t) => {
    box(r, 0, 0, 128, 72, DARK_WOOD); r(3, 3, 122, 66, lit ? "#4A3C9C" : "#DCEBFF"); r(3, 40, 122, 29, lit ? "#2F4E9C" : BLUE);
    for (let i = 0; i < 10; i++) r(8 + ((i * 29 + t * 6) % 110), 46 + ((i * 11) % 20), 6, 1, LIGHT_BLUE);
    if (view === "hill") { oval(g, 64, 42, 50, 18, LILAC); for (let i = 0; i < 6; i++) { r(44 + i * 7, 30 - i, 7, 2, RED); r(45 + i * 7, 32 - i, 1, 6, RED); r(49 + i * 7, 32 - i, 1, 6, RED); } }
    if (view === "isle") { oval(g, 60, 46, 30, 9, STONE); r(50, 30, 20, 14, CREAM); r(46, 26, 28, 5, CORAL); r(88, 34, 3, 14, RED); r(102, 34, 3, 14, RED); r(84, 33, 25, 3, RED); }
    if (view === "sea") { const x = 20 + ((t * 5) % 80); r(x, 42, 22, 5, COCOA); r(x + 10, 24, 1, 18, INK); r(x + 11, 26, 9, 13, WHITE); }
    if (view === "sun") { oval(g, 64, 38, 14, 14, CORAL); r(3, 40, 122, 3, GOLD); for (let y = 44; y < 66; y += 5) r(52 + (y % 3) * 3, y, 20, 1, GOLD); }
    r(43, 3, 2, 66, DARK_WOOD); r(83, 3, 2, 66, DARK_WOOD);
  });
  const lamp = moving(60, 62, (g, r, t) => {
    if (lit) { const a = t * 1.6, w = Math.cos(a) * 30; g.fillStyle = "rgba(255,217,138,.55)"; g.beginPath(); g.moveTo(30, 22); g.lineTo(30 + w, 8); g.lineTo(30 + w, 36); g.fill(); }
    box(r, 18, 6, 24, 6, RED); box(r, 20, 11, 20, 24, lit ? GOLD : "#DCEBFF"); r(25, 14, 10, 18, lit ? CREAM : STONE); for (let y = 16; y < 32; y += 4) r(21, y, 18, 1, WHITE);
    box(r, 14, 34, 32, 7, INK); box(r, 22, 40, 16, 22, STONE);
  });
  function stairs() {
    if (floor >= 3) return say(game, "タマ", ["ここが いちばん うえです。", "Koko ga ichiban ue desu.", "This is the very top."]);
    const next = FLOORS[floor];
    ask(game, "かいだん", ["つぎは なんかいですか。", "Tsugi wa nankai desu ka.", `You are climbing. Which floor comes next? (${floor}/3)`], shuffle(FLOORS).map((f) => reply(f, () => {
      if (f !== next) { game.chime("bad"); return say(game, "かんばん", ["ちがいます。かぞえて みましょう。", "Chigaimasu. Kazoete mimashou.", "No. Count up: ikkai, nikai, sangai."]); }
      floor++; game.chime("pickup"); game.speak(f[0]);
      if (floor < 3) return stairs();
      say(game, "タマ", ["うえに つきました！ まどから そとが みえます。", "Ue ni tsukimashita! Mado kara soto ga miemasu.", "I reached the top! I can see out of the window."]);
    })));
  }
  const notYet = () => { if (floor >= 3) return false; say(game, "タマ", ["さきに かいだんを のぼりましょう。", "Saki ni kaidan o noborimashou.", "I should climb the stairs first."]); return true; };
  const look = () => {
    if (notYet()) return;
    ask(game, "ぼうえんきょう", ["どちらを みますか。", "Dochira o mimasu ka.", "Which way will you look?"], VIEWS.map(([way, seen, id]) => reply(way, () => { view = id; say(game, way[0], seen); })));
  };
  const turn = () => {
    if (notYet()) return;
    ask(game, "あかり", lit ? ["あかりを けしますか。", "Akari o keshimasu ka.", "Turn the lamp off?"] : ["あかりを つけますか。", "Akari o tsukemasu ka.", "Turn the lamp on?"], [
      reply(lit ? ["けす", "kesu", "turn it off"] : ["つける", "tsukeru", "turn it on"], () => {
        lit = !lit; game.chime("good");
        say(game, "タマ", lit ? ["ひかりが うみを てらします。", "Hikari ga umi o terashimasu.", "The beam lights up the sea."] : ["あかりを けしました。", "Akari o keshimashita.", "I turned the lamp off."]);
      }),
    ]);
  };
  const room: Room = {
    ja: "とうだい", name: "Lighthouse", w: 240, h: 204, floor: ["#E4D5CA", "#D8C5B8"], wall: "#FFFFFF",
    people: [],
    things: [
      flat(make(232, 8, (_, r) => r(0, 0, 232, 8, RED)), 120, 12),
      flat(scene.img, 120, 80), flat(label("まど", 7), 120, 92),
      thing(lamp.img, 120, 144, [34, 14]),
      thing(make(46, 70, (_, r) => { for (let i = 0; i < 8; i++) box(r, i * 3, 62 - i * 8, 26, 9, i % 2 ? STONE : "#A39699"); r(3, 0, 2, 56, INK); }), 34, 160, [46, 28]),
      thing(make(20, 34, (_, r) => { box(r, 2, 4, 16, 8, DARK_WOOD); r(0, 5, 4, 6, INK); r(9, 12, 2, 12, INK); r(5, 22, 2, 12, DARK_WOOD); r(13, 22, 2, 12, DARK_WOOD); r(15, 6, 2, 4, GOLD); }), 196, 118, [20, 10]),
      thing(benchArt(36, "#9DB9F2"), 196, 176, [36, 10]),
    ],
    spots: [
      spot(36, 174, "Use", "かいだん", stairs),
      spot(196, 132, "Look", "ぼうえんきょう", look),
      spot(120, 158, "Use", "あかり", turn),
    ],
    update(dt) { scene.step(dt); lamp.step(dt); },
  };
  return room;
};

/* ── ねこの やど ── */
const CATS: { coat: CatCoat; name: Line; x: number; y: number; asleep?: boolean }[] = [
  { coat: "mike", name: ["みけ", "Mike", "a calico"], x: 62, y: 96 },
  { coat: "kuro", name: ["くろ", "Kuro", "a black cat"], x: 140, y: 82 },
  { coat: "shiro", name: ["しろ", "Shiro", "a white cat"], x: 218, y: 98, asleep: true },
  { coat: "tora", name: ["とら", "Tora", "a tabby"], x: 86, y: 154 },
  { coat: "hai", name: ["はい", "Hai", "a grey cat"], x: 196, y: 150 },
];
const NIBOSHI = "にぼし";
const HIKI: Line[] = [["さんびき", "sanbiki", "three"], ["ごひき", "gohiki", "five"], ["ろっぴき", "roppiki", "six"]];

const cats: RoomMaker = (game) => {
  const granny = person("granny", 38, 140);
  game.item(NIBOSHI, { ja: NIBOSHI, romaji: "niboshi", en: "a little dried fish", icon: fishArt(STONE, 14) });
  const fedBy = new Set<CatCoat>();
  const meet = (c: (typeof CATS)[number]) => {
    const food = [NIBOSHI, ...CATCH.map((f) => f.id)].filter((id) => game.save.bag[id]);
    ask(game, c.name[0], c.asleep ? ["ねこは ねて います。", "Neko wa nete imasu.", "The cat is asleep."] : ["にゃあ。", "Nyaa.", "Meow."], [
      reply(["なでる", "naderu", "pet it"], () => say(game, c.name[0], c.asleep ? ["すう、すう。", "Suu, suu.", "Snore, snore. (Better let it sleep.)"] : ["ごろごろ。", "Gorogoro.", "Purr, purr."])),
      reply(["なまえを きく", "namae o kiku", "ask its name"], () => say(game, "おばあさん", [`この ねこは「${c.name[0]}」です。`, `Kono neko wa "${c.name[1]}" desu.`, `This one is called ${c.name[1]}, ${c.name[2]}.`], granny)),
      ...food.map((id) => reply([`${id}を あげる`, `${id === NIBOSHI ? "niboshi" : CATCH.find((f) => f.id === id)!.romaji} o ageru`, "give it food"], () => {
        if (fedBy.has(c.coat)) return say(game, c.name[0], ["ぷい。", "Pui.", "It turns its head away. It has eaten already."]);
        if (!game.take(id)) return;
        fedBy.add(c.coat); game.chime("good");
        say(game, c.name[0], ["にゃあ！ おいしい！", "Nyaa! Oishii!", "Meow! Tasty!"]);
      })),
    ]);
  };
  const desk = () => ask(game, "おばあさん", ["いらっしゃい。ゆっくり して いってね。", "Irasshai. Yukkuri shite itte ne.", "Welcome. Make yourself at home."], [
    reply(["にぼしを ください", "niboshi o kudasai", "some dried fish, please (3)"], () => { if (!paid(game, 100)) return; game.give(NIBOSHI, 3); say(game, "おばあさん", ["はい、さんびきです。", "Hai, sanbiki desu.", "Here, three of them."], granny); }, yen(100)),
    reply(["ねこの クイズ", "neko no kuizu", "the cat quiz"], () => ask(game, "クイズ", ["この へやに ねこは なんびき いますか。", "Kono heya ni neko wa nanbiki imasu ka.", "How many cats are in this room? (Count everyone on four paws, but not yourself.)"], HIKI.map((h) => reply(h, () => {
      if (h !== HIKI[1]) { game.chime("bad"); return say(game, "おばあさん", ["もう いちど かぞえて ください。", "Mou ichido kazoete kudasai.", "Please count again."], granny); }
      game.chime("good");
      if (flag(game, "catQuiz", false)) return say(game, "おばあさん", ["そうです。ごひきです。", "Sou desu. Gohiki desu.", "That's right, five."], granny);
      remember(game, "catQuiz", true); game.earn(200);
      say(game, "おばあさん", ["せいかい！ ごほうびに にひゃくえん どうぞ。", "Seikai! Gohoubi ni nihyaku en douzo.", "Correct! Here is ¥200 as a reward."], granny);
    })))),
  ]);
  const room: Room = {
    ja: "ねこの やど", name: "Cats' inn", w: 272, h: 200, floor: ["#D9B36E", "#CFA862"], wall: "#FFF0E0",
    people: [granny],
    things: [
      flat(beam(264), 136, 22), flat(windowArt(42, 30), 60, 50), flat(windowArt(42, 30), 212, 50),
      flat(label("ねこの やど", 9, CREAM), 136, 40),
      flat(make(120, 54, (g, r) => { oval(g, 60, 27, 60, 27, "#D63A4F"); oval(g, 60, 27, 52, 22, "#FF7F5C"); oval(g, 60, 27, 30, 13, CREAM); r(58, 25, 4, 4, COCOA); }), 140, 156),
      ...CATS.map((c) => thing(catArt(c.coat, c.asleep), c.x, c.y, [16, 6])),
      thing(make(34, 58, (_, r) => { r(15, 6, 4, 52, "#C9A06E"); for (const [x, y] of [[0, 6], [10, 26], [2, 48]]) box(r, x, y, 24, 7, DEEP_PINK); }), 250, 134, [34, 12]),
      thing(tableArt(44, 22), 38, 172, [44, 14]), on(fishArt(STONE, 14), 30, 162, 172), on(fishArt(STONE, 14), 46, 163, 172), on(paperArt(12, 8), 40, 156, 172),
      thing(make(40, 20, (g, r) => { box(r, 0, 4, 40, 16, WOOD); oval(g, 20, 8, 14, 5, "#DCCEFC"); r(10, 7, 20, 1, WHITE); }), 236, 184, [40, 12]),
    ],
    spots: [
      ...CATS.map((c) => spot(c.x, c.y + 12, "Pet", c.name[0], () => meet(c), { reach: 12 })),
      spot(56, 144, "Talk", "おばあさん", desk),
    ],
  };
  return room;
};

export const bayRooms: Record<string, RoomMaker> = { "east3-glass": glass, "east3-island": island, "east3-boat": boat, "east3-light": light, "east3-cats": cats };
