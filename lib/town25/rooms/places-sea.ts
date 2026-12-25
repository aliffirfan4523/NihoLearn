/** By the sea: the aquarium, the shrine and the hot spring. */
import { BLUE, COCOA, CORAL, CREAM, DARK_CORAL, DARK_GOLD, DARK_WISTERIA, DARK_WOOD, DEEP_PINK, GOLD, INK, LIGHT_BLUE, LILAC, PINK, RED, STONE, WHITE, WISTERIA, WOOD, actor, art, label, make, type Draw, type Room, type RoomMaker } from "./api";
import { fixtureArt } from "@/lib/street/town-art";
import { ask, benchArt, box, counterArt, flag, flat, inOrder, on, oval, paperArt, remember, reply, shuffle, spot, tell, thing, today, vaseArt, type Line } from "./places-kit";
import { dropLost } from "./places-lost";

/* ── すいぞくかん ── */
const TICKET = 1200;
type Creature = { id: string; name: Line; fact: Line; more: Line };
const CREATURES: Record<string, Creature> = {
  iwashi: { id: "iwashi", name: ["いわし", "iwashi", "sardines"], fact: ["たくさんの いわしが いっしょに およぎます。", "Takusan no iwashi ga issho ni oyogimasu.", "Lots of sardines swim together."], more: ["いわしは ぎんいろに ひかります。", "Iwashi wa gin iro ni hikarimasu.", "Sardines shine silver."] },
  same: { id: "same", name: ["さめ と エイ", "same to ei", "a shark and a ray"], fact: ["さめは おおきいです。エイは ひらたいです。", "Same wa ookii desu. Ei wa hiratai desu.", "The shark is big. The ray is flat."], more: ["エイは さめの なかまです。", "Ei wa same no nakama desu.", "Rays are relatives of sharks."] },
  kumanomi: { id: "kumanomi", name: ["くまのみ", "kumanomi", "clownfish"], fact: ["くまのみは いそぎんちゃくと くらします。", "Kumanomi wa isoginchaku to kurashimasu.", "Clownfish live with sea anemones."], more: ["くまのみは ちいさい さかなです。", "Kumanomi wa chiisai sakana desu.", "Clownfish are small fish."] },
  kurage: { id: "kurage", name: ["くらげ", "kurage", "jellyfish"], fact: ["くらげは ゆっくり およぎます。", "Kurage wa yukkuri oyogimasu.", "Jellyfish swim slowly."], more: ["くらげには ほねが ありません。", "Kurage ni wa hone ga arimasen.", "Jellyfish have no bones."] },
  pengin: { id: "pengin", name: ["ペンギン", "pengin", "penguins"], fact: ["ペンギンは とりですが、そらを とびません。", "Pengin wa tori desu ga, sora o tobimasen.", "Penguins are birds, but they do not fly."], more: ["ペンギンは およぐのが じょうずです。", "Pengin wa oyogu no ga jouzu desu.", "Penguins are good swimmers."] },
  kame: { id: "kame", name: ["うみがめ", "umigame", "a sea turtle"], fact: ["うみがめは うみで くらします。", "Umigame wa umi de kurashimasu.", "Sea turtles live in the sea."], more: ["うみがめは すなはまで たまごを うみます。", "Umigame wa sunahama de tamago o umimasu.", "Sea turtles lay eggs on sandy beaches."] },
};

type Paint = (g: CanvasRenderingContext2D, r: Draw, t: number) => void;
/** A picture that is painted again as time passes. */
function moving(w: number, h: number, paint: Paint) {
  let t = 0;
  const img = make(w, h, () => {});
  const g = img.getContext("2d")!;
  const r: Draw = (x, y, rw, rh, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), rw, rh); };
  const step = (dt: number) => { t += dt; g.clearRect(0, 0, w, h); paint(g, r, t); };
  step(0);
  return { img, step };
}
const fish = (r: Draw, x: number, y: number, way: number, colour: string, big = 1) => {
  r(x - 3 * big, y - big, 6 * big, 2 * big + 1, colour); r(x - way * 5 * big, y - 2 * big, 2 * big, 4 * big + 1, colour); r(x + way * 2 * big, y - big, 1, 1, INK);
};
/** Swims from one side to the other and back. */
const swim = (t: number, speed: number, from: number, span: number) => { const p = (((t * speed + from) % (span * 2)) + span * 2) % (span * 2); return p < span ? [p, 1] : [span * 2 - p, -1]; };
const water = (r: Draw, w: number, h: number, t: number) => {
  box(r, 0, 0, w, h, DARK_WOOD); r(3, 3, w - 6, h - 6, BLUE); r(3, 3, w - 6, 8, LIGHT_BLUE); r(3, h - 9, w - 6, 6, "#E8D3A0");
  for (let i = 0; i < 4; i++) r(6 + ((i * 29 + 11) % (w - 14)), h - 10 - ((t * 9 + i * 13) % (h - 16)), 2, 2, WHITE);
};

/** A question, the tank that answers it, and two that do not. */
const QUIZ: [ask: Line, right: string, ...wrong: string[]][] = [
  [["とりは どれですか。", "Tori wa dore desu ka.", "Which one is a bird?"], "pengin", "kame", "same"],
  [["ほねが ないのは どれですか。", "Hone ga nai no wa dore desu ka.", "Which one has no bones?"], "kurage", "iwashi", "kumanomi"],
  [["いそぎんちゃくと くらすのは どれですか。", "Isoginchaku to kurasu no wa dore desu ka.", "Which one lives with sea anemones?"], "kumanomi", "iwashi", "kurage"],
];
const aquarium: RoomMaker = (game) => {
  const umino = actor("umino", 266, 188);
  game.item("にゅうじょうけん", { ja: "にゅうじょうけん", romaji: "nyuujouken", en: "entry ticket", icon: paperArt(16, 11, "#CFE0FA") });
  const has = () => flag(game, "aqua", "") === today();
  const tanks = {
    iwashi: moving(90, 44, (g, r, t) => { water(r, 90, 44, t); for (let i = 0; i < 16; i++) { const [x, way] = swim(t, 16, i * 4 + (i % 3) * 7, 68); fish(r, 10 + x, 10 + (i * 7) % 22 + Math.sin(t * 2 + i), way, i % 3 ? "#DCE6F8" : WHITE); } }),
    same: moving(90, 44, (g, r, t) => {
      water(r, 90, 44, t);
      const [x, way] = swim(t, 9, 0, 56);
      fish(r, 18 + x, 17, way, STONE, 3); r(15 + x, 10, 6, 5, STONE); r(18 + x, 8, 3, 3, STONE);
      const [x2, w2] = swim(t, 6, 30, 58);
      oval(g, 16 + x2, 30 + Math.sin(t) * 2, 10, 4, DARK_WISTERIA); r(16 + x2 - w2 * 17, 30 + Math.sin(t) * 2, 8, 1, DARK_WISTERIA);
    }),
    kumanomi: moving(90, 44, (g, r, t) => {
      water(r, 90, 44, t);
      for (let i = 0; i < 9; i++) { const x = 38 + i * 3, lean = Math.sin(t * 2 + i) * 3; r(x, 27, 2, 8, DEEP_PINK); r(x + lean / 2, 22, 2, 6, DEEP_PINK); r(x + lean, 20, 2, 3, PINK); }
      for (let i = 0; i < 3; i++) { const [x, way] = swim(t, 7 + i * 2, i * 40, 62); const y = 12 + i * 8 + Math.sin(t * 3 + i) * 2; fish(r, 14 + x, y, way, CORAL, 1.5); r(13 + x, y - 1.5, 2, 4, WHITE); }
    }),
    kurage: moving(34, 60, (g, r, t) => {
      box(r, 0, 0, 34, 6, STONE); box(r, 2, 5, 30, 48, "#3F3A8C"); box(r, 0, 52, 34, 8, STONE);
      for (const [i, [x, y]] of [[11, 16], [23, 28], [13, 40]].entries()) {
        const up = y + Math.sin(t * 1.2 + i * 2) * 4;
        oval(g, x, up, 6, 4, i === 1 ? PINK : LILAC); r(x - 6, up, 12, 2, i === 1 ? PINK : LILAC);
        for (let k = -4; k <= 4; k += 4) r(x + k + Math.sin(t * 3 + k + i), up + 3, 1, 6, WHITE);
      }
    }),
    pengin: moving(96, 52, (g, r, t) => {
      oval(g, 48, 34, 47, 17, INK); oval(g, 48, 33, 45, 15, LIGHT_BLUE); oval(g, 30, 32, 24, 11, WHITE); oval(g, 27, 30, 18, 7, "#EEF2FF");
      const bird = (x: number, y: number) => { oval(g, x, y, 6, 9, INK); oval(g, x, y + 2, 3.5, 6, WHITE); r(x - 3, y - 5, 2, 2, WHITE); r(x + 1, y - 5, 2, 2, WHITE); r(x - 2, y - 5, 1, 1, INK); r(x + 2, y - 5, 1, 1, INK); r(x - 1, y - 3, 3, 2, GOLD); r(x - 4, y + 9, 3, 1, GOLD); r(x + 2, y + 9, 3, 1, GOLD); };
      const [x] = swim(t, 5, 0, 16);
      bird(18 + x, 22 + (Math.floor(t * 4) % 2)); bird(44, 24);
      const [sx, way] = swim(t, 14, 10, 22);
      oval(g, 62 + sx, 36, 8, 4, INK); r(62 + sx + way * 6, 33, 2, 2, GOLD); r(56 + sx - way * 6, 38, 10, 1, WHITE);
    }),
    kame: moving(68, 40, (g, r, t) => {
      water(r, 68, 40, t);
      const [x, way] = swim(t, 6, 0, 36), cx = 16 + x, cy = 18 + Math.sin(t * 1.5) * 3, flap = Math.floor(t * 2) % 2 * 3;
      r(cx - 8, cy + 3 + flap, 5, 2, "#E8D3A0"); r(cx + 4, cy + 3 + flap, 5, 2, "#E8D3A0"); oval(g, cx + way * 11, cy, 4, 3, "#E8D3A0");
      oval(g, cx, cy, 10, 7, INK); oval(g, cx, cy, 9, 6, DARK_GOLD); r(cx - 4, cy - 3, 3, 3, GOLD); r(cx + 2, cy - 3, 3, 3, GOLD); r(cx - 1, cy + 1, 3, 3, GOLD);
      r(cx + way * 12, cy - 1, 1, 2, INK);
    }),
  };

  /** Which tanks she has already heard about on this visit, so a second look tells something new. */
  const told = new Set<string>();
  function look(c: Creature) {
    if (!has()) return tell(game, "うみのさん", ["さきに にゅうじょうけんを かって ください。", "Saki ni nyuujouken o katte kudasai.", "Please buy a ticket first."], umino.img);
    const seen = flag<string[]>(game, "aquaSeen", []);
    const now = seen.includes(c.id) ? seen : [...seen, c.id];
    remember(game, "aquaSeen", now);
    const fact = told.has(c.id) ? c.more : c.fact;
    if (!told.delete(c.id)) told.add(c.id);
    game.say(c.name[0], `${c.name[0]}です。${fact[0]}`, `${c.name[1]} desu. ${fact[1]}`, `Look, ${c.name[2]}! ${fact[2]}`);
    if (now !== seen) game.toast(`スタンプ ${now.length}/6`);
  }
  /** One question about the tanks before the prize. A wrong answer only asks again. */
  function quiz(n: number, wrong: boolean) {
    const [question, right, ...others] = QUIZ[n];
    ask(game, "うみのさん", wrong ? ["ちがいます。もういちど。", "Chigaimasu. Mou ichido.", `Not that one. ${question[2]}`] : question, shuffle([right, ...others]).map((id) => {
      const [ja, romaji, en] = CREATURES[id].name;
      return reply([ja, romaji, en], () => {
        if (id !== right) { game.chime("bad"); return quiz(n, true); }
        remember(game, "aquaPrize", today()); game.give("postcard"); game.chime("good");
        tell(game, "うみのさん", ["せいかいです！はがきを どうぞ。", "Seikai desu! Hagaki o douzo.", "Correct! Here is a postcard."], umino.img);
      });
    }));
  }
  function booth() {
    const seen = flag<string[]>(game, "aquaSeen", []);
    if (!has()) return ask(game, "きっぷうりば", ["いらっしゃいませ。おとな ひとり せんにひゃくえんです。", "Irasshaimase. Otona hitori sen nihyaku en desu.", `Welcome. It is ¥${TICKET.toLocaleString("en")} per adult.`], [
      { ...reply(["おとな いちまい おねがいします", "otona ichimai onegai shimasu", "one adult, please"], () => {
        if (!game.pay(TICKET)) return tell(game, "うみのさん", ["おかねが たりないようです。がっこうの クイズで もらえますよ。", "Okane ga tarinai you desu. Gakkou no kuizu de moraemasu yo.", "You seem short of money. The school quiz pays pocket money."], umino.img);
        remember(game, "aqua", today()); remember(game, "aquaSeen", []); game.take("にゅうじょうけん", game.save.bag["にゅうじょうけん"] ?? 0); game.give("にゅうじょうけん"); game.chime("coin");
        tell(game, "うみのさん", ["こちら、チケットです。スタンプを むっつ あつめて くださいね。", "Kochira, chiketto desu. Sutanpu o muttsu atsumete kudasai ne.", "Here is your ticket. Look at all six tanks to collect six stamps."], umino.img);
      }), end: `¥${TICKET.toLocaleString("en")}` },
    ]);
    if (seen.length >= 6 && flag(game, "aquaPrize", "") !== today()) {
      return quiz(Math.floor(Math.random() * QUIZ.length), false);
    }
    tell(game, "うみのさん", ["ごゆっくり ごらん ください。", "Goyukkuri goran kudasai.", `Enjoy looking around. (Stamps: ${seen.length}/6)`], umino.img);
  }

  const room: Room = {
    ja: "すいぞくかん", name: "Aquarium", w: 320, h: 228, floor: ["#4C4A86", "#45437C"], wall: "#2F2C5E",
    people: [umino, actor("mei", 200, 182)],
    things: [
      flat(tanks.iwashi.img, 58, 48), flat(tanks.same.img, 160, 48), flat(tanks.kumanomi.img, 262, 48),
      flat(label("いわし", 7, "#CFE0FA"), 58, 57), flat(label("さめ・エイ", 7, "#CFE0FA"), 160, 57), flat(label("くまのみ", 7, "#CFE0FA"), 262, 57),
      thing(tanks.kurage.img, 36, 136, [34, 14]), flat(label("くらげ", 7, "#CFE0FA"), 36, 149),
      thing(tanks.pengin.img, 160, 134, [88, 30]), flat(label("ペンギン", 7, "#CFE0FA"), 160, 147),
      thing(tanks.kame.img, 278, 130, [68, 16]), flat(label("うみがめ", 7, "#CFE0FA"), 278, 143),
      thing(counterArt(60, "#4F7BD9", WHITE), 266, 204, [60, 14]), on(label("きっぷ", 8), 266, 203, 204),
      thing(benchArt(46, "#A98BEB"), 52, 196, [46, 10]),
    ],
    spots: [
      spot(58, 72, "Look", "いわし", () => look(CREATURES.iwashi)),
      spot(160, 72, "Look", "さめ", () => look(CREATURES.same)),
      spot(262, 72, "Look", "くまのみ", () => look(CREATURES.kumanomi)),
      spot(42, 160, "Look", "くらげ", () => look(CREATURES.kurage)),
      spot(160, 160, "Look", "ペンギン", () => look(CREATURES.pengin)),
      spot(270, 158, "Look", "うみがめ", () => look(CREATURES.kame)),
      spot(248, 213, "Buy", "きっぷ", booth, { reach: 12 }),
    ],
    update(dt) { for (const tank of Object.values(tanks)) tank.step(dt); },
  };
  dropLost(game, room, "aquarium", 100, 104);
  return room;
};

/* ── じんじゃ ── */
const TEMIZU: Line[] = [
  ["ひだりてを あらう", "hidarite o arau", "wash the left hand (ladle in the right)"],
  ["みぎてを あらう", "migite o arau", "wash the right hand"],
  ["くちを すすぐ", "kuchi o susugu", "rinse the mouth with water from your left palm"],
  ["もういちど ひだりてを あらう", "mou ichido hidarite o arau", "wash the left hand again"],
  ["ひしゃくの えを あらう", "hishaku no e o arau", "tip the ladle up to rinse its handle"],
];
const PRAY: Line[] = [
  ["おさいせんを いれる", "osaisen o ireru", "put the coin in the box"],
  ["すずを ならす", "suzu o narasu", "ring the bell"],
  ["にかい おじぎする", "nikai ojigi suru", "bow twice"],
  ["にかい てを たたく", "nikai te o tataku", "clap twice"],
  ["おねがいを する", "onegai o suru", "make your wish with hands together"],
  ["いちど おじぎする", "ichido ojigi suru", "bow once more"],
];
const FORTUNES: [string, string, string, string][] = [
  ["大吉", "だいきち", "daikichi", "great luck"], ["中吉", "ちゅうきち", "chuukichi", "middle luck"], ["小吉", "しょうきち", "shoukichi", "small luck"],
  ["吉", "きち", "kichi", "luck"], ["末吉", "すえきち", "suekichi", "luck later on"], ["凶", "きょう", "kyou", "bad luck"],
];
const WISHES: Line[] = [
  ["にほんごが じょうずに なりますように", "nihongo ga jouzu ni narimasu you ni", "may I get good at Japanese"],
  ["みんなが げんきで いますように", "minna ga genki de imasu you ni", "may everyone stay well"],
  ["ともだちが たくさん できますように", "tomodachi ga takusan dekimasu you ni", "may I make many friends"],
  ["おいしい さかなが たべられますように", "oishii sakana ga taberaremasu you ni", "may I get to eat tasty fish"],
];
const OMIKUJI = 100, EMA = 500, SAISEN = 5;

const shrine: RoomMaker = (game) => {
  const miko = actor("miko", 262, 110);
  let washed = false, fortune = flag(game, "fortune", -1), tied = false;
  const hold = (n: number) => { fortune = n; remember(game, "fortune", n); };

  const hall = make(132, 82, (g, r) => {
    box(r, 16, 22, 100, 60, CREAM); for (const x of [18, 40, 87, 108]) box(r, x, 24, 7, 58, RED);
    r(48, 34, 36, 36, INK); r(50, 36, 32, 34, COCOA); r(65, 36, 2, 34, DARK_WOOD);
    for (let y = 0; y < 22; y++) { const wide = 76 + y * 2.4; r(66 - wide / 2, 4 + y, wide, 1, y % 4 === 3 ? DARK_WISTERIA : "#4B4470"); r(66 - wide / 2, 4 + y, 1, 1, INK); r(65 + wide / 2, 4 + y, 1, 1, INK); }
    box(r, 24, 0, 84, 6, GOLD); box(r, 2, 25, 128, 4, DARK_CORAL);
    // The straw rope and its paper.
    r(30, 32, 72, 3, "#E8C9A0"); r(30, 35, 72, 1, INK); for (const x of [38, 54, 76, 92]) { r(x, 36, 3, 4, WHITE); r(x + 2, 40, 3, 4, WHITE); }
    oval(g, 66, 40, 5, 5, INK); oval(g, 66, 40, 4, 4, GOLD); for (let y = 45; y < 66; y++) r(65, y, 3, 1, y % 4 < 2 ? RED : WHITE);
  });
  const offering = make(38, 18, (_, r) => { box(r, 0, 0, 38, 18, WOOD); r(2, 2, 34, 3, COCOA); for (let x = 5; x < 34; x += 5) r(x, 1, 2, 5, DARK_WOOD); r(2, 8, 34, 1, DARK_WOOD); r(15, 10, 8, 5, GOLD); });
  const basin = moving(52, 34, (g, r, t) => {
    r(4, 6, 3, 18, DARK_WOOD); r(45, 6, 3, 18, DARK_WOOD); box(r, 0, 0, 52, 7, "#4B4470");
    box(r, 4, 18, 44, 16, STONE); r(7, 20, 38, 6, LIGHT_BLUE); r(8 + (t * 8) % 30, 22, 4, 1, WHITE);
    r(23, 9, 4, 4, DARK_WOOD); r(25, 13, 1, 7 + (Math.floor(t * 6) % 2), WHITE);
    for (const x of [10, 34]) { r(x, 15, 8, 2, WOOD); box(r, x + 6, 12, 6, 6, "#E8C9A0"); }
  });
  const stand = make(36, 24, (_, r) => { box(r, 0, 8, 36, 16, DARK_CORAL); r(2, 15, 32, 1, INK); box(r, 4, 0, 10, 12, RED); r(8, 2, 2, 3, GOLD); box(r, 18, 4, 14, 6, WHITE); r(20, 6, 10, 1, RED); });
  const plate = (r: Draw, x: number, y: number) => { r(x + 3, y - 2, 1, 2, RED); box(r, x, y, 9, 7, "#E8C9A0"); r(x + 2, y + 2, 5, 1, COCOA); r(x + 2, y + 4, 3, 1, COCOA); };
  const hung = () => flag(game, "ema", 0);
  const rack = make(54, 36, () => {});
  const drawRack = () => {
    const g = rack.getContext("2d")!;
    const r: Draw = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    box(r, 0, 2, 54, 5, "#4B4470"); r(3, 6, 3, 30, DARK_WOOD); r(48, 6, 3, 30, DARK_WOOD); r(6, 11, 42, 1, COCOA); r(6, 23, 42, 1, COCOA);
    const spots = [[8, 13], [30, 13], [19, 25], [40, 13], [8, 25], [30, 25], [19, 13], [40, 25]];
    for (const [x, y] of spots.slice(0, 3 + Math.min(5, hung()))) plate(r, x, y);
  };
  drawRack();
  const knots = make(34, 28, () => {});
  const drawKnots = () => {
    const g = knots.getContext("2d")!;
    const r: Draw = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    r(2, 2, 3, 26, DARK_WOOD); r(29, 2, 3, 26, DARK_WOOD);
    for (const y of [6, 16]) { r(2, y, 30, 1, INK); for (let x = 6; x < 28; x += 4) { r(x, y - 2, 2, 5, WHITE); r(x + 1, y + 3, 1, 2, STONE); } }
    if (tied) r(15, 24, 4, 3, PINK);
  };
  drawKnots();
  const post = () => make(10, 48, (_, r) => { box(r, 2, 6, 6, 40, RED); box(r, 1, 43, 8, 5, COCOA); });
  const beam = make(80, 14, (_, r) => { box(r, 0, 0, 80, 6, COCOA); box(r, 3, 5, 74, 4, RED); r(36, 9, 8, 5, GOLD); });
  const path = make(34, 122, (_, r) => { r(0, 0, 34, 122, "#B8ADB0"); for (let y = 0; y < 122; y += 14) r(0, y, 34, 1, "#A39699"); r(0, 0, 1, 122, "#A39699"); r(33, 0, 1, 122, "#A39699"); });
  const tree = (petal: string) => make(38, 46, (g, r) => { r(17, 24, 5, 22, DARK_WOOD); for (const [x, y, s] of [[19, 14, 13], [10, 21, 9], [29, 21, 9]]) { oval(g, x, y, s, s, INK); oval(g, x, y, s - 1, s - 1, petal); } for (let i = 0; i < 16; i++) r(6 + (i * 13) % 28, 7 + (i * 7) % 18, 2, 2, WHITE); });

  const lantern = () => make(16, 30, (_, r) => { box(r, 5, 0, 6, 4, STONE); box(r, 1, 3, 14, 5, STONE); box(r, 3, 7, 10, 9, STONE); r(6, 9, 4, 5, GOLD); box(r, 1, 15, 14, 4, STONE); box(r, 5, 18, 6, 9, STONE); box(r, 2, 26, 12, 4, STONE); });
  const say = (line: Line) => tell(game, "みこさん", line, miko.img);
  function wash() {
    inOrder(game, "てみず", TEMIZU, () => { washed = true; game.chime("good"); say(["きれいに なりましたね。どうぞ おまいり ください。", "Kirei ni narimashita ne. Douzo omairi kudasai.", "All clean. Please go and pray."]); });
  }
  function pray() {
    if (!washed) return say(["さきに てみずで てを あらって ください。", "Saki ni temizu de te o aratte kudasai.", "Wash your hands at the basin first, please."]);
    // Paid at the end, so closing the list halfway costs nothing.
    inOrder(game, "おまいり", PRAY, () => { const paid = game.pay(SAISEN); game.chime("bell"); tell(game, "タマ", ["おねがいを しました。", "Onegai o shimashita.", paid ? "I made my wish. (¥5 offered: ごえん sounds like the word for a good connection.)" : "I made my wish."]); });
  }
  function draw() {
    if (fortune >= 0) return result();
    ask(game, "おみくじ", ["おみくじは ひゃくえんです。", "Omikuji wa hyaku en desu.", "A fortune slip is ¥100."], [
      { ...reply(["おみくじを ひきます", "omikuji o hikimasu", "I will draw one"], () => {
        if (!game.pay(OMIKUJI)) return say(["おかねが たりないようです。また どうぞ。", "Okane ga tarinai you desu. Mata douzo.", "You seem short of money. Come again."]);
        game.chime("coin"); hold(Math.floor(Math.random() * FORTUNES.length)); result();
      }), end: "¥100" },
    ]);
  }
  function result() {
    const [kanji, kana, romaji, en] = FORTUNES[fortune], bad = kanji === "凶";
    ask(game, `おみくじ: ${kanji}`, [`${kana}です。`, `${romaji[0].toUpperCase()}${romaji.slice(1)} desu.`, `${kanji} (${kana}): ${en}.`], [
      reply(["むすびます", "musubimasu", "tie it on the rack"], () => { hold(-1); tied = true; drawKnots(); game.chime("pickup"); say(bad ? ["だいじょうぶ。これで わるい うんは ここに のこります。", "Daijoubu. Kore de warui un wa koko ni nokorimasu.", "Don't worry. People say the bad luck stays here now."] : ["いい ことが ありますように。", "Ii koto ga arimasu you ni.", "May good things come."]); }),
      reply(["もって かえります", "motte kaerimasu", "take it home"], () => {
        game.item(`おみくじ（${kanji}）`, { ja: `おみくじ（${kana}）`, romaji: `omikuji, ${romaji}`, en: `fortune: ${en}`, icon: paperArt(12, 16) });
        game.give(`おみくじ（${kanji}）`); hold(-1); game.chime("pickup"); say(["たいせつに して ください。", "Taisetsu ni shite kudasai.", "Look after it."]);
      }),
    ]);
  }
  function ema() {
    ask(game, "えま", ["えまは ごひゃくえんです。なにを かきますか。", "Ema wa gohyaku en desu. Nani o kakimasu ka.", "A wishing board is ¥500. What will you write?"], WISHES.map((w) => ({ ...reply(w, () => {
      if (!game.pay(EMA)) return say(["おかねが たりないようです。", "Okane ga tarinai you desu.", "You seem short of money. The school quiz pays pocket money."]);
      remember(game, "ema", hung() + 1); drawRack(); game.chime("good");
      tell(game, "タマ", [`「${w[0]}」と かいて、かけました。`, `"${w[1]}" to kaite, kakemashita.`, `I wrote "${w[2]}" and hung it up.`]);
    }), end: "¥500" })));
  }

  const room: Room = {
    ja: "じんじゃ", name: "Shrine", w: 320, h: 228, floor: ["#D9D0C4", "#D1C7BC"], wall: "#CFE0FA",
    people: [miko],
    things: [
      flat(path, 160, 224), flat(tree(PINK), 44, 56), flat(tree("#FF7F5C"), 276, 56), flat(tree(GOLD), 78, 52),
      thing(hall, 160, 84, [112, 26]), thing(offering, 160, 98, [38, 12]),
      thing(basin.img, 50, 134, [46, 14]), flat(label("てみず", 7), 50, 147),
      thing(stand, 262, 130, [36, 12]), flat(label("おみくじ", 7), 262, 142),
      thing(rack, 274, 184, [52, 10]), flat(label("えま", 7), 274, 196),
      thing(knots, 208, 130, [32, 8]), thing(lantern(), 112, 118, [12, 8]), thing(lantern(), 208, 172, [12, 8]), thing(lantern(), 112, 172, [12, 8]),
      thing(post(), 128, 210, [8, 8]), thing(post(), 192, 210, [8, 8]), thing(beam, 160, 174),
      thing(tree(PINK), 36, 214, [20, 10]), thing(tree(DEEP_PINK), 94, 76, [10, 8]),
    ],
    spots: [
      spot(160, 112, "Use", "おさいせん", pray),
      spot(50, 148, "Use", "てみず", wash),
      spot(262, 144, "Buy", "おみくじ", draw),
      spot(274, 198, "Buy", "えま", ema),
      spot(208, 142, "Look", "むすびどころ", () => say(["ここに おみくじを むすびます。", "Koko ni omikuji o musubimasu.", "Fortune slips are tied here."])),
      spot(160, 198, "Use", "とりい", () => tell(game, "タマ", ["とりいの まえで、いちど おじぎします。", "Torii no mae de, ichido ojigi shimasu.", "At the torii gate, I bow once. The middle of the path is left for the gods."])),
    ],
    update(dt) { basin.step(dt); },
  };
  dropLost(game, room, "shrine", 104, 184);
  return room;
};

/* ── おんせん ── */
const BATH_FEE = 800, FAMILY_FEE = 1000, MILK = 150, CHAIR = 100;
/** This visit, kept while she goes between the front room and the bath. */
const visit = { shoes: false, paid: false, family: false, bath: "" as "" | "women" | "family", washed: false, soaked: false };

const curtain = (colour: string, mark: string, name: string) => make(46, 44, (g, r) => {
  box(r, 0, 0, 46, 44, DARK_WOOD); r(4, 6, 38, 36, COCOA); r(2, 3, 42, 3, WOOD);
  for (const x of [4, 17, 30]) box(r, x, 5, 12, 28, colour);
  g.fillStyle = WHITE; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "900 16px 'Zen Kaku Gothic New',sans-serif"; g.fillText(mark, 23, 18);
  g.font = "900 7px 'Zen Kaku Gothic New',sans-serif"; g.fillText(name, 23, 39);
});

const onsen: RoomMaker = (game) => {
  const okami = actor("okami", 58, 100);
  game.item("フルーツぎゅうにゅう", { ja: "フルーツぎゅうにゅう", romaji: "furuutsu gyuunyuu", en: "fruit milk" });
  const say = (line: Line) => tell(game, "おかみさん", line, okami.img);
  // Money already handed over is remembered until she leaves, so a reload does not charge twice.
  Object.assign(visit, flag(game, "onsenPaid", { paid: visit.paid, family: visit.family }));
  const keepPaid = () => remember(game, "onsenPaid", { paid: visit.paid, family: visit.family });
  function shoes() {
    visit.shoes = !visit.shoes;
    game.chime("pickup");
    tell(game, "タマ", visit.shoes ? ["くつを ぬいで、げたばこに いれます。", "Kutsu o nuide, getabako ni iremasu.", "I take off my shoes and put them in the shoe locker."] : ["くつを はきます。", "Kutsu o hakimasu.", "I put my shoes on."]);
  }
  function front() {
    if (!visit.shoes) return say(["くつを ぬいで おあがり ください。", "Kutsu o nuide oagari kudasai.", "Please take your shoes off before coming up."]);
    if (visit.paid) return say(["ごゆっくり どうぞ。", "Goyukkuri douzo.", "Please enjoy your bath."]);
    ask(game, "ばんだい", ["いらっしゃいませ。おふろは タオルつきで はっぴゃくえんです。", "Irasshaimase. Ofuro wa taoru tsuki de happyaku en desu.", "Welcome. The bath is ¥800 with a towel."], [
      { ...reply(["おとな ひとり おねがいします", "otona hitori onegai shimasu", "one adult, please"], () => {
        if (!game.pay(BATH_FEE)) return say(["おかねが たりないようですね。", "Okane ga tarinai you desu ne.", "You seem short of money. The school quiz pays pocket money."]);
        visit.paid = true; keepPaid(); game.chime("coin");
        say(["ありがとうございます。タオルを どうぞ。おんなゆは あかい のれんです。", "Arigatou gozaimasu. Taoru o douzo. Onnayu wa akai noren desu.", "Thank you. Here is a towel. The women's bath is the red curtain."]);
      }), end: "¥800" },
    ]);
  }
  function enter(kind: "women" | "men" | "family") {
    if (visit.shoes === false) return say(["くつを ぬいで おあがり ください。", "Kutsu o nuide oagari kudasai.", "Please take your shoes off before coming up."]);
    if (!visit.paid) return say(["さきに うけつけで おしはらいを おねがいします。", "Saki ni uketsuke de oshiharai o onegai shimasu.", "Please pay at the front desk first."]);
    if (kind === "men") return say(["そちらは おとこゆです。タマさんは おんなゆへ どうぞ。", "Sochira wa otokoyu desu. Tama-san wa onnayu e douzo.", "That is the men's bath (男). Tama, the women's bath (女) is yours."]);
    const go = () => { visit.bath = kind; visit.washed = false; game.closeMenu(); game.enter("onsen-bath"); game.toast("Ready in the changing room (だついじょ)"); };
    if (kind === "women" || visit.family) return go();
    ask(game, "かぞくぶろ", ["かぞくぶろは かしきりで、べつに せんえん いただきます。", "Kazokuburo wa kashikiri de, betsu ni sen en itadakimasu.", "The family bath is private, ¥1,000 more."], [
      { ...reply(["おねがいします", "onegai shimasu", "yes, please"], () => (game.pay(FAMILY_FEE) ? (visit.family = true, keepPaid(), game.chime("coin"), go()) : say(["おかねが たりないようですね。", "Okane ga tarinai you desu ne.", "You seem short of money."]))), end: "¥1,000" },
      reply(["やめます", "yamemasu", "no, thank you"], () => game.closeMenu()),
    ]);
  }
  function milk() {
    ask(game, "れいぞうこ", ["おふろの あとは、つめたい ぎゅうにゅうですね。", "Ofuro no ato wa, tsumetai gyuunyuu desu ne.", "After a bath, a cold bottle of milk."], ([["フルーツぎゅうにゅう", "furuutsu gyuunyuu", "fruit milk"], ["コーヒーぎゅうにゅう", "koohii gyuunyuu", "coffee milk"], ["ぎゅうにゅう", "gyuunyuu", "milk"]] as Line[]).map((m) => ({ ...reply(m, () => {
      if (!game.pay(MILK)) return say(["おかねが たりないようですね。", "Okane ga tarinai you desu ne.", "You seem short of money."]);
      game.chime("coin");
      tell(game, "タマ", visit.soaked ? [`${m[0]}、おいしい！`, `${m[1]}, oishii!`, `The ${m[2]} is delicious after the bath!`] : [`${m[0]}を のみました。おふろの あとは もっと おいしいです。`, `${m[1]} o nomimashita. Ofuro no ato wa motto oishii desu.`, `I drank the ${m[2]}. It is even better after a bath.`]);
    }), end: `¥${MILK}` })));
  }

  function chair() {
    if (!visit.shoes) return say(["くつを ぬいで おあがり ください。", "Kutsu o nuide oagari kudasai.", "Please take your shoes off before coming up."]);
    ask(game, "マッサージいす", ["ひゃくえんを いれて ください。", "Hyaku en o irete kudasai.", "Please put in ¥100."], [
      { ...reply(["いれます", "iremasu", "put the coin in"], () => {
        if (!game.pay(CHAIR)) return say(["ひゃくえんを いれて ください。", "Hyaku en o irete kudasai.", "Please put in ¥100 (for the massage chair)."]);
        game.chime("coin"); tell(game, "タマ", ["ああ、きもちいい。", "Aa, kimochi ii.", "Ahh, that feels good."]);
      }), end: `¥${CHAIR}` },
      reply(["やめます", "yamemasu", "no, thank you"], () => game.closeMenu()),
    ]);
  }
  const lockers = make(52, 36, (_, r) => { box(r, 0, 0, 52, 36, DARK_WOOD); for (let y = 0; y < 3; y++) for (let x = 0; x < 4; x++) { box(r, 2 + x * 12, 2 + y * 11, 11, 11, WOOD); r(5 + x * 12, 4 + y * 11, 5, 2, COCOA); r(6 + x * 12, 8 + y * 11, 3, 1, INK); } });
  const fridge = make(30, 46, (_, r) => { box(r, 0, 0, 30, 46, WHITE); r(3, 4, 24, 34, "#CFE0FA"); for (let row = 0; row < 3; row++) { for (let i = 0; i < 5; i++) { box(r, 4 + i * 5, 7 + row * 11, 4, 8, [PINK, "#E8C9A0", WHITE][row]); r(5 + i * 5, 6 + row * 11, 2, 1, BLUE); } r(3, 15 + row * 11, 24, 1, STONE); } r(10, 41, 10, 2, STONE); });
  const massage = make(30, 34, (_, r) => { box(r, 4, 0, 22, 24, DARK_WISTERIA); box(r, 9, 3, 12, 6, WISTERIA); box(r, 0, 14, 7, 16, COCOA); box(r, 23, 14, 7, 16, COCOA); box(r, 5, 20, 20, 12, WISTERIA); });
  const mat = make(284, 40, (_, r) => { r(0, 0, 284, 40, "#B8ADB0"); for (let x = 0; x < 284; x += 20) r(x, 4, 1, 36, "#A39699"); r(0, 0, 284, 2, INK); r(0, 2, 284, 3, "#E0B080"); box(r, 126, 28, 32, 10, DARK_WOOD); });
  const room: Room = {
    ja: "おんせん", name: "Hot spring", w: 300, h: 224, floor: ["#D9B07A", "#CFA570"], wall: "#F8E8D0",
    people: [okami, actor("matsuda", 222, 122)],
    things: [
      flat(mat, 150, 220),
      flat(curtain("#4F7BD9", "男", "おとこゆ"), 70, 52), flat(curtain("#D63A4F", "女", "おんなゆ"), 150, 52), flat(curtain("#7657B8", "家族", "かぞくぶろ"), 232, 52),
      thing(counterArt(56, "#B07A4E"), 58, 118, [56, 14]), on(paperArt(14, 9), 46, 103, 118), on(art(fixtureArt("towel")), 74, 103, 118),
      thing(lockers, 40, 182, [52, 12]), thing(fridge, 276, 120, [30, 14]), thing(massage, 270, 180, [30, 14]),
      thing(benchArt(44, "#E8B878"), 222, 134, [44, 8]), thing(vaseArt("#FF7F5C"), 112, 72, [14, 8]), thing(vaseArt(), 190, 72, [14, 8]),
    ],
    spots: [
      spot(42, 192, "Use", "げたばこ", shoes),
      spot(58, 130, "Pay", "うけつけ", front),
      spot(70, 68, "Go in", "おとこゆ", () => enter("men")),
      spot(150, 68, "Go in", "おんなゆ", () => enter("women")),
      spot(232, 68, "Go in", "かぞくぶろ", () => enter("family")),
      spot(276, 134, "Buy", "ぎゅうにゅう", milk),
      spot(266, 194, "Sit", "マッサージいす", chair),
    ],
    leave() {
      if (visit.shoes) { game.say("おかみさん", "おきゃくさま、くつを おわすれですよ。", "Okyakusama, kutsu o owasure desu yo.", "Excuse me, you have forgotten your shoes.", okami.img); return false; }
      Object.assign(visit, { paid: false, family: false, bath: "", washed: false, soaked: false });
      keepPaid();
      return true;
    },
  };
  dropLost(game, room, "onsen", 120, 160);
  return room;
};

/** Behind the curtain. The mat at the bottom goes back to the front room. */
const bath: RoomMaker = (game) => {
  const family = visit.bath === "family";
  let soaking = false;
  const mural = make(200, 44, (g, r) => {
    box(r, 0, 0, 200, 44, "#9DB9F2");
    for (let y = 8; y < 36; y++) { const half = (y - 6) * 1.7; r(100 - half, y, half * 2, 1, y < 16 ? WHITE : DARK_WISTERIA); }
    r(94, 16, 3, 3, WHITE); r(104, 16, 3, 4, WHITE); oval(g, 164, 12, 7, 7, CORAL); r(2, 36, 196, 6, BLUE);
    for (let x = 8; x < 190; x += 22) r(x, 39, 10, 1, WHITE);
  });
  const fence = make(44, 44, (_, r) => { box(r, 0, 0, 44, 44, "#E8B878"); for (let x = 4; x < 44; x += 6) r(x, 1, 1, 42, DARK_WOOD); r(1, 10, 42, 3, DARK_WOOD); r(1, 30, 42, 3, DARK_WOOD); });
  const PW = 150, PH = 84;
  const pool = make(PW + 16, PH + 14, (g) => {
    oval(g, 83, 49, 82, 48, INK);
    for (let i = 0; i < 30; i++) { const a = (i / 30) * Math.PI * 2; oval(g, 83 + Math.cos(a) * 75, 49 + Math.sin(a) * 41, 9, 7, INK); oval(g, 83 + Math.cos(a) * 75, 48 + Math.sin(a) * 41, 8, 6, i % 3 ? STONE : "#A39699"); }
    oval(g, 83, 49, 70, 36, "#9DB9F2"); oval(g, 83, 52, 58, 28, "#B9CCF6");
  });
  /** The water in front of her once she is sitting in it. */
  const surface = make(52, 16, () => {});
  const sink = () => {
    const g = surface.getContext("2d")!;
    g.clearRect(0, 0, 52, 16);
    oval(g, 26, 7, 24, 7, "rgba(185,204,246,.96)");
    g.fillStyle = WHITE; g.fillRect(12, 4, 9, 1); g.fillRect(30, 6, 10, 1); g.fillRect(20, 10, 8, 1);
  };
  const station = make(20, 26, (_, r) => { box(r, 3, 0, 14, 14, "#DCCEFC"); r(5, 2, 10, 2, WHITE); box(r, 8, 6, 4, 6, STONE); box(r, 2, 15, 6, 8, PINK); r(4, 13, 2, 2, INK); box(r, 9, 17, 10, 7, WOOD); r(11, 19, 6, 1, DARK_WOOD); });
  const RULES: Line[] = [
    ["からだに おゆを かける", "karada ni oyu o kakeru", "pour warm water over yourself"],
    ["からだと かみを あらう", "karada to kami o arau", "wash your body and hair"],
    ["せっけんを よく ながす", "sekken o yoku nagasu", "rinse off all the soap"],
    ["タオルを おゆに いれないで はいる", "taoru o oyu ni irenaide hairu", "get in, keeping the towel out of the water"],
  ];
  const wash = () => inOrder(game, "あらいば", RULES.slice(0, 3), () => { visit.washed = true; game.chime("good"); tell(game, "タマ", ["きれいに なりました。おふろに はいりましょう。", "Kirei ni narimashita. Ofuro ni hairimashou.", "All clean. Now the bath."]); });
  function soak() {
    if (!visit.washed) return tell(game, "はりがみ", ["おふろに はいる まえに、からだを あらって ください。", "Ofuro ni hairu mae ni, karada o aratte kudasai.", "Please wash before getting into the bath."]);
    ask(game, "おふろ", ["タオルは どうしますか。", "Taoru wa dou shimasu ka.", "What about your towel?"], [
      reply(["あたまに のせる", "atama ni noseru", "rest it on your head"], () => {
        soaking = true; visit.soaked = true; sink(); game.chime("good");
        tell(game, "タマ", ["ああ、あたたかい。ごくらく ごくらく。", "Aa, atatakai. Gokuraku gokuraku.", "Ahh, warm. Pure bliss. (Don't stay in too long, and drink water after.)"]);
      }),
      reply(["おゆに いれる", "oyu ni ireru", "put it in the water"], () => tell(game, "はりがみ", ["タオルは おゆに いれないで ください。", "Taoru wa oyu ni irenaide kudasai.", "Please keep towels out of the water."])),
    ]);
  }
  const steam = (g: CanvasRenderingContext2D, t: number) => {
    g.fillStyle = "rgba(255,255,255,.55)";
    for (let i = 0; i < 9; i++) { const up = (t * 9 + i * 11) % 30; g.globalAlpha = 1 - up / 30; g.fillRect(Math.round(130 + ((i * 37) % 110) + Math.sin(t + i) * 4), Math.round(120 - up), 3, 5); }
    g.globalAlpha = 1;
    // A folded towel on her head while she soaks.
    if (soaking) { g.fillStyle = INK; g.fillRect(179, 114, 12, 5); g.fillStyle = WHITE; g.fillRect(180, 115, 10, 3); }
  };
  const room: Room = {
    ja: family ? "かぞくぶろ" : "おんなゆ", name: family ? "Family bath" : "Women's bath", w: 280, h: 216, floor: ["#C9C0C8", "#BFB5BE"], wall: "#E8B878",
    people: family ? [] : [actor("granny", 246, 90)],
    things: [
      flat(mural, 140, 48), flat(fence, 24, 50), flat(fence, 256, 50), flat(label(family ? "かしきり" : "おんなゆ", 8, "#FFF3DC"), 140, 56),
      thing(station, 30, 92, [20, 14]), thing(station, 30, 134, [20, 14]), thing(station, 30, 176, [20, 14]),
      flat(pool, 172, 170), thing(surface, 185, 143),
      thing(vaseArt(), 258, 190, [14, 8]),
    ],
    spots: [
      spot(54, 130, "Use", "あらいば", wash),
      spot(185, 134, "Use", "おふろ", soak),
    ],
    update() {
      // Rooms are not told where Tama is, but moving or tapping closes the speech box: that is her getting out.
      if (!soaking || !document.getElementById("talk")?.hidden) return;
      soaking = false;
      surface.getContext("2d")!.clearRect(0, 0, 52, 16);
    },
    draw: steam,
    leave() { game.enter("onsen"); return false; },
  };
  return room;
};

export const rooms = { aquarium, shrine, onsen, "onsen-bath": bath };
