/** The school: change into indoor shoes at the entrance, sit at your desk and take the teacher's quiz. */
import { COCOA, CREAM, DARK_WOOD, INK, LIGHT_BLUE, RED, WHITE, WOOD, actor, art,  make, type Game, type Room, type RoomMaker } from "./api";
import { fixtureArt } from "@/lib/street/town-art";
import { ask, box, clockArt, flag, flat, pages, remember, reply, shuffle, spot, tell, thing, today, vaseArt, windowArt, type Line } from "./places-kit";
import { dropLost } from "./places-lost";

type Question = { show: string; ask: Line; right: string; wrong: string[]; said: string };
const HIRA = "あ a,い i,う u,え e,お o,か ka,き ki,く ku,さ sa,し shi,す su,た ta,ち chi,つ tsu,な na,ぬ nu,ね ne,は ha,ふ fu,ま ma,め me,や ya,ら ra,る ru,れ re,ろ ro,わ wa".split(",").map((s) => s.split(" "));
const KATA = "ア a,イ i,ウ u,エ e,オ o,カ ka,キ ki,ク ku,サ sa,シ shi,ス su,ソ so,タ ta,ツ tsu,ト to,ナ na,ニ ni,ハ ha,ヒ hi,マ ma,メ me,ラ ra,リ ri,ル ru,ワ wa,ン n".split(",").map((s) => s.split(" "));
const WORDS = "いぬ inu dog,ねこ neko cat,みず mizu water,ほん hon book,はな hana flower,そら sora sky,うみ umi sea,やま yama mountain,かさ kasa umbrella,くつ kutsu shoes,えき eki station,あめ ame rain,つくえ tsukue desk,いす isu chair,せんせい sensei teacher,がっこう gakkou school,さかな sakana fish,とり tori bird".split(",").map((s) => s.split(" "));

/** Five questions: the reading of a kana, or the meaning of a word. */
function quiz(kind: "hira" | "kata" | "word"): Question[] {
  const pool = kind === "hira" ? HIRA : kind === "kata" ? KATA : WORDS;
  const answer = kind === "word" ? 2 : 1;
  const line: Line = kind === "word" ? ["これは どういう いみですか。", "Kore wa dou iu imi desu ka.", "What does this mean?"] : ["これは なんと よみますか。", "Kore wa nanto yomimasu ka.", "How do you read this?"];
  return shuffle(pool).slice(0, 5).map((p) => ({ show: p[0], ask: line, right: p[answer], wrong: shuffle(pool.filter((q) => q[answer] !== p[answer])).slice(0, 2).map((q) => q[answer]), said: p[0] }));
}

/** Three paid quizzes a day. With less than ¥500 she is always paid, so nobody is ever stuck. */
const PAID_A_DAY = 3, POOR = 500;
type Paid = { day: string; n: number };
const paidToday = (game: Game) => { const p = flag<Paid>(game, "school", { day: "", n: 0 }); return p.day === today() ? p.n : 0; };

const school: RoomMaker = (game) => {
  const sensei = actor("teacher", 112, 80), ken = actor("ken", 110, 115), yui = actor("yui", 190, 116);
  let slippers = false, seated = false;

  const board = make(134, 38, (g, r) => {
    box(r, 0, 0, 134, 36, WOOD); r(3, 3, 128, 30, "#3F3A5C"); r(2, 34, 130, 4, DARK_WOOD); r(20, 33, 8, 2, WHITE); r(32, 33, 8, 2, "#FFC2CF");
    g.fillStyle = WHITE; g.font = "700 10px 'Klee One','Zen Kaku Gothic New',sans-serif"; g.textAlign = "center";
    g.fillText("あ い う え お", 67, 15); g.fillText("か き く け こ", 67, 28);
  });
  const desk = (mine: boolean) => make(30, 22, (_, r) => {
    box(r, 0, 0, 30, 10, mine ? "#E0B080" : WOOD); r(2, 2, 26, 1, "rgba(255,255,255,.45)");
    r(2, 9, 3, 13, INK); r(25, 9, 3, 13, INK); box(r, 6, 9, 18, 7, DARK_WOOD);
    if (mine) { box(r, 8, 1, 13, 7, WHITE); r(10, 3, 9, 1, "#9DB9F2"); r(10, 5, 9, 1, "#9DB9F2"); r(22, 2, 6, 2, "#FFB938"); }
    else { box(r, 9, 2, 9, 6, CREAM); r(20, 3, 6, 2, RED); }
  });
  const lockers = () => make(66, 34, (_, r) => {
    box(r, 0, 0, 66, 34, DARK_WOOD);
    for (let y = 0; y < 3; y++) for (let x = 0; x < 4; x++) {
      box(r, 2 + x * 16, 2 + y * 10, 14, 10, COCOA);
      if ((x + y * 3) % 4 !== 1) { r(4 + x * 16, 8 + y * 10, 4, 3, (x + y) % 2 ? "#4F7BD9" : WHITE); r(9 + x * 16, 8 + y * 10, 4, 3, (x + y) % 2 ? "#4F7BD9" : WHITE); }
    }
  });
  /** The stone floor inside the door, where shoes stay, and the wooden step up. */
  const genkan = make(292, 44, (_, r) => {
    r(0, 0, 292, 44, "#B8ADB0"); for (let x = 0; x < 292; x += 22) r(x, 6, 1, 38, "#A39699"); r(0, 24, 292, 1, "#A39699");
    r(0, 0, 292, 2, INK); r(0, 2, 292, 5, "#E0B080"); r(0, 7, 292, 2, INK);
    box(r, 130, 32, 32, 10, DARK_WOOD); r(132, 34, 28, 6, WOOD);
  });
  const rack = make(26, 18, (_, r) => {
    box(r, 0, 4, 26, 14, DARK_WOOD);
    for (let i = 0; i < 4; i++) { box(r, 2 + i * 6, 1, 5, 10, i % 2 ? LIGHT_BLUE : "#FFC2CF"); }
  });

  function change() {
    if (!slippers) {
      slippers = true;
      game.chime("pickup");
      tell(game, "タマ", ["くつを ぬいで、うわばきを はきます。", "Kutsu o nuide, uwabaki o hakimasu.", "I take off my shoes and put on indoor school shoes."]);
    } else {
      slippers = false; seated = false;
      game.chime("pickup");
      tell(game, "タマ", ["うわばきを ぬいで、くつを はきます。", "Uwabaki o nuide, kutsu o hakimasu.", "I take off my indoor shoes and put my shoes on."]);
    }
  }

  function lesson() {
    const left = Math.max(0, PAID_A_DAY - paidToday(game));
    const note: Line = left || game.save.yen < POOR ? ["クイズを しましょう。なにが いいですか。", "Kuizu o shimashou. Nani ga ii desu ka.", `Let's do a quiz. Which one? (Pocket money lessons left today: ${left}${game.save.yen < POOR ? ", but you are short, so I will pay you" : ""})`]
      : ["きょうの おこづかいは おわりです。れんしゅうは できますよ。", "Kyou no okozukai wa owari desu. Renshuu wa dekimasu yo.", "No more pocket money today, but you can still practise."];
    ask(game, "せんせい", note, [
      reply(["ひらがな", "hiragana", "read hiragana"], () => question(quiz("hira"), 0, 0)),
      reply(["カタカナ", "katakana", "read katakana"], () => question(quiz("kata"), 0, 0)),
      reply(["ことば", "kotoba", "word meanings"], () => question(quiz("word"), 0, 0)),
    ]);
  }
  function question(list: Question[], i: number, score: number) {
    const q = list[i];
    ask(game, `もんだい ${i + 1}/5: 「${q.show}」`, q.ask, shuffle([q.right, ...q.wrong]).map((choice) => ({
      label: choice,
      pick: () => {
        const ok = choice === q.right, now = score + (ok ? 1 : 0);
        game.chime(ok ? "good" : "bad");
        const after: Line = ok ? ["せいかいです！", "Seikai desu!", `Correct! 「${q.show}」 is "${q.right}".`] : ["ざんねん。", "Zannen.", `Not quite. 「${q.show}」 is "${q.right}".`];
        ask(game, `もんだい ${i + 1}/5`, after, [{ label: i < 4 ? "つぎ" : "おわり", sub: i < 4 ? "tsugi / Next" : "owari / Finish", pick: () => (i < 4 ? question(list, i + 1, now) : finish(now)) }]);
        game.speak(`${q.said}。${after[0]}`);
      },
    })));
  }
  function finish(score: number) {
    const poor = game.save.yen < POOR, n = paidToday(game);
    let pay = score === 5 ? 500 : score === 4 ? 350 : score === 3 ? 250 : 0;
    if (n >= PAID_A_DAY && !poor) pay = 0;
    if (poor) pay = Math.max(pay, 150);
    if (pay) {
      game.earn(pay);
      game.chime("coin");
      remember(game, "school", { day: today(), n: n + 1 });
      game.toast(`Pocket money +¥${pay}`);
    }
    const line: Line = score === 5 ? ["まんてんです！すごいですね。", "Manten desu! Sugoi desu ne.", `Full marks! Amazing. (5/5${pay ? `, ¥${pay}` : ""})`]
      : score >= 3 ? ["よくできました。", "Yoku dekimashita.", `Well done. (${score}/5${pay ? `, ¥${pay}` : ""})`]
      : ["もういちど がんばりましょう。", "Mou ichido ganbarimashou.", `Let's try once more. (${score}/5${pay ? `, ¥${pay} for trying` : ", you need 3 for pocket money"})`];
    ask(game, "せんせい", line, [
      reply(["もういちど", "mou ichido", "once more"], lesson),
      reply(["ありがとうございました", "arigatou gozaimashita", "thank you (for the lesson)"], () => tell(game, "せんせい", ["また あした。", "Mata ashita.", "See you tomorrow."], sensei.img)),
    ]);
  }

  const notYet = () => tell(game, "せんせい", ["まず、くつを ぬいで ください。", "Mazu, kutsu o nuide kudasai.", "First, take your shoes off, please. The shoe lockers are by the door."], sensei.img);

  const room: Room = {
    ja: "がっこう", name: "School", w: 300, h: 220, floor: ["#D9A875", "#CF9C69"], wall: "#FFF3DC",
    people: [sensei, ken, yui],
    things: [
      flat(board, 156, 46), flat(windowArt(40, 34), 40, 42), flat(windowArt(40, 34), 262, 42), flat(clockArt(), 232, 22),
      flat(genkan, 150, 216),
      thing(make(48, 24, (_, r) => { box(r, 0, 0, 48, 8, WOOD); box(r, 2, 7, 44, 17, DARK_WOOD); r(8, 1, 12, 5, CREAM); r(30, 2, 8, 3, RED); }), 156, 92, [48, 14]),
      thing(vaseArt(), 278, 76, [14, 8]),
      thing(art(fixtureArt("schoolbag")), 20, 122, [14, 6]), thing(art(fixtureArt("schoolbag")), 281, 152, [14, 6]),
      thing(desk(false), 56, 124, [30, 9]), thing(desk(false), 110, 124, [30, 9]), thing(desk(false), 190, 124, [30, 9]), thing(desk(false), 244, 124, [30, 9]),
      thing(desk(false), 56, 154, [30, 9]), thing(desk(false), 110, 154, [30, 9]), thing(desk(true), 190, 154, [30, 9]), thing(desk(false), 244, 154, [30, 9]),
      thing(lockers(), 48, 198, [66, 12]), thing(lockers(), 252, 198, [66, 12]), thing(rack, 104, 186, [26, 8]),
    ],
    spots: [
      spot(48, 207, "Use", "げたばこ", change),
      spot(112, 96, "Talk", "せんせい", () => {
        if (!slippers) return notYet();
        if (!seated) return tell(game, "せんせい", ["どうぞ、すわって ください。", "Douzo, suwatte kudasai.", "Please take a seat. Yours is the desk with the white notebook."], sensei.img);
        lesson();
      }),
      spot(190, 138, "Sit", "わたしの せき", () => {
        if (!slippers) return notYet();
        seated = true;
        pages(game, "せんせい", [
          ["きりつ、れい。おはようございます。", "Kiritsu, rei. Ohayou gozaimasu.", "Stand, bow. Good morning. (How a class begins.)"],
          ["すわって ください。じゅぎょうを はじめます。", "Suwatte kudasai. Jugyou o hajimemasu.", "Sit down, please. Let's begin the lesson."],
        ], lesson);
      }),
      spot(83, 138, "Talk", "けん", () => tell(game, "けん", ["ぼくの せきは ここです。クイズは たのしいよ。", "Boku no seki wa koko desu. Kuizu wa tanoshii yo.", "My seat is here. The quizzes are fun."], ken.img)),
      spot(220, 80, "Read", "こくばん", () => tell(game, "こくばん", ["これは こくばんです。", "Kore wa kokuban desu.", "This is a blackboard. こくばん (kokuban) means blackboard."])),
    ],
    leave() {
      if (!slippers) return true;
      game.say("せんせい", "くつを はきかえて ください。", "Kutsu o hakikaete kudasai.", "Please change back into your shoes at the lockers.", sensei.img);
      return false;
    },
  };
  dropLost(game, room, "school", 268, 100);
  return room;
};
export const rooms = { school };
