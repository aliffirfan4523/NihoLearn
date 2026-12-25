/** Rooms of the hill temple and the pond: the main hall, the stamp office, the copying hall and the golden pavilion. */
import { BLUE, COCOA, CORAL, CREAM, DARK_CORAL, DARK_GOLD, DARK_WOOD, GOLD, INK, LIGHT_BLUE, LILAC, PINK, RED, STONE, WHITE, WOOD, actor, art, label, make, type Game, type Room, type RoomMaker } from "../rooms/api";
import { ask, benchArt, box, counterArt, flat, floorMat, inOrder, on, oval, pages, paperArt, reply, spot, thing, vaseArt, wall, windowArt, type Line } from "../rooms/places-kit";
import { tree } from "@/lib/street/scenery";
import { andon, cushion, flag, lowTable, paid, remember, say, scroll, shoji, umbrella, yen } from "./old1-kit";
import { basin, burner, monk, pavilion } from "./old1-art";

const no = (game: Game) => reply(["またにします。", "mata ni shimasu", "Maybe later."], () => game.closeMenu());

/* ── くれないでら ほんどう: wash, incense, coin, gong, pray ── */
const hondo: RoomMaker = (game) => {
  const priest = { img: monk(), x: 232, y: 112 };
  let washed = false, incense = false;
  const smoke = burner();
  function wash() {
    inOrder(game, "てみず", [
      ["ひだりてを あらう", "hidarite o arau", "wash the left hand"],
      ["みぎてを あらう", "migite o arau", "wash the right hand"],
      ["くちを すすぐ", "kuchi o susugu", "rinse the mouth"],
    ], () => { washed = true; game.chime("good"); say(game, "タマ", ["きれいに なりました。", "Kirei ni narimashita.", "I am clean now."]); });
  }
  const burn = () => ask(game, "おせんこう", ["おせんこうは ひゃくえんです。", "Osenkou wa hyaku en desu.", "Incense is ¥100."], [
    reply(["ひを つける", "hi o tsukeru", "light it"], () => {
      if (!paid(game, 100)) return;
      ask(game, "おせんこう", ["ひを どうやって けしますか。", "Hi o dou yatte keshimasu ka.", "How do you put out the flame?"], [
        reply(["てで あおぐ", "te de aogu", "fan it with your hand"], () => { incense = true; game.chime("good"); say(game, "おぼうさん", ["いいですね。けむりを どうぞ。", "Ii desu ne. Kemuri o douzo.", "Good. Please enjoy the smoke."], priest); }),
        reply(["くちで ふく", "kuchi de fuku", "blow on it"], () => { game.chime("bad"); say(game, "おぼうさん", ["くちで ふかないで ください。", "Kuchi de fukanaide kudasai.", "Please don't blow it out with your mouth."], priest); }),
      ]);
    }, yen(100)), no(game),
  ]);
  function pray() {
    if (!washed) return say(game, "おぼうさん", ["さきに みずで てを あらいましょう。", "Saki ni mizu de te o araimashou.", "Let us wash our hands at the water basin first."], priest);
    inOrder(game, "おまいり", [
      ["おじぎを する", "ojigi o suru", "bow"],
      ["おさいせんを いれる", "osaisen o ireru", "put in a coin"],
      ["かねを ならす", "kane o narasu", "sound the gong"],
      ["しずかに てを あわせる", "shizuka ni te o awaseru", "quietly put your palms together (no clapping)"],
      ["もういちど おじぎを する", "mou ichido ojigi o suru", "bow once more"],
    ], () => {
      if (!game.pay(5)) return say(game, "おぼうさん", ["おきもちで けっこうですよ。", "Okimochi de kekkou desu yo.", "The thought is enough."], priest);
      game.chime("bell"); remember(game, "prayed", flag(game, "prayed", 0) + 1);
      say(game, "おぼうさん", ["ようこそ おまいりくださいました。", "Youkoso omairi kudasaimashita.", `Thank you for coming to pray.${incense ? " The smoke suits you." : ""} (¥5 offered)`], priest);
    });
  }
  const altar = make(88, 62, (g, r) => {
    box(r, 0, 0, 88, 62, "#3A2430"); r(4, 4, 80, 3, GOLD);
    oval(g, 44, 26, 16, 19, DARK_GOLD); oval(g, 44, 20, 8, 9, GOLD); oval(g, 44, 40, 15, 12, GOLD); r(40, 19, 2, 1, INK); r(46, 19, 2, 1, INK); r(42, 24, 4, 1, DARK_GOLD); r(36, 40, 16, 3, DARK_GOLD);
    box(r, 14, 50, 60, 12, DARK_CORAL); r(16, 52, 56, 2, GOLD);
    for (const x of [10, 74]) { r(x, 34, 4, 16, GOLD); r(x + 1, 29, 2, 5, CORAL); }
  });
  const offering = make(52, 22, (_, r) => { box(r, 0, 3, 52, 19, WOOD); r(2, 1, 48, 3, INK); for (let x = 4; x < 50; x += 6) r(x, 3, 3, 5, COCOA); box(r, 17, 11, 18, 8, CREAM); r(21, 14, 10, 2, DARK_CORAL); });
  const room: Room = {
    ja: "くれないでら ほんどう", name: "Temple main hall", w: 280, h: 204, floor: ["#C99A6B", "#BD8D60"], wall: "#F3DCC0",
    people: [priest],
    things: [
      flat(altar, 140, 62), flat(shoji(56), 52, 50), flat(shoji(56), 228, 50), flat(label("くれないでら", 8, CREAM), 140, 12),
      flat(floorMat(120, 62, "#D9553A"), 140, 134),
      thing(offering, 140, 96, [52, 14]),
      flat(make(9, 46, (_, r) => { r(3, 0, 3, 38, WHITE); for (let y = 4; y < 36; y += 8) r(3, y, 3, 3, RED); r(1, 37, 7, 8, GOLD); }), 172, 66),
      thing(andon(), 92, 92, [14, 8]), thing(andon(), 188, 92, [14, 8]),
      thing(basin(), 44, 140, [36, 16]), flat(label("てみず", 7), 44, 156),
      thing(smoke, 226, 164, [22, 14]),
      on(vaseArt(CORAL), 68, 46, 62), on(vaseArt(GOLD), 212, 46, 62),
      thing(cushion(DARK_CORAL), 96, 132), thing(benchArt(44, DARK_CORAL), 48, 186, [44, 10]),
    ],
    spots: [
      spot(44, 120, "Use", "てみず", wash, { reach: 16 }),
      spot(226, 178, "Use", "おせんこう", burn),
      spot(140, 108, "Pray", "おまいり", pray),
      spot(232, 122, "Talk", "おぼうさん", () => pages(game, "おぼうさん", [
        ["ようこそ。ここは やまの おてらです。", "Youkoso. Koko wa yama no otera desu.", "Welcome. This is a temple on a hill."],
        ["おてらでは てを たたきません。", "Otera de wa te o tatakimasen.", "At a temple we do not clap."],
        ["そとの ぶたいから まちが みえますよ。", "Soto no butai kara machi ga miemasu yo.", "You can see the town from the stage outside."],
      ], () => game.closeMenu())),
    ],
  };
  return room;
};

/* ── じゅよじょ: charms and the temple stamp book ── */
const bookArt = () => make(14, 18, (_, r) => { box(r, 0, 0, 14, 18, "#D63A4F"); box(r, 3, 2, 5, 11, CREAM); r(5, 4, 1, 7, INK); r(10, 1, 1, 16, GOLD); });
const stampArt = () => make(16, 18, (_, r) => { box(r, 0, 0, 16, 18, WHITE); r(4, 5, 8, 8, RED); r(6, 7, 4, 4, WHITE); r(8, 2, 1, 15, INK); r(5, 4, 6, 1, INK); r(3, 14, 9, 1, INK); });
const charm = (c: string) => make(10, 15, (_, r) => { r(4, 0, 2, 3, GOLD); box(r, 1, 3, 8, 12, c); r(3, 6, 4, 5, CREAM); r(4, 7, 2, 3, COCOA); });
const CHARMS: [string, Line][] = [
  [RED, ["えんむすび おまもり", "enmusubi omamori", "a charm for good ties with people"]],
  [BLUE, ["こうつう あんぜん おまもり", "koutsuu anzen omamori", "a charm for safe travel"]],
  [GOLD, ["がくぎょう おまもり", "gakugyou omamori", "a charm for study"]],
];
const shuin: RoomMaker = (game) => {
  const clerk = actor("miko", 134, 90);
  let handed = false, ready = false, wait = 0;
  game.item("old1_book", { ja: "ごしゅいんちょう", romaji: "goshuinchou", en: "a temple stamp book", icon: bookArt() });
  game.item("old1_stamp", { ja: "ごしゅいん", romaji: "goshuin", en: "a temple stamp", icon: stampArt() });
  for (const [c, [ja, romaji, en]] of CHARMS) game.item(ja, { ja, romaji, en, icon: charm(c) });
  const me = (l: Line) => say(game, "じゅよじょの ひと", l, clerk);
  function counter() {
    const has = (game.save.bag.old1_book ?? 0) > 0;
    if (handed && !ready) return me(["いま かいて います。しょうしょう おまちください。", "Ima kaite imasu. Shoushou omachi kudasai.", "I am writing it now. Please wait a moment."]);
    if (ready) return ask(game, "ごしゅいん", ["おまたせしました。ごひゃくえん おおさめ ください。", "Omatase shimashita. Gohyaku en oosame kudasai.", "Sorry to keep you waiting. The offering is ¥500."], [
      reply(["はい、どうぞ。", "hai, douzo", "Here you are."], () => {
        if (!paid(game, 500)) return;
        ready = handed = false; game.give("old1_stamp"); remember(game, "stamps", flag(game, "stamps", 0) + 1); game.chime("good");
        me([`ありがとうございました。ごしゅいんは ${flag(game, "stamps", 0)}つめですね。`, `Arigatou gozaimashita. Goshuin wa ${flag(game, "stamps", 0)}-tsu me desu ne.`, "Thank you. The stamp is in your book."]);
      }, yen(500)),
    ]);
    ask(game, "じゅよじょ", ["こんにちは。ごようを おうかがいします。", "Konnichiwa. Goyou o oukagai shimasu.", "Hello. How may I help you?"], [
      reply(["ごしゅいんを おねがいします。", "goshuin o onegai shimasu", "A temple stamp, please."], () => {
        if (!has) return me(["ごしゅいんちょうは おもちですか。ここで かえますよ。", "Goshuinchou wa omochi desu ka. Koko de kaemasu yo.", "Do you have a stamp book? You can buy one here."]);
        ask(game, "ごしゅいん", ["ちょうめんは どうやって わたしますか。", "Choumen wa dou yatte watashimasu ka.", "How do you hand over the book?"], [
          reply(["ページを ひらいて わたす", "peeji o hiraite watasu", "open to the page and hand it over"], () => { handed = true; wait = 4; game.chime("pickup"); me(["おあずかりします。そちらで おまちください。", "Oazukari shimasu. Sochira de omachi kudasai.", "I will take it. Please wait over there."]); }),
          reply(["とじた まま なげる", "tojita mama nageru", "toss it over, closed"], () => { game.chime("bad"); me(["なげないで ください。ひらいて くださいね。", "Nagenaide kudasai. Hiraite kudasai ne.", "Please don't throw it. Open it for me."]); }),
        ]);
      }, yen(500)),
      reply(["ごしゅいんちょうを ください。", "goshuinchou o kudasai", "A stamp book, please."], () => {
        if (has) return me(["もう おもちですね。", "Mou omochi desu ne.", "You already have one."]);
        if (!paid(game, 1500)) return;
        game.give("old1_book"); me(["はい、せんごひゃくえんの ちょうめんです。", "Hai, sen gohyaku en no choumen desu.", "Here is your ¥1,500 book."]);
      }, yen(1500)),
      reply(["おまもりを ください。", "omamori o kudasai", "A charm, please."], () => ask(game, "おまもり", ["どれに なさいますか。おひとつ はっぴゃくえんです。", "Dore ni nasaimasu ka. Ohitotsu happyaku en desu.", "Which one would you like? They are ¥800 each."],
        CHARMS.map(([, line]) => reply(line, () => { if (!paid(game, 800)) return; game.give(line[0]); me([`${line[0]}ですね。どうぞ。`, `${line[1]} desu ne. Douzo.`, `${line[2]}. Here you are.`]); }, yen(800))).concat(no(game))), "¥800"),
      no(game),
    ]);
  }
  const brush = make(20, 14, (_, r) => { box(r, 0, 4, 12, 10, INK); r(2, 6, 8, 4, "#3A2430"); r(14, 0, 2, 9, WOOD); r(14, 9, 2, 4, INK); });
  const tray = make(60, 24, (_, r) => { box(r, 0, 0, 60, 24, DARK_WOOD); CHARMS.forEach(([c], i) => { for (let k = 0; k < 2; k++) { box(r, 4 + i * 19 + k * 7, 4 + k * 4, 8, 13, c); r(6 + i * 19 + k * 7, 8 + k * 4, 4, 5, CREAM); } }); });
  const room: Room = {
    ja: "じゅよじょ", name: "Stamp and charm office", w: 268, h: 196, floor: ["#C99A6B", "#BD8D60"], wall: "#FFF0E0",
    people: [clerk],
    things: [
      flat(label("じゅよじょ", 9, CREAM), 134, 16), flat(label("ごしゅいん ¥500", 7), 58, 34), flat(label("おまもり ¥800", 7), 210, 34), flat(shoji(48), 134, 56),
      flat(paperArt(22, 30), 34, 56), flat(paperArt(22, 30), 236, 56),
      thing(counterArt(150, DARK_CORAL), 134, 112, [150, 16]), on(tray, 90, 104, 112), on(brush, 160, 102, 112), on(bookArt(), 186, 104, 112),
      thing(benchArt(50, DARK_CORAL), 46, 172, [50, 12]), thing(andon(), 244, 150, [14, 8]), thing(vaseArt(CORAL), 222, 176, [12, 6]),
    ],
    spots: [
      spot(134, 126, "Talk", "じゅよじょ", counter, { mark: 66 }),
      spot(46, 186, "Sit", "まつ", () => {
        if (handed && !ready) return say(game, "タマ", ["しずかに まちます。", "Shizuka ni machimasu.", "I wait quietly."]);
        say(game, "タマ", ["ちょっと やすみます。", "Chotto yasumimasu.", "I rest a little."]);
      }),
    ],
    update(dt) {
      if (handed && !ready && (wait -= dt) <= 0) { ready = true; game.chime("bell"); game.toast("ごしゅいんが できました (your stamp is ready)"); }
    },
  };
  return room;
};

/* ── しゃきょうどう: copying characters with a brush ── */
const KANJI: [string, string, string, string[]][] = [
  ["山", "yama", "mountain", ["山", "出", "川"]],
  ["心", "kokoro", "heart", ["必", "心", "小"]],
  ["月", "tsuki", "moon", ["日", "目", "月"]],
  ["木", "ki", "tree", ["木", "本", "大"]],
];
const shakyo: RoomMaker = (game) => {
  const teacher = actor("granny", 222, 108);
  // Paid for and not yet finished: kept, so that walking out loses nothing.
  let fee = flag(game, "shakyo", false), inked = false, done = 0;
  const me = (l: Line) => say(game, "せんせい", l, teacher);
  // Taller than the paper: the empty part below lifts it on to the desk, and it can be drawn on again.
  const sheet = make(30, 28, () => {});
  const drawSheet = () => {
    const g = sheet.getContext("2d")!;
    g.clearRect(0, 0, 30, 28);
    g.fillStyle = INK; g.fillRect(0, 0, 30, 20); g.fillStyle = WHITE; g.fillRect(1, 1, 28, 18);
    g.fillStyle = INK; g.font = "900 7px 'Klee One','Noto Sans JP',serif"; g.textAlign = "center"; g.textBaseline = "middle";
    KANJI.slice(0, done).forEach(([k], i) => g.fillText(k, 23 - i * 6, 10));
  };
  drawSheet();
  const reception = () => {
    if (fee) return me(["つくえに すわって ください。", "Tsukue ni suwatte kudasai.", "Please sit at a desk."]);
    ask(game, "うけつけ", ["しゃきょうは せんえんです。じを ゆっくり かきます。", "Shakyou wa sen en desu. Ji o yukkuri kakimasu.", "Copying is ¥1,000. We write characters slowly."], [
      reply(["おねがいします。", "onegai shimasu", "Yes, please."], () => { if (!paid(game, 1000)) return; fee = true; remember(game, "shakyo", true); me(["はい。まず てを あらって ください。", "Hai. Mazu te o aratte kudasai.", "Good. First, please wash your hands."]); }, yen(1000)),
      no(game),
    ]);
  };
  function copy(i: number) {
    if (i === KANJI.length) return offer();
    const [k, romaji, en, choices] = KANJI[i];
    ask(game, `おてほん: ${k} (${romaji})`, [`「${k}」と おなじ じを かきましょう。`, `"${romaji}" to onaji ji o kakimashou.`, `Write the same character as the model: ${en}.`], choices.map((c) => ({
      label: c, sub: "kaku / write this", pick: () => {
        if (c !== k) { game.chime("bad"); return copy(i); }
        game.chime("pickup"); done = i + 1; drawSheet(); copy(i + 1);
      },
    })));
  }
  const offer = () => ask(game, "おねがいごと", ["さいごに ねがいごとを かきます。", "Saigo ni negaigoto o kakimasu.", "Last, write your wish."], ([
    ["げんき", "genki", "good health"], ["にほんごが じょうずに なる", "nihongo ga jouzu ni naru", "get good at Japanese"], ["みんな なかよく", "minna nakayoku", "everyone gets along"],
  ] as Line[]).map((w) => reply(w, () => {
    fee = false; done = 0; inked = false; drawSheet(); remember(game, "shakyo", false); remember(game, "copied", flag(game, "copied", 0) + 1); game.chime("good");
    me([`「${w[0]}」。いい じですね。おてらに おさめます。`, `"${w[1]}". Ii ji desu ne. Otera ni osamemasu.`, "Good writing. We will offer it to the temple."]);
  })));
  function desk() {
    if (!fee) return me(["さきに うけつけを おねがいします。", "Saki ni uketsuke o onegai shimasu.", "Please check in with me first."]);
    if (!inked) return inOrder(game, "じゅんび", [
      ["てを あらう", "te o arau", "wash your hands"],
      ["せすじを のばして すわる", "sesuji o nobashite suwaru", "sit up straight"],
      ["すみを する", "sumi o suru", "grind the ink"],
      ["ふでを もつ", "fude o motsu", "pick up the brush"],
    ], () => { inked = true; copy(done); });
    copy(done);
  }
  const inkstone = make(16, 12, (_, r) => { box(r, 0, 2, 12, 10, INK); r(2, 4, 8, 5, "#3A2430"); r(13, 0, 2, 9, WOOD); r(13, 9, 2, 3, INK); });
  const desks = [[58, 122], [122, 122], [58, 170]];
  const room: Room = {
    ja: "しゃきょうどう", name: "Copying hall", w: 270, h: 200, floor: ["#D9BE88", "#D2B57E"], wall: "#F3DCC0",
    people: [teacher],
    things: [
      flat(shoji(60), 44, 50), flat(shoji(60), 226, 50), flat(scroll("心"), 135, 54), flat(label("しずかに", 7), 186, 30),
      ...desks.flatMap(([x, y]) => [thing(lowTable(46), x, y - 14, [46, 10]), thing(cushion("#7657B8"), x, y + 8)].map((t, i) => (i ? { ...t, flat: true } : t))),
      { img: sheet, x: 52, base: 108.5 }, on(inkstone, 72, 102, 108), on(paperArt(22, 14), 118, 102, 108), on(inkstone, 138, 102, 108), on(paperArt(22, 14), 54, 150, 156),
      thing(lowTable(50), 222, 130, [50, 12]), on(paperArt(16, 12), 234, 118, 130),
      thing(andon(), 252, 176, [14, 8]), thing(vaseArt(GOLD), 172, 76, [12, 6]),
    ],
    spots: [
      spot(222, 142, "Talk", "せんせい", reception),
      spot(58, 130, "Sit", "しゃきょう", desk),
    ],
  };
  return room;
};

/* ── こがねの いけ: buy a ticket, follow the route, look at the golden pavilion ── */
const ticketArt = () => make(16, 20, (_, r) => { box(r, 0, 0, 16, 20, CREAM); r(3, 3, 10, 3, RED); r(7, 8, 2, 9, INK); r(5, 10, 6, 1, INK); r(5, 14, 6, 1, INK); });
const kinden: RoomMaker = (game) => {
  const guide = actor("postman", 52, 100);
  let ticket = false, stage = 0;
  game.item("old1_ticket", { ja: "はいかんけん", romaji: "haikanken", en: "a temple garden ticket", icon: ticketArt() });
  const me = (l: Line) => say(game, "かかりの ひと", l, guide);
  const view = make(150, 66, (g, r) => {
    box(r, 0, 0, 150, 66, DARK_WOOD); r(3, 3, 144, 60, "#FFE0C8");
    for (let x = 8; x < 146; x += 17) { oval(g, x, 30, 11, 9, x % 2 ? CORAL : "#D9553A"); oval(g, x + 6, 26, 7, 6, GOLD); }
    r(3, 36, 144, 27, "#4F7BD9"); for (let x = 9; x < 140; x += 19) r(x, 45 + (x % 3) * 5, 9, 1, LIGHT_BLUE);
    g.imageSmoothingEnabled = false;
    g.drawImage(pavilion(), 52, 3, 46, 46);
    g.globalAlpha = 0.45; g.save(); g.translate(52, 80); g.scale(1, -0.6); g.drawImage(pavilion(), 0, 17, 46, 46); g.restore(); g.globalAlpha = 1;
    for (const x of [74, 76]) r(x, 3, 1, 1, GOLD);
    r(3, 60, 144, 3, STONE);
  });
  const window_ = () => {
    if (!ticket) return me(["さきに けんを かって ください。", "Saki ni ken o katte kudasai.", "Please buy a ticket first."]);
    stage = Math.max(stage, 1);
    pages(game, "こがねの やかた", [
      ["きんいろの たてものが みえます。", "Kin-iro no tatemono ga miemasu.", "You can see the golden building."],
      ["いけに うつって、ふたつに みえます。", "Ike ni utsutte, futatsu ni miemasu.", "It is reflected in the pond, so there seem to be two."],
      ["きれいですね。", "Kirei desu ne.", "How beautiful."],
    ], () => game.closeMenu());
  };
  const sell = () => ticket ? me(["じゅんろは こちらです。まず いけを みて ください。", "Junro wa kochira desu. Mazu ike o mite kudasai.", "The route is this way. Look at the pond first."]) : ask(game, "けんうりば", ["はいかんりょうは おとな おひとり ごひゃくえんです。", "Haikanryou wa otona ohitori gohyaku en desu.", "Admission is ¥500 per adult."], [
    reply(["おとな ひとり、おねがいします。", "otona hitori, onegai shimasu", "One adult, please."], () => {
      if (!paid(game, 500)) return;
      ticket = true; game.give("old1_ticket"); me(["はい、どうぞ。じゅんろに そって すすんで ください。", "Hai, douzo. Junro ni sotte susunde kudasai.", "Here you are. Please follow the route."]);
    }, yen(500)), no(game),
  ]);
  function photo() {
    if (!ticket || !stage) return me(["まず いけを みて ください。", "Mazu ike o mite kudasai.", "Look at the pond first."]);
    ask(game, "しゃしん", ["しゃしんを とりましょうか。", "Shashin o torimashou ka.", "Shall I take your photo?"], [
      reply(["はい、おねがいします。", "hai, onegai shimasu", "Yes, please."], () => { game.chime("good"); remember(game, "photo", true); me(["はい、チーズ！ いい しゃしんです。", "Hai, chiizu! Ii shashin desu.", "Say cheese! A good photo."]); }), no(game),
    ]);
  }
  const tea = () => ask(game, "おちゃせき", ["まっちゃと おかしで ろっぴゃくえんです。", "Matcha to okashi de roppyaku en desu.", "Matcha and a sweet are ¥600."], [
    reply(["いただきます。", "itadakimasu", "I'll have some."], () => { if (!paid(game, 600)) return; game.chime("good"); say(game, "タマ", ["あまい おかしと にがい おちゃ。おいしいです。", "Amai okashi to nigai ocha. Oishii desu.", "A sweet cake and bitter tea. Delicious."]); }, yen(600)), no(game),
  ]);
  const maple = art(tree("maple"));
  const room: Room = {
    ja: "こがねの いけ", name: "Golden pavilion garden", w: 300, h: 204, floor: ["#E4D5CA", "#D9C8BC"], wall: "#FFE6D0",
    people: [guide],
    things: [
      flat(view, 162, 66), flat(label("こがねの いけ", 8, CREAM), 50, 24), flat(label("じゅんろ →", 7, "#FFE0D2"), 270, 36),
      flat(floorMat(40, 110, "#C9B2A4"), 164, 196),
      thing(counterArt(64, DARK_WOOD), 52, 114, [64, 16]), on(ticketArt(), 70, 104, 114), on(label("¥500", 7), 38, 104, 114),
      thing(make(120, 10, (_, r) => { box(r, 0, 1, 120, 3, RED); for (let x = 0; x < 120; x += 23) box(r, x, 0, 5, 10, RED); }), 162, 84, [120, 6]),
      thing(maple, 270, 84, [12, 8]), thing(maple, 20, 180, [12, 8]),
      thing(umbrella(), 262, 148, [16, 6]), thing(benchArt(44, RED), 252, 162, [44, 10]),
      thing(make(20, 30, (_, r) => { r(9, 14, 2, 16, INK); box(r, 2, 4, 16, 12, COCOA); r(7, 7, 6, 6, LIGHT_BLUE); r(3, 2, 5, 3, INK); }), 100, 148, [10, 6]),
      flat(make(26, 12, (g) => { oval(g, 8, 6, 8, 5, STONE); oval(g, 19, 7, 6, 4, "#857A80"); }), 72, 190),
      wall(120, 190, 6, 4), flat(make(20, 8, (_, r) => { r(2, 2, 3, 2, CORAL); r(10, 4, 3, 2, DARK_CORAL); r(16, 1, 3, 2, GOLD); r(6, 6, 2, 2, PINK); r(14, 6, 2, 2, LILAC); r(0, 5, 2, 2, DARK_GOLD); }), 210, 176),
    ],
    spots: [
      spot(52, 128, "Buy", "けん", sell, { mark: 82 }),
      spot(162, 98, "Look", "こがねの やかた", window_, { mark: 74, reach: 18 }),
      spot(100, 160, "Use", "しゃしん", photo),
      spot(252, 178, "Sit", "おちゃせき", tea),
    ],
  };
  return room;
};

export const templeRooms: Record<string, RoomMaker> = { old1_hondo: hondo, old1_shuin: shuin, old1_shakyo: shakyo, old1_kinden: kinden };
