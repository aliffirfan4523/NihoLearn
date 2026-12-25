/** The rooms of Snow Festival Park: ramen with a ticket machine, an oden tent, the ice carving hut and the sled rental. */
import { BLUE, COCOA, CORAL, CREAM, DARK_WOOD, GOLD, INK, LIGHT_BLUE, RED, STONE, WHITE, WOOD, actor, label, make, type Room, type RoomMaker, type Thing } from "../rooms/api";
import { box, counterArt, flat, floorMat, inOrder, on, oval, spot, tableArt, thing, vaseArt, windowArt } from "../rooms/places-kit";
import { basket, eat, shelfMenu, total, unpaid } from "../rooms/shops-kit";
import { L, ask, berries, bowl, close, flag, know, pot, remember, reply, rug, shelf, stove, tell, till, ware, yen, type Ware } from "./snow1-kit";
import { iceLamp, iceWork, snowman, snowPine } from "./snow1-art";

/* ── らーめん ゆきどけ: buy a ticket at the machine, hand it over, choose the noodles, eat ── */
const ramen: RoomMaker = (game) => {
  const cook = actor("chef", 150, 96);
  const say = (l: ReturnType<typeof L>) => tell(game, "てんしゅ", l, cook);
  const DISH = [
    ware("snow1_miso", "みそラーメン", "miso raamen", "miso ramen", 900, bowl([GOLD, "#B8664C", CREAM], "#C9843E")),
    ware("snow1_shio", "しおラーメン", "shio raamen", "salt ramen", 800, bowl(["#B8664C", CREAM, WHITE], "#F3E2A8")),
    ware("snow1_shoyu", "しょうゆラーメン", "shouyu raamen", "soy sauce ramen", 800, bowl(["#B8664C", CREAM, COCOA], "#A8663C")),
  ];
  let bowlNow: Ware | null = null;
  const plate = make(22, 34, () => {});
  const show = (w: Ware | null) => { const g = plate.getContext("2d")!; g.clearRect(0, 0, 22, 34); if (w) g.drawImage(w.icon, 0, 0); };

  function machine() {
    if (flag(game, "ticket", "")) return tell(game, "タマ", L("しょっけんは もう あります。カウンターに だします。", "Shokken wa mou arimasu. Kauntaa ni dashimasu.", "I already have a ticket. I should hand it in at the counter."));
    if (bowlNow) return tell(game, "タマ", L("さきに ラーメンを たべます。", "Saki ni raamen o tabemasu.", "I'll eat my ramen first."));
    ask(game, "しょっけんき", L("しょっけんを かって ください。", "Shokken o katte kudasai.", "Please buy a meal ticket."),
      DISH.map((d, i) => reply(L(d.ja, d.romaji, d.en), () => extra(i), { end: yen(d.price), icon: d.icon })).concat(close(game)));
  }
  function extra(i: number) {
    ask(game, "トッピング", L("トッピングは いかがですか。", "Toppingu wa ikaga desu ka.", "Would you like a topping?"), ([
      [L("コーン", "koon", "corn"), 100], [L("バター", "bataa", "butter"), 150], [L("だいじょうぶです", "daijoubu desu", "no, thanks"), 0],
    ] as const).map(([l, p]) => reply(l, () => till(game, "しょっけんき", cook, DISH[i].price + p, () => {
      remember(game, "ticket", DISH[i].id);
      game.chime("good");
      game.toast("しょっけんが でました。 (Out comes the ticket.)");
    }), { end: p ? `+${yen(p)}` : "" })));
  }
  function counter() {
    const d = DISH.find((w) => w.id === flag(game, "ticket", ""));
    if (bowlNow) return say(L("さめない うちに どうぞ。", "Samenai uchi ni douzo.", "Eat it while it's hot."));
    if (!d) return say(L("いらっしゃい！ さきに しょっけんを おねがいします。", "Irasshai! Saki ni shokken o onegai shimasu.", "Welcome! Please get a ticket first, at the machine."));
    ask(game, "てんしゅ", L("しょっけんを おあずかりします。めんの かたさは？", "Shokken o oazukari shimasu. Men no katasa wa?", "I'll take your ticket. How firm would you like the noodles?"),
      [L("かため", "katame", "firm"), L("ふつう", "futsuu", "normal"), L("やわらかめ", "yawarakame", "soft")].map((l) => reply(l, () => {
        remember(game, "ticket", "");
        bowlNow = d; show(d); game.chime("good");
        say(L(`はい、${d.ja}、おまたせ！`, `Hai, ${d.romaji}, omatase!`, `Here is your ${d.en}. Sit and eat.`));
      })));
  }
  const slurp = L("ずるずる…", "zuruzuru", "slurp, slurp");
  const machineArt = make(30, 50, (_, r) => { box(r, 0, 0, 30, 50, "#D63A4F"); box(r, 3, 3, 24, 9, CREAM); for (let y = 16; y < 34; y += 6) for (let x = 4; x < 24; x += 8) { box(r, x, y, 7, 5, WHITE); r(x + 2, y + 2, 3, 1, BLUE); } box(r, 8, 36, 14, 4, INK); box(r, 7, 43, 16, 4, STONE); });
  const room: Room = {
    ja: "らーめん ゆきどけ", name: "Ramen shop", w: 270, h: 196, floor: ["#C9906A", "#BF855F"], wall: "#F3DCC0",
    people: [cook, actor("postman", 210, 134), actor("tourist", 50, 154)],
    things: [
      thing(berries(), 250, 188, [14, 8]), thing(berries(), 20, 188, [14, 8]),
      flat(label("らーめん ゆきどけ", 8, RED, WHITE), 150, 20), flat(label("みそ 900  しお 800  しょうゆ 800", 6), 150, 38), flat(windowArt(40, 30), 236, 46),
      thing(counterArt(150, DARK_WOOD, WOOD), 150, 114, [150, 16]), on(bowl([GOLD, CREAM]), 196, 103, 114), { img: plate, x: 120, base: 114.5 },
      ...[90, 120, 150, 180, 210].map((x) => thing(make(14, 14, (_, r) => { box(r, 0, 0, 14, 6, RED); box(r, 5, 5, 4, 9, DARK_WOOD); }), x, 132)),
      thing(machineArt, 30, 100, [30, 14]), thing(tableArt(24, 24, STONE), 244, 100, [24, 14]), on(make(10, 16, (_, r) => { box(r, 0, 2, 10, 14, LIGHT_BLUE); box(r, 2, 0, 6, 4, STONE); }), 244, 80, 100),
      thing(tableArt(46), 50, 170, [46, 12]), thing(tableArt(46), 220, 170, [46, 12]), on(bowl(["#B8664C", CREAM]), 220, 158, 170),
      flat(floorMat(40, 16, "#8A5A4A"), 135, 196),
    ],
    spots: [
      spot(30, 114, "Buy", "しょっけんき", machine),
      spot(84, 144, "Talk", "てんしゅ", counter, { mark: 70 }),
      spot(150, 144, "Sit", "せき", () => bowlNow ? eat(game, bowlNow, slurp, () => { bowlNow = null; show(null); say(L("まいど！ ありがとうございました。", "Maido! Arigatou gozaimashita.", "Thanks! Come again.")); })
        : tell(game, "タマ", L("ラーメンは まだです。", "Raamen wa mada desu.", "No ramen yet.")), { mark: 100 }),
      spot(244, 114, "Use", "おみず", () => { game.chime("pickup"); tell(game, "タマ", L("おみずは じぶんで いれます。", "Omizu wa jibun de iremasu.", "You pour your own water here.")); }),
    ],
    leave() {
      if (bowlNow) { say(L("ラーメンが のこって いますよ。", "Raamen ga nokotte imasu yo.", "You still have ramen there!")); return false; }
      return true;
    },
  };
  return room;
};

/* ── おでんの テント: fill your own plate, pay, eat ── */
const oden: RoomMaker = (game) => {
  const keeper = actor("granny", 130, 92);
  const say = (l: ReturnType<typeof L>) => tell(game, "おばさん", l, keeper);
  const icon = (draw: (g: CanvasRenderingContext2D, r: (x: number, y: number, w: number, h: number, c: string) => void) => void) => make(16, 14, draw);
  const WARES = [
    ware("snow1_daikon", "だいこん", "daikon", "radish", 150, icon((g) => { oval(g, 8, 7, 8, 6, INK); oval(g, 8, 7, 7, 5, "#F3E8C8"); oval(g, 8, 5, 5, 2, CREAM); })),
    ware("snow1_tamago", "たまご", "tamago", "egg", 150, icon((g) => { oval(g, 8, 7, 6, 7, INK); oval(g, 8, 7, 5, 6, "#E8C490"); })),
    ware("snow1_konnyaku", "こんにゃく", "konnyaku", "konjac", 100, icon((g, r) => { g.fillStyle = INK; g.beginPath(); g.moveTo(8, 0); g.lineTo(16, 13); g.lineTo(0, 13); g.fill(); r(5, 8, 7, 4, "#8A7A86"); r(7, 5, 3, 3, "#8A7A86"); })),
    ware("snow1_chikuwa", "ちくわ", "chikuwa", "fish tube", 150, icon((_, r) => { box(r, 0, 3, 16, 9, "#E8C490"); r(3, 4, 10, 7, "#B8744F"); r(13, 5, 2, 5, INK); })),
  ];
  know(game, WARES);
  const b = basket("おさら", "plate");
  function pay() {
    if (!b.items.length) return say(L("いらっしゃい。さむいでしょう。おなべから えらんでね。", "Irasshai. Samui deshou. Onabe kara erande ne.", "Welcome. Cold, isn't it? Choose from the pot."));
    ask(game, "おばさん", L("からしは おつけしますか。", "Karashi wa otsuke shimasu ka.", "Would you like mustard?"),
      [L("はい、おねがいします。", "hai, onegai shimasu", "Yes, please."), L("いいえ、だいじょうぶです。", "iie, daijoubu desu", "No, thank you.")].map((l) => reply(l, () => till(game, "おばさん", keeper, total(b), () => {
        const mine = [...b.items];
        b.items.length = 0;
        const next = (i: number) => {
          if (i === mine.length) return say(L("おそまつさまでした。あったまったでしょう。", "Osomatsusama deshita. Attamatta deshou.", "It was nothing much. Warmed up now?"));
          eat(game, mine[i], L("はふはふ…", "hafuhafu", "hot, hot"), () => next(i + 1));
        };
        next(0);
      }))), `${b.items.length}こ、${yen(total(b))}`);
  }
  const lamp = () => make(16, 24, (g, r) => { r(7, 0, 2, 4, INK); oval(g, 8, 13, 8, 10, INK); oval(g, 8, 13, 7, 9, RED); r(2, 9, 12, 1, COCOA); r(2, 17, 12, 1, COCOA); g.fillStyle = CREAM; g.font = "900 8px sans-serif"; g.textAlign = "center"; g.fillText("お", 8, 16); });
  const room: Room = {
    ja: "おでんの テント", name: "Oden tent", w: 260, h: 184, floor: ["#DCE8F8", "#CFDDF2"], wall: "#D9553A",
    people: [keeper, actor("student", 46, 144), actor("singer", 216, 144)],
    things: [
      flat(rug(76, 40, "#D9553A"), 130, 168), thing(berries(), 242, 180, [14, 8]), thing(snowman(BLUE), 20, 180, [20, 8]),
      flat(make(260, 56, (_, r) => { for (let x = 0; x < 260; x += 28) r(x, 0, 14, 56, CREAM); r(0, 52, 260, 4, DARK_WOOD); }), 130, 56),
      flat(label("おでん", 12, CREAM, RED), 130, 26), flat(lamp(), 40, 40), flat(lamp(), 220, 40),
      thing(counterArt(140, WOOD, CREAM), 130, 112, [140, 16]), on(pot(), 130, 104, 112),
      thing(stove(), 30, 100, [26, 12]), thing(tableArt(48), 46, 160, [48, 12]), thing(tableArt(48), 216, 160, [48, 12]), thing(snowman(), 236, 100, [20, 8]),
    ],
    spots: [
      spot(94, 126, "Take", "おなべ", () => shelfMenu(game, "おでん", WARES, b), { mark: 76 }),
      spot(166, 126, "Pay", "おかいけい", pay, { mark: 76 }),
      spot(30, 114, "Use", "ストーブ", () => tell(game, "タマ", L("あったかい。ここは いい ところです。", "Attakai. Koko wa ii tokoro desu.", "So warm. This is a good place."))),
    ],
    leave: unpaid(game, b, "おばさん", keeper),
  };
  return room;
};

/* ── こおりの こや: a paid job carving what the slip asks for ── */
const SHAPES = [["はくちょう", "hakuchou", "a swan"], ["さかな", "sakana", "a fish"], ["くま", "kuma", "a bear"]] as const;
const PAY = 700;
const icehut: RoomMaker = (game) => {
  const boss = actor("carpenter", 60, 100);
  const say = (l: ReturnType<typeof L>) => tell(game, "おやかた", l, boss);
  let order = -1;
  const block = make(34, 44, (_, r) => { box(r, 4, 6, 26, 36, "#BFE0FA"); r(8, 10, 3, 24, WHITE); r(22, 14, 2, 20, "#7FB4EC"); });
  const work = make(34, 44, () => {});
  const show = (img: HTMLCanvasElement) => { const g = work.getContext("2d")!; g.clearRect(0, 0, 34, 44); g.drawImage(img, 0, 0); };
  show(block);
  function job() {
    if (order < 0) {
      order = Math.floor(Math.random() * 3);
      show(block);
      return say(L(`しごとを おねがいします。きょうは ${SHAPES[order][0]}を つくって ください。`, `Shigoto o onegai shimasu. Kyou wa ${SHAPES[order][1]} o tsukutte kudasai.`, `I have work for you. Today, please make ${SHAPES[order][2]}. Go to the ice block. (Pay: ${yen(PAY)})`));
    }
    say(L(`${SHAPES[order][0]}ですよ。こおりは あそこです。`, `${SHAPES[order][1]} desu yo. Koori wa asoko desu.`, `It's ${SHAPES[order][2]}. The ice is over there.`));
  }
  function carve() {
    if (order < 0) return say(L("まず、わたしに はなして ください。", "Mazu, watashi ni hanashite kudasai.", "Talk to me first."));
    ask(game, "かたち", L("どれを つくりますか。", "Dore o tsukurimasu ka.", "Which will you make? (Remember the order.)"), SHAPES.map(([ja, ro, en], i) => reply(L(ja, ro, en), () => {
      if (i !== order) { game.chime("bad"); return say(L(`ちがいますよ。${SHAPES[order][0]}です。`, `Chigaimasu yo. ${SHAPES[order][1]} desu.`, `Not that one. It's ${SHAPES[order][2]}.`)); }
      inOrder(game, "こおりの ほりかた", [
        ["てぶくろを する", "tebukuro o suru", "put on gloves"],
        ["こおりに えを かく", "koori ni e o kaku", "draw on the ice"],
        ["おおきく きる", "ookiku kiru", "cut the big shapes"],
        ["ちいさく ほる", "chiisaku horu", "carve the small parts"],
        ["みがく", "migaku", "polish"],
      ], () => {
        show(iceWork(i)); order = -1; game.earn(PAY); game.chime("good");
        say(L("すばらしい！ はい、おきゅうりょうの ななひゃくえん。", "Subarashii! Hai, okyuuryou no nanahyaku en.", `Wonderful! Here is your pay, ${yen(PAY)}.`));
      });
    })));
  }
  const tools = make(52, 30, (_, r) => { box(r, 0, 0, 52, 30, WOOD); for (let x = 6; x < 46; x += 10) { r(x, 4, 3, 10, INK); r(x, 4, 2, 9, STONE); box(r, x - 1, 13, 5, 12, DARK_WOOD); } });
  const room: Room = {
    ja: "こおりの こや", name: "Ice carving hut", w: 260, h: 190, floor: ["#E4EEFB", "#D6E4F6"], wall: "#9C6A4C",
    people: [boss, actor("painter", 188, 156)],
    things: [
      flat(rug(70, 44, "#4F7BD9"), 140, 144), thing(iceWork(0), 140, 86, [30, 12]), thing(iceLamp(), 100, 90, [12, 6]), thing(iceLamp(), 178, 90, [12, 6]),
      flat(label("こおりの こや", 8), 130, 20), flat(tools, 60, 48), flat(label(`しごと ${yen(PAY)}`, 7, "#FFE0A8"), 130, 40), flat(windowArt(44, 30), 206, 46),
      thing(tableArt(56), 60, 118, [56, 14]), thing(work, 140, 130, [32, 14]),
      thing(iceWork(0), 228, 92, [30, 12]), thing(iceWork(1), 228, 140, [30, 12]), thing(iceWork(2), 30, 164, [30, 12]),
      thing(snowPine(), 244, 184, [14, 8]),
    ],
    spots: [
      spot(60, 132, "Talk", "おやかた", job, { mark: 70 }),
      spot(140, 146, "Use", "こおり", carve, { mark: 84 }),
      spot(204, 112, "Read", "ほりもの", () => tell(game, "タマ", L("こおりの さくひんです。とても きれいです。", "Koori no sakuhin desu. Totemo kirei desu.", "Works of ice. Very beautiful."))),
    ],
  };
  return room;
};

/* ── そり かしだし: rent with a deposit, ride the hill, bring it back ── */
const FEE = 300, DEPOSIT = 500;
const sled: RoomMaker = (game) => {
  const clerk = actor("yui", 62, 96);
  const say = (l: ReturnType<typeof L>) => tell(game, "かかりの ひと", l, clerk);
  const sledArt = (c: string) => make(30, 14, (_, r) => { box(r, 3, 1, 24, 6, c); r(5, 2, 20, 1, WHITE); for (const x of [6, 21]) r(x, 6, 3, 5, DARK_WOOD); r(0, 11, 29, 2, INK); r(27, 8, 3, 4, INK); });
  const mine = () => flag(game, "sled", false);
  function desk() {
    if (mine()) return ask(game, "へんきゃく", L("そりの ごへんきゃくですか。", "Sori no go-henkyaku desu ka.", "Are you returning the sled?"), [
      reply(L("はい、かえします。", "hai, kaeshimasu", "Yes, I'm returning it."), () => { remember(game, "sled", false); game.earn(DEPOSIT); game.chime("coin"); say(L("あずかりきんの ごひゃくえん、おかえしします。ありがとうございました。", "Azukarikin no gohyaku en, okaeshi shimasu. Arigatou gozaimashita.", `Here is your ${yen(DEPOSIT)} deposit back. Thank you.`)); }),
      reply(L("もういちど すべります。", "mou ichido suberimasu", "I'll slide once more."), () => say(L("どうぞ。きを つけて。", "Douzo. Ki o tsukete.", "Go ahead. Be careful."))),
    ]);
    ask(game, "かしだし", L("そりは さんびゃくえんです。あずかりきんは ごひゃくえんです。", "Sori wa sanbyaku en desu. Azukarikin wa gohyaku en desu.", `A sled is ${yen(FEE)}. The deposit is ${yen(DEPOSIT)}, returned when you bring it back.`), [
      reply(L("かります。", "karimasu", "I'll rent one."), () => till(game, "かかりの ひと", clerk, FEE + DEPOSIT, () => { remember(game, "sled", true); game.chime("good"); say(L("はい、そりです。さかは そとの ほうです。", "Hai, sori desu. Saka wa soto no hou desu.", "Here is your sled. The hill is through the big door.")); }), { end: yen(FEE + DEPOSIT) }),
      close(game),
    ]);
  }
  function hill() {
    if (!mine()) return say(L("さきに そりを かりて ください。", "Saki ni sori o karite kudasai.", "Please rent a sled first."));
    let hits = 0;
    const run = (n: number) => {
      if (n === 4) {
        game.chime("good");
        return tell(game, "タマ", hits ? L(`とうちゃく！ ${hits}かい ぶつかりました。`, `Touchaku! ${hits} kai butsukarimashita.`, `Made it! I bumped ${hits} ${hits === 1 ? "time" : "times"}.`) : L("とうちゃく！ いちども ぶつかりませんでした。", "Touchaku! Ichido mo butsukarimasen deshita.", "Made it! I did not bump once."));
      }
      const left = Math.random() < 0.5;
      ask(game, `さかみち ${n + 1}/4`, L(`${left ? "ひだり" : "みぎ"}に ゆきだるまが あります！`, `${left ? "Hidari" : "Migi"} ni yukidaruma ga arimasu!`, `There is a snowman on the ${left ? "left" : "right"}!`),
        [true, false].map((goLeft) => reply(goLeft ? L("ひだりに まがる", "hidari ni magaru", "turn left") : L("みぎに まがる", "migi ni magaru", "turn right"), () => {
          if (goLeft === left) { hits++; game.chime("bad"); } else game.chime("pickup");
          run(n + 1);
        })));
    };
    run(0);
  }
  const doorway = make(70, 52, (g, r) => { box(r, 0, 0, 70, 52, DARK_WOOD); r(4, 4, 62, 48, "#9DB9F2"); g.fillStyle = WHITE; g.beginPath(); g.moveTo(4, 14); g.lineTo(66, 40); g.lineTo(66, 52); g.lineTo(4, 52); g.fill(); g.strokeStyle = "#D3E2F7"; g.beginPath(); g.moveTo(14, 26); g.lineTo(56, 48); g.stroke(); for (const [x, y] of [[14, 8], [30, 12], [48, 8], [56, 20]]) r(x, y, 2, 2, WHITE); });
  const room: Room = {
    ja: "そり かしだし", name: "Sled rental", w: 270, h: 190, floor: ["#D8B08A", "#CFA680"], wall: "#E4ECFA",
    people: [clerk, actor("ken", 76, 176), actor("runner", 226, 74)],
    things: [
      flat(rug(80, 44, "#D63A4F"), 122, 172), thing(tableArt(36), 122, 110, [36, 12]), on(bowl([CREAM]), 122, 99, 110), thing(berries(), 16, 100, [14, 8]),
      flat(label("そり かしだし", 8), 62, 20), flat(label(`1かい ${yen(FEE)}`, 7), 62, 38), flat(doorway, 190, 56), flat(label("さかみち", 7, "#FFE0A8"), 190, 12),
      thing(counterArt(70, BLUE, CREAM), 62, 114, [70, 16]), on(vaseArt(), 40, 104, 114),
      ...[[RED, 250, 98], [GOLD, 250, 122], [CORAL, 250, 146], [LIGHT_BLUE, 250, 170]].map(([c, x, y]): Thing => thing(sledArt(c as string), x as number, y as number, [30, 10])),
      thing(stove(), 30, 160, [26, 12]), flat(floorMat(48, 34, "#B9D4F4"), 190, 92), flat(shelf(40), 120, 40), flat(windowArt(30, 28), 250, 46),
    ],
    spots: [
      spot(62, 128, "Talk", "うけつけ", desk, { mark: 72 }),
      spot(190, 68, "Use", "さかみち", hill),
    ] as Room["spots"],
    leave() {
      if (mine()) { say(L("おきゃくさま、そりを かえして ください。", "Okyakusama, sori o kaeshite kudasai.", "Please return the sled first.")); return false; }
      return true;
    },
  };
  return room;
};

export const festivalRooms: Record<string, RoomMaker> = { snow1_ramen: ramen, snow1_oden: oden, snow1_ice: icehut, snow1_sled: sled };

