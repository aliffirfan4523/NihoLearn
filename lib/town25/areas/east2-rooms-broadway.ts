/** Upstairs from the electric shop: a floor of small collectors' shops. Names are made up. */
import { BLUE, COCOA, CORAL, CREAM, DARK_WOOD, GOLD, INK, LIGHT_BLUE, PINK, RED, WHITE, WISTERIA, WOOD, actor, label, make, type Game, type Room, type RoomMaker } from "../rooms/api";
import { ask, box, counterArt, flat, floorMat, on, oval, reply, spot, tell, thing, type Line } from "../rooms/places-kit";

const shelf = (colours: string[], tall = 14) => make(72, 56, (_, r) => {
  box(r, 0, 0, 72, 56, DARK_WOOD); r(3, 3, 66, 50, "#5B3A2E");
  for (const y of [4, 22, 40]) { for (let x = 4, i = y; x < 66; x += 6, i++) box(r, x, y + (i % 3), 6, tall - (i % 3), colours[i % colours.length]); r(1, y + 14, 70, 3, WOOD); }
});
const robot = (body: string) => make(14, 18, (_, r) => { box(r, 3, 0, 8, 7, body); r(5, 2, 1, 2, INK); r(8, 2, 1, 2, INK); box(r, 2, 6, 10, 8, body); r(5, 8, 4, 3, GOLD); box(r, 3, 13, 3, 5, body); box(r, 8, 13, 3, 5, body); });
const arcade = () => make(24, 40, (g, r) => { box(r, 0, 0, 24, 40, "#4B4470"); box(r, 3, 4, 18, 14, INK); r(5, 6, 14, 10, LIGHT_BLUE); r(8, 10, 3, 3, RED); r(13, 8, 3, 3, GOLD); box(r, 2, 20, 20, 8, CORAL); oval(g, 8, 23, 2, 2, INK); oval(g, 16, 23, 2, 2, WHITE); });

const COLOURS: { thing: Line; colour: string }[] = [
  { thing: ["あかい ロボット", "akai robotto", "the red robot"], colour: RED },
  { thing: ["あおい ロボット", "aoi robotto", "the blue robot"], colour: BLUE },
  { thing: ["きいろい ロボット", "kiiroi robotto", "the yellow robot"], colour: GOLD },
  { thing: ["しろい ロボット", "shiroi robotto", "the white robot"], colour: WHITE },
];
const BOOKS: { title: Line; yen: number }[] = [
  { title: ["ねこの ぼうけん", "neko no bouken", "A Cat's Adventure"], yen: 200 },
  { title: ["そらの がっこう", "sora no gakkou", "The School in the Sky"], yen: 250 },
  { title: ["ふるい ロボット", "furui robotto", "The Old Robot"], yen: 300 },
];

export const broadway: RoomMaker = (game: Game): Room => {
  const bookman = actor("matsuda", 56, 100), toyman = actor("ken", 212, 100);
  const say = (who: string, line: Line, face = bookman) => tell(game, who, line, face.img);
  let want = -1;
  const books = () => ask(game, "ふるい まんが", ["どの まんがに しますか。", "Dono manga ni shimasu ka.", "Which comic will you take?"], [
    ...BOOKS.map((b) => reply([`${b.title[0]}を ください。`, `${b.title[1]} o kudasai.`, `"${b.title[2]}", please.`], () => {
      if (!game.pay(b.yen)) { game.chime("bad"); return say("ほんやさん", ["おかねが たりませんね。", "Okane ga tarimasen ne.", "You do not have enough money. Try the toy shop's little job."]); }
      game.chime("coin"); game.item(b.title[0], { ja: b.title[0], romaji: b.title[1], en: `a comic: ${b.title[2]}`, icon: make(12, 16, (_, r) => { box(r, 0, 0, 12, 16, CREAM); r(2, 2, 8, 6, CORAL); r(2, 10, 8, 1, COCOA); }) }); game.give(b.title[0]);
      say("ほんやさん", ["はい、いっさつね。まいど ありがとう！", "Hai, issatsu ne. Maido arigatou!", "Right, one book. Thanks! (Books are counted with さつ.)"]);
    }, `¥${b.yen}`)),
    reply(["みて いるだけです。", "Mite iru dake desu.", "I am only looking."], () => game.closeMenu()),
  ]);
  const toys = () => {
    if (want < 0) { want = Math.floor(Math.random() * COLOURS.length); const t = COLOURS[want].thing; return say("おもちゃやさん", [`てつだって ください。${t[0]}を とって ください。`, `Tetsudatte kudasai. ${t[1]} o totte kudasai.`, `Help me, please. Fetch me ${t[2]}. (Pay: ¥400)`], toyman); }
    const t = COLOURS[want].thing;
    ask(game, "たな", [`${t[0]}ですよ。どれですか。`, `${t[1]} desu yo. Dore desu ka.`, `${t[2][0].toUpperCase() + t[2].slice(1)}, remember. Which one is it?`],
      COLOURS.map((c, i) => ({ label: "これです", sub: "kore desu / this one", icon: robot(c.colour), pick: () => {
        if (i !== want) { game.chime("bad"); return say("おもちゃやさん", ["あ、それじゃないです。いろを よく みてね。", "A, sore ja nai desu. Iro o yoku mite ne.", "Ah, not that one. Look at the colour."], toyman); }
        want = -1; game.earn(400); game.chime("coin"); say("おもちゃやさん", ["そう、それです！ はい、よんひゃくえん。", "Sou, sore desu! Hai, yonhyaku en.", "Yes, that's the one! Here's ¥400."], toyman);
      } })));
  };
  return {
    ja: "コレクターがい", name: "Collectors' floor", w: 300, h: 214, floor: ["#C9C0C8", "#BFB5BE"], wall: "#FFD98A",
    people: [bookman, toyman],
    things: [
      flat(label("まんが", 9), 56, 22), flat(label("おもちゃ", 9, "#FFB938"), 228, 22),
      thing(shelf([CORAL, CREAM, WISTERIA, LIGHT_BLUE, PINK]), 56, 70, [72, 10]), thing(shelf([GOLD, BLUE, CREAM, RED], 12), 228, 70, [72, 10]),
      thing(counterArt(48, CORAL), 56, 110, [48, 10]), thing(counterArt(56, "#4F7BD9"), 228, 110, [56, 10]),
      on(robot(RED), 210, 96, 110), on(robot(BLUE), 228, 96, 110), on(robot(GOLD), 246, 96, 110),
      thing(arcade(), 24, 158, [24, 10]), thing(arcade(), 52, 158, [24, 10]),
      flat(floorMat(60, 26, "#AE98DC"), 150, 140), flat(label("かいだん ▼", 7), 268, 182),
    ],
    spots: [
      spot(56, 126, "Buy", "まんが", books),
      spot(212, 126, "Talk", "おもちゃやさん", toys),
      spot(38, 172, "Play", "ゲーム", () => { if (!game.pay(100)) return say("ほんやさん", ["おかねが たりませんね。", "Okane ga tarimasen ne.", "You do not have enough money."]); game.chime("coin"); tell(game, "タマ", ["なつかしい ゲームだ。おもしろい！", "Natsukashii geemu da. Omoshiroi!", "An old-time game. So fun! (¥100)"]); }),
      spot(268, 196, "Go down", "かいだん", () => game.enter("east2-denki")),
    ],
  };
};
