/** Shop Town's police box, library and hospital. */
import { COCOA, CORAL, CREAM, DARK_WISTERIA, DARK_WOOD, GOLD, INK, LIGHT_BLUE, LILAC, RED, STONE, WHITE, WISTERIA, WOOD, actor, art, label, make, type Room, type RoomMaker } from "./api";
import { fixtureArt } from "@/lib/street/town-art";
import { ask, benchArt, box, clockArt, counterArt, flag, flat, floorMat, on, pages, paperArt, remember, reply, shuffle, spot, tableArt, tell, thing, vaseArt, windowArt, type Line } from "./places-kit";
import { LOST_PLACES, LOST_THINGS, dropLost, lost, lostArt } from "./places-lost";

/* ── こうばん ── */
/** Where things are, as told from the police box door (it faces south, so east is on the left). */
const WAYS: { to: Line; way: Line }[] = [
  { to: ["えき", "eki", "the station"], way: ["ここを でて、みぎへ まっすぐ いって ください。", "Koko o dete, migi e massugu itte kudasai.", "Go out and walk straight on to the right."] },
  { to: ["がっこう", "gakkou", "the school"], way: ["ここを でて、みぎです。スーパーの むこうです。", "Koko o dete, migi desu. Suupaa no mukou desu.", "Go out and go right. It is past the supermarket."] },
  { to: ["としょかん", "toshokan", "the library"], way: ["ここを でて、ひだりです。ラーメンやの となりです。", "Koko o dete, hidari desu. Raamenya no tonari desu.", "Go out and go left. It is next to the ramen shop."] },
  { to: ["びょういん", "byouin", "the hospital"], way: ["ひだりへ いって ください。ゆうびんきょくの となりです。", "Hidari e itte kudasai. Yuubinkyoku no tonari desu.", "Go left. It is next to the post office."] },
  { to: ["うみ", "umi", "the sea"], way: ["みぎへ いって、おおきい みちを ひだりに まがって ください。", "Migi e itte, ookii michi o hidari ni magatte kudasai.", "Go right, then turn left at the big road."] },
  { to: ["ちゃや", "chaya", "the tea house"], way: ["ひだりの おおきい みちを きたへ いって ください。こうえんの ひがしです。", "Hidari no ookii michi o kita e itte kudasai. Kouen no higashi desu.", "Take the big road on the left north. It is in the east of the park."] },
];
const police: RoomMaker = (game) => {
  const officer = actor("officer", 120, 86);
  const town = make(66, 40, (_, r) => {
    box(r, 0, 0, 66, 40, CREAM);
    r(3, 19, 60, 4, STONE); r(18, 3, 4, 34, STONE); r(48, 3, 4, 34, STONE); r(3, 33, 60, 4, LIGHT_BLUE);
    for (const [x, y, c] of [[6, 8, CORAL], [27, 8, WISTERIA], [38, 8, GOLD], [55, 10, CORAL], [9, 26, GOLD], [30, 26, DARK_WISTERIA], [56, 26, WOOD]] as const) box(r, x, y, 8, 8, c);
    r(33, 18, 5, 5, RED);
  });
  const cabinet = make(34, 40, (_, r) => {
    box(r, 0, 0, 34, 40, STONE);
    for (let y = 2; y < 36; y += 12) { box(r, 2, y, 30, 12, "#D9D0E8"); r(12, y + 4, 10, 2, INK); }
  });
  const redLamp = make(12, 16, (_, r) => { box(r, 2, 4, 8, 8, RED); r(4, 6, 2, 3, "#FFC2CF"); box(r, 1, 11, 10, 3, STONE); r(5, 1, 2, 3, INK); });

  const umbrellas = make(16, 26, (_, r) => { for (const [x, c] of [[3, "#4F7BD9"], [7, "#D63A4F"], [11, "#FFB938"]] as const) { r(x, 3, 1, 14, INK); r(x - 1, 2, 2, 1, INK); r(x - 1, 8, 3, 8, c); } box(r, 1, 14, 14, 12, STONE); });
  function talk() {
    const it = lost(game);
    ask(game, "おまわりさん", ["こんにちは。どうされましたか。", "Konnichiwa. Dou saremashita ka.", "Hello. What is the matter?"], [
      reply(["みちを おしえて ください", "michi o oshiete kudasai", "please tell me the way"], directions),
      reply(["おとしものを ひろいました", "otoshimono o hiroimashita", "I found something someone dropped"], () => (it.state === "held" ? handIn() : tell(game, "おまわりさん",
        it.state === "done" ? ["きょうは ありがとうございました。", "Kyou wa arigatou gozaimashita.", "Thank you for today."]
          : [`いま、おとしものは ありませんね。${LOST_PLACES[it.at][0]}で ${LOST_THINGS[it.thing][0]}を なくした ひとが います。`, `Ima, otoshimono wa arimasen ne. ${LOST_PLACES[it.at][1]} de ${LOST_THINGS[it.thing][1]} o nakushita hito ga imasu.`, `You have nothing to hand in yet. Someone lost ${LOST_THINGS[it.thing][2]} at the ${LOST_PLACES[it.at][2]}.`], officer.img))),
    ]);
  }
  function directions() {
    ask(game, "どこですか", ["どちらへ いきたいですか。", "Dochira e ikitai desu ka.", "Where would you like to go?"], WAYS.map(({ to, way }) =>
      reply([`${to[0]}は どこですか`, `${to[1]} wa doko desu ka`, `where is ${to[2]}?`], () => ask(game, "おまわりさん", way, [
        reply(["ありがとうございます", "arigatou gozaimasu", "thank you"], () => tell(game, "おまわりさん", ["おきを つけて。", "Oki o tsukete.", "Take care."], officer.img)),
        reply(["もういちど おねがいします", "mou ichido onegai shimasu", "once more, please"], () => { game.speak(way[0]); }),
        reply(["ほかの ばしょ", "hoka no basho", "another place"], directions),
      ]))));
  }
  function handIn() {
    const it = lost(game), [ja, romaji, en] = LOST_THINGS[it.thing];
    const where = (head: Line) => ask(game, "おまわりさん", head, shuffle(Object.keys(LOST_PLACES)).map((id) => {
      const [p, pr, pe] = LOST_PLACES[id];
      return reply([`${p}で ひろいました`, `${pr} de hiroimashita`, `I picked it up at the ${pe}`], () => {
        if (id !== it.at) { game.chime("bad"); return where(["えっと、よく おもいだして みて ください。", "Etto, yoku omoidashite mite kudasai.", "Um, try to remember carefully."]); }
        remember(game, "lost", { ...it, state: "done" });
        game.give("sweets");
        game.chime("good");
        pages(game, "おまわりさん", [
          ["わかりました。では、しょるいを かきますね。", "Wakarimashita. Dewa, shorui o kakimasu ne.", "I see. Then I will fill in the form."],
          ["あ、もちぬしから でんわです。「ありがとう」と いっています。", "A, mochinushi kara denwa desu. \"Arigatou\" to itte imasu.", "Oh, the owner is on the phone, and says thank you."],
          ["もちぬしの かたから おれいの おかしです。どうぞ。", "Mochinushi no kata kara orei no okashi desu. Douzo.", "These are thank-you sweets from the owner. Here you are."],
        ], () => { game.toast("You got sweets (おかし)"); tell(game, "おまわりさん", ["とどけて くださって、ありがとうございました。", "Todokete kudasatte, arigatou gozaimashita.", "Thank you for handing it in."], officer.img); });
      });
    }));
    where([`${ja}ですね。どこで ひろいましたか。`, `${romaji[0].toUpperCase()}${romaji.slice(1)} desu ne. Doko de hiroimashita ka.`, `${en[0].toUpperCase()}${en.slice(1)}. Where did you find it?`]);
  }

  const room: Room = {
    ja: "こうばん", name: "Police box", w: 240, h: 180, floor: ["#C9D0E4", "#BCC4DC"], wall: "#E4ECFA",
    people: [officer],
    things: [
      flat(town, 50, 48), flat(label("こうばん", 9, "#4F7BD9", WHITE), 120, 22), flat(clockArt(), 120, 42), flat(paperArt(18, 24), 166, 44), flat(paperArt(18, 24, "#FFF3DC"), 188, 44), flat(redLamp, 224, 24),
      thing(cabinet, 212, 76, [34, 14]), thing(counterArt(62, "#A9B8DC"), 120, 106, [62, 14]),
      on(art(fixtureArt("phone")), 138, 92, 106), on(paperArt(12, 9), 104, 90, 106),
      flat(floorMat(110, 40, "#A9B8DC"), 120, 148), thing(umbrellas, 24, 122, [16, 8]), thing(benchArt(46, "#E8B878"), 40, 166, [46, 8]),
      thing(art(fixtureArt("bicycle")), 200, 148, [28, 10]),
      thing(vaseArt("#FFB938", "#4F7BD9"), 22, 86, [14, 8]),
    ],
    spots: [
      spot(120, 117, "Talk", "おまわりさん", talk),
      spot(50, 68, "Read", "ちず", () => tell(game, "ちず", ["まちの ちずです。あかい ところが こうばんです。", "Machi no chizu desu. Akai tokoro ga kouban desu.", "A map of the town. The red spot is the police box."])),
      spot(183, 154, "Look", "じてんしゃ", () => tell(game, "おまわりさん", ["それは こうばんの じてんしゃです。", "Sore wa kouban no jitensha desu.", "That is the police box's bicycle."], officer.img)),
    ],
  };
  // What she is carrying to the desk.
  if (lost(game).state === "held") room.things.push(flat(lostArt(lost(game).thing), 120, 88));
  return room;
};

/* ── としょかん ── */
/** One question after each story; the first answer is the right one. */
type Check = [ask: Line, right: Line, ...wrong: Line[]];
const CHECKS: Check[] = [
  [["ねこは いつ おきますか。", "Neko wa itsu okimasu ka.", "When does the cat get up?"], ["あさ", "asa", "in the morning"], ["ひる", "hiru", "at noon"], ["よる", "yoru", "at night"]],
  [["あめの あと、そらに なにが でましたか。", "Ame no ato, sora ni nani ga demashita ka.", "What came out in the sky after the rain?"], ["にじ", "niji", "a rainbow"], ["つき", "tsuki", "the moon"], ["ほし", "hoshi", "a star"]],
  [["なにで うみへ いきましたか。", "Nani de umi e ikimashita ka.", "How did they get to the sea?"], ["でんしゃ", "densha", "by train"], ["バス", "basu", "by bus"], ["じてんしゃ", "jitensha", "by bicycle"]],
  [["おばあさんは おにぎりを いくつ つくりましたか。", "Obaasan wa onigiri o ikutsu tsukurimashita ka.", "How many rice balls did she make?"], ["みっつ", "mittsu", "three"], ["ふたつ", "futatsu", "two"], ["いつつ", "itsutsu", "five"]],
  [["ジャンプしたのは だれですか。", "Janpu shita no wa dare desu ka.", "Who jumped?"], ["うさぎ", "usagi", "the rabbit"], ["ねこ", "neko", "the cat"], ["いぬ", "inu", "the dog"]],
  [["タマは どこで ことりに あいましたか。", "Tama wa doko de kotori ni aimashita ka.", "Where did Tama meet the bird?"], ["こうえん", "kouen", "in the park"], ["がっこう", "gakkou", "at school"], ["えき", "eki", "at the station"]],
];
const BOOKS: { title: Line; pages: Line[] }[] = [
  { title: ["ねこの あさ", "neko no asa", "The cat's morning"], pages: [
    ["ねこは あさ はやく おきます。", "Neko wa asa hayaku okimasu.", "The cat gets up early in the morning."],
    ["まどから そらを みます。そらは あおいです。", "Mado kara sora o mimasu. Sora wa aoi desu.", "It looks at the sky from the window. The sky is blue."],
    ["「おはよう」と ねこは いいました。", "\"Ohayou\" to neko wa iimashita.", "\"Good morning,\" said the cat."]] },
  { title: ["あめの ひ", "ame no hi", "A rainy day"], pages: [
    ["きょうは あめです。", "Kyou wa ame desu.", "It is rainy today."],
    ["いぬは かさを さして、こうえんへ いきます。", "Inu wa kasa o sashite, kouen e ikimasu.", "The dog puts up an umbrella and goes to the park."],
    ["あめが やみました。そらに にじが でました。", "Ame ga yamimashita. Sora ni niji ga demashita.", "The rain stopped. A rainbow came out in the sky."]] },
  { title: ["うみへ いく", "umi e iku", "Going to the sea"], pages: [
    ["にちようびに、でんしゃで うみへ いきました。", "Nichiyoubi ni, densha de umi e ikimashita.", "On Sunday I went to the sea by train."],
    ["うみは とても ひろいです。", "Umi wa totemo hiroi desu.", "The sea is very wide."],
    ["すなで おおきい やまを つくりました。たのしかったです。", "Suna de ookii yama o tsukurimashita. Tanoshikatta desu.", "I made a big mountain of sand. It was fun."]] },
  { title: ["みっつの おにぎり", "mittsu no onigiri", "Three rice balls"], pages: [
    ["おばあさんは おにぎりを みっつ つくりました。", "Obaasan wa onigiri o mittsu tsukurimashita.", "Grandmother made three rice balls."],
    ["ひとつは いぬに、ひとつは とりに あげました。", "Hitotsu wa inu ni, hitotsu wa tori ni agemashita.", "She gave one to the dog and one to the bird."],
    ["のこりの ひとつは、ねこと はんぶんずつ たべました。", "Nokori no hitotsu wa, neko to hanbun zutsu tabemashita.", "She shared the last one half and half with the cat."]] },
  { title: ["つきと うさぎ", "tsuki to usagi", "The moon and the rabbit"], pages: [
    ["よるです。そらに まるい つきが あります。", "Yoru desu. Sora ni marui tsuki ga arimasu.", "It is night. There is a round moon in the sky."],
    ["うさぎは つきを みて、ジャンプしました。", "Usagi wa tsuki o mite, janpu shimashita.", "The rabbit looked at the moon and jumped."],
    ["でも、つきは とおいです。「また あした」と いいました。", "Demo, tsuki wa tooi desu. \"Mata ashita\" to iimashita.", "But the moon is far away. \"See you tomorrow,\" it said."]] },
  { title: ["あたらしい ともだち", "atarashii tomodachi", "A new friend"], pages: [
    ["タマは こうえんで ことりに あいました。", "Tama wa kouen de kotori ni aimashita.", "Tama met a little bird in the park."],
    ["「いっしょに あそびませんか。」", "\"Issho ni asobimasen ka.\"", "\"Won't you play with me?\""],
    ["ことりは 「はい」と いいました。ふたりは ともだちに なりました。", "Kotori wa \"hai\" to iimashita. Futari wa tomodachi ni narimashita.", "The bird said \"yes\". The two became friends."]] },
];
type Card = { card: boolean; out: number[] };
const CARD_ITEM = "としょかんカード";
const bookItem = (i: number) => `ほん「${BOOKS[i].title[0]}」`;

function bookArt(colour: string) {
  return make(12, 14, (_, r) => { box(r, 0, 0, 12, 14, colour); r(2, 1, 1, 12, INK); r(4, 4, 6, 3, CREAM); });
}
const COVERS = [CORAL, "#4F7BD9", WISTERIA, GOLD, DARK_WISTERIA, RED];
const bookshelf = (seed: number) => make(50, 46, (_, r) => {
  box(r, 0, 0, 50, 46, DARK_WOOD);
  for (let row = 0; row < 3; row++) {
    r(3, 3 + row * 14, 44, 12, COCOA);
    for (let x = 4, i = seed + row; x < 45; i++) { const w = 2 + (i * 7) % 3, h = 8 + (i * 5) % 4; if (i % 9 !== 4) { r(x, 15 + row * 14 - h, w, h, COVERS[(i * 5 + row) % 6]); r(x, 17 + row * 14 - h, w, 1, CREAM); } x += w + 1; }
  }
});

const bookmark = () => make(7, 16, (_, r) => { box(r, 0, 0, 7, 14, CORAL); r(2, 2, 3, 3, CREAM); r(3, 14, 1, 2, INK); });
const library: RoomMaker = (game) => {
  const ogawa = actor("ogawa", 232, 122);
  BOOKS.forEach((b, i) => game.item(bookItem(i), { ja: b.title[0], romaji: b.title[1], en: `library book: ${b.title[2]}`, icon: bookArt(COVERS[i]) }));
  game.item(CARD_ITEM, { ja: CARD_ITEM, romaji: "toshokan kaado", en: "library card", icon: make(16, 11, (_, r) => { box(r, 0, 0, 16, 11, LILAC); r(2, 2, 12, 2, DARK_WISTERIA); r(2, 6, 4, 3, CORAL); r(8, 7, 6, 1, INK); }) });
  const mine = () => flag<Card>(game, "library", { card: false, out: [] });
  const hush = (line: Line) => tell(game, "おがわさん", line, ogawa.img);

  function desk() {
    const me = mine();
    if (!me.card) return ask(game, "カウンター", ["こんにちは。ごりようは はじめてですか。", "Konnichiwa. Goriyou wa hajimete desu ka.", "Hello. Is this your first time using the library?"], [
      reply(["カードを つくりたいんですが", "kaado o tsukuritai n desu ga", "I'd like to make a card"], () => pages(game, "おがわさん", [
        ["こちらに おなまえと ごじゅうしょを おねがいします。", "Kochira ni onamae to gojuusho o onegai shimasu.", "Please write your name and address here."],
        ["タマさまですね。おまたせしました。としょかんカードです。", "Tama-sama desu ne. Omatase shimashita. Toshokan kaado desu.", "Ms Tama. Thank you for waiting. Here is your library card."],
        ["ほんは さんさつまで、にしゅうかん かりられます。", "Hon wa sansatsu made, nishuukan kariraremasu.", "You can borrow up to three books for two weeks."],
      ], () => { remember(game, "library", { ...mine(), card: true }); game.give(CARD_ITEM); game.chime("good"); hush(["たなから すきな ほんを えらんで ください。", "Tana kara suki na hon o erande kudasai.", "Choose any book you like from the shelves."]); })),
    ]);
    ask(game, "カウンター", ["はい、どうぞ。", "Hai, douzo.", `Yes, how can I help? (Books out: ${me.out.length} of 3)`], [
      reply(["へんきゃく おねがいします", "henkyaku onegai shimasu", "I'd like to return a book"], giveBack),
      reply(["ほんは どこですか", "hon wa doko desu ka", "where are the books?"], () => hush(["おくの ほんだなに ございます。かんないでは おしずかに おねがいします。", "Oku no hondana ni gozaimasu. Kannai dewa oshizuka ni onegai shimasu.", "They are on the shelves at the back. Please be quiet in the library."])),
    ]);
  }
  function giveBack() {
    const me = mine();
    if (!me.out.length) return hush(["いま、おかりの ほんは ありません。", "Ima, okari no hon wa arimasen.", "You have no books out."]);
    ask(game, "かえす", ["ごへんきゃくの ほんは どれですか。", "Gohenkyaku no hon wa dore desu ka.", "Which book are you returning?"], me.out.map((i) => ({
      label: BOOKS[i].title[0], sub: `${BOOKS[i].title[1]} / ${BOOKS[i].title[2]}`, icon: bookArt(COVERS[i]),
      pick: () => {
        remember(game, "library", { ...mine(), out: mine().out.filter((n) => n !== i) });
        game.take(bookItem(i));
        game.chime("good");
        hush(["ありがとうございました。", "Arigatou gozaimashita.", `Thank you. "${BOOKS[i].title[2]}" is back.`]);
      },
    })));
  }
  function shelf() {
    const me = mine();
    ask(game, "ほんだな", me.card ? ["どの ほんを かりますか。", "Dono hon o karimasu ka.", `Which book will you borrow? (${me.out.length} of 3 out)`]
      : ["まず、カウンターで カードを つくりましょう。", "Mazu, kauntaa de kaado o tsukurimashou.", "First, make a library card at the counter."],
      BOOKS.map((b, i) => ({
        label: b.title[0], sub: `${b.title[1]} / ${b.title[2]}`, icon: bookArt(COVERS[i]), end: me.out.includes(i) ? "かりています" : stamps().includes(i) ? "よみました" : undefined,
        disabled: !me.card || me.out.includes(i) || me.out.length >= 3,
        pick: () => { remember(game, "library", { ...mine(), out: [...mine().out, i] }); game.give(bookItem(i)); game.chime("pickup"); game.toast(`Borrowed: ${b.title[0]}`); shelf(); },
      })));
  }
  const stamps = () => flag<number[]>(game, "read", []);
  /** A question about the story just read. A right answer stamps the reading card. */
  function check(i: number, wrong = false) {
    const [question, right, ...others] = CHECKS[i];
    ask(game, "しつもん", wrong ? ["もういちど かんがえて ください。", "Mou ichido kangaete kudasai.", `Think again. ${question[2]}`] : question, shuffle([right, ...others]).map((answer) => reply(answer, () => {
      if (answer !== right) { game.chime("bad"); return check(i, true); }
      game.chime("good");
      const first = !stamps().includes(i);
      if (first) remember(game, "read", [...stamps(), i]);
      const n = stamps().length;
      if (first && n === BOOKS.length) {
        game.item("しおり", { ja: "しおり", romaji: "shiori", en: "bookmark", icon: bookmark() });
        game.give("しおり");
        return hush(["ぜんぶ よみましたね。しおりを どうぞ。", "Zenbu yomimashita ne. Shiori o douzo.", "You have read them all. Here is a bookmark."]);
      }
      tell(game, "タマ", ["おもしろかったです。", "Omoshirokatta desu.", "That was interesting."]);
      if (first) game.toast(`どくしょスタンプ ${n}/${BOOKS.length}`);
    })));
  }
  function read() {
    const me = mine();
    if (!me.out.length) return hush(["ほんを かりてから、ここで よんで ください。", "Hon o karite kara, koko de yonde kudasai.", "Borrow a book first, then read it here."]);
    ask(game, "よむ", ["どの ほんを よみますか。", "Dono hon o yomimasu ka.", "Which book will you read?"], me.out.map((i) => ({
      label: BOOKS[i].title[0], sub: `${BOOKS[i].title[1]} / ${BOOKS[i].title[2]}`, icon: bookArt(COVERS[i]),
      pick: () => pages(game, BOOKS[i].title[0], BOOKS[i].pages, () => check(i)),
    })));
  }

  const openBook = make(18, 9, (_, r) => { box(r, 0, 0, 18, 9, WHITE); r(9, 1, 1, 7, CORAL); r(2, 3, 5, 1, WISTERIA); r(2, 5, 5, 1, WISTERIA); r(11, 3, 5, 1, WISTERIA); r(11, 5, 5, 1, WISTERIA); });
  const rug = make(100, 56, (_, r) => { box(r, 0, 0, 100, 56, "#D9553A"); r(4, 4, 92, 48, "#FFC2CF"); r(8, 8, 84, 40, "#D9553A"); });
  const room: Room = {
    ja: "としょかん", name: "Library", w: 300, h: 224, floor: ["#C99E74", "#BF9269"], wall: "#F6EBDD",
    people: [ogawa, actor("granny", 262, 186)],
    things: [
      flat(windowArt(34, 32), 150, 42), flat(label("しずかに", 8), 150, 52), flat(rug, 80, 198),
      thing(bookshelf(1), 34, 72, [50, 12]), thing(bookshelf(4), 86, 72, [50, 12]), thing(bookshelf(7), 214, 72, [50, 12]), thing(bookshelf(2), 266, 72, [50, 12]),
      thing(bookshelf(5), 34, 122, [50, 12]), thing(bookshelf(8), 86, 122, [50, 12]),
      thing(counterArt(64), 232, 142, [64, 14]), on(art(fixtureArt("computer")), 254, 126, 142), on(openBook, 214, 125, 142),
      thing(tableArt(56, 22), 80, 180, [56, 14]), on(openBook, 66, 171, 180), on(art(fixtureArt("newspaper")), 96, 172, 180),
      thing(benchArt(30, "#A98BEB"), 262, 198, [30, 10]), thing(vaseArt(), 122, 76, [14, 8]),
    ],
    spots: [
      spot(60, 82, "Take", "ほんだな", shelf),
      spot(240, 82, "Take", "ほんだな", shelf),
      spot(232, 153, "Talk", "カウンター", desk),
      spot(80, 192, "Read", "つくえ", read),
      spot(240, 192, "Talk", "おばあさん", () => tell(game, "おばあさん", ["しんぶんはね、まいにち よんでるのよ。", "Shinbun wa ne, mainichi yonderu no yo.", "The paper? Oh, I read it every day."])),
    ],
  };
  dropLost(game, room, "library", 140, 140);
  return room;
};

/* ── びょういん ── */
const FEE = 1200;
const MEDICINE = "くすり";
/** Ticket numbers, with how they are read. */
const TICKETS: Record<number, [string, string]> = {
  12: ["じゅうに", "juu ni"], 27: ["にじゅうなな", "nijuu nana"], 35: ["さんじゅうご", "sanjuu go"], 42: ["よんじゅうに", "yonjuu ni"], 58: ["ごじゅうはち", "gojuu hachi"],
};
const AFTER: Line = ["いちにち さんかい、ごはんの あとに のんで ください。", "Ichinichi sankai, gohan no ato ni nonde kudasai.", "Take it three times a day, after meals."];
const HOW_TO_TAKE: Line[] = [
  ["いたい ときに のんで ください。いちにち にかいまでです。", "Itai toki ni nonde kudasai. Ichinichi ni-kai made desu.", "Take it when it hurts, no more than twice a day."],
  ["いちにち さんかい、ごはんの まえに のんで ください。", "Ichinichi sankai, gohan no mae ni nonde kudasai.", "Take it three times a day, before meals."],
  AFTER,
  AFTER,
  ["あさと よる、いちにち にかい のんで ください。", "Asa to yoru, ichinichi ni-kai nonde kudasai.", "Take it twice a day, morning and night."],
];
/** One more thing the doctor may ask. */
const EXTRA_ASK: { ask: Line; answers: Line[] }[] = [
  { ask: ["アレルギーは ありますか。", "Arerugii wa arimasu ka.", "Do you have any allergies?"], answers: [["いいえ、ありません", "iie, arimasen", "no, none"], ["たまごの アレルギーが あります", "tamago no arerugii ga arimasu", "I am allergic to eggs"]] },
  { ask: ["しょくよくは ありますか。", "Shokuyoku wa arimasu ka.", "Do you have an appetite?"], answers: [["はい、あります", "hai, arimasu", "yes, I do"], ["あまり ありません", "amari arimasen", "not much"]] },
  { ask: ["よく ねむれますか。", "Yoku nemuremasu ka.", "Are you sleeping well?"], answers: [["はい、ねむれます", "hai, nemuremasu", "yes, I am"], ["いいえ、ねむれません", "iie, nemuremasen", "no, I am not"]] },
  { ask: ["いま、ほかに くすりを のんで いますか。", "Ima, hoka ni kusuri o nonde imasu ka.", "Are you taking any other medicine?"], answers: [["いいえ、のんで いません", "iie, nonde imasen", "no, I am not"], ["はい、のんで います", "hai, nonde imasu", "yes, I am"]] },
];
const SYMPTOMS: { says: Line; look: Line; found: Line; advice: Line }[] = [
  { says: ["あたまが いたいです", "atama ga itai desu", "I have a headache"],
    look: ["ねつを はかりましょう。ねつは ありませんね。", "Netsu o hakarimashou. Netsu wa arimasen ne.", "Let's take your temperature. No fever."],
    found: ["つかれですね。しんぱい ありません。", "Tsukare desu ne. Shinpai arimasen.", "You are tired. Nothing to worry about."],
    advice: ["よく ねて、みずを のんで ください。", "Yoku nete, mizu o nonde kudasai.", "Sleep well and drink water."] },
  { says: ["おなかが いたいです", "onaka ga itai desu", "my stomach hurts"],
    look: ["おなかを みせて ください。ここは いたいですか。", "Onaka o misete kudasai. Koko wa itai desu ka.", "Let me see your tummy. Does it hurt here?"],
    found: ["たべすぎかも しれませんね。", "Tabesugi kamo shiremasen ne.", "Perhaps you ate too much."],
    advice: ["きょうは やわらかい ものを たべて ください。", "Kyou wa yawarakai mono o tabete kudasai.", "Eat soft food today."] },
  { says: ["のどが いたいです", "nodo ga itai desu", "my throat hurts"],
    look: ["ちょっと みせて ください。くちを あけて、「あー」。", "Chotto misete kudasai. Kuchi o akete, \"aa\".", "Let me have a look. Open your mouth and say \"ah\"."],
    found: ["かぜですね。しんぱい ありません。", "Kaze desu ne. Shinpai arimasen.", "It's a cold. Nothing to worry about."],
    advice: ["あたたかい ものを のんで ください。", "Atatakai mono o nonde kudasai.", "Drink something warm."] },
  { says: ["ねつが あります", "netsu ga arimasu", "I have a fever"],
    look: ["ねつを はかりましょう。さんじゅうはちど ですね。", "Netsu o hakarimashou. Sanjuu hachi do desu ne.", "Let's take your temperature. It is 38 degrees."],
    found: ["かぜですね。しんぱい ありません。", "Kaze desu ne. Shinpai arimasen.", "It's a cold. Nothing to worry about."],
    advice: ["きょうは うちで ゆっくり やすんで ください。", "Kyou wa uchi de yukkuri yasunde kudasai.", "Rest quietly at home today."] },
  { says: ["せきが でます", "seki ga demasu", "I have a cough"],
    look: ["むねの おとを ききます。おおきく いきを すって ください。", "Mune no oto o kikimasu. Ookiku iki o sutte kudasai.", "I will listen to your chest. Take a big breath."],
    found: ["かるい かぜですね。", "Karui kaze desu ne.", "A slight cold."],
    advice: ["そとでは マスクを して ください。", "Soto de wa masuku o shite kudasai.", "Please wear a mask when you go out."] },
];
/** How far Tama has got: nothing yet, waiting with a number, called, to pay, medicine waiting. */
type Stage = "new" | "wait" | "called" | "pay" | "medicine";
type Visit = { stage: Stage; no: number; ill?: number };

const hospital: RoomMaker = (game) => {
  const desk = actor("clerk", 62, 92), doctor = actor("itou", 250, 100), pharmacist = actor("host-bank", 246, 174);
  game.item(MEDICINE, { ja: MEDICINE, romaji: "kusuri", en: "medicine", icon: art(fixtureArt("medicine")) });
  const visit = () => flag<Visit>(game, "hospital", { stage: "new", no: 0 });
  const go = (stage: Stage, no = visit().no, ill = visit().ill) => remember(game, "hospital", { stage, no, ill });
  const reading = () => TICKETS[visit().no] ?? TICKETS[42];
  let serving = visit().no - 3, wait = 0;

  const numbers = make(46, 22, () => {});
  const showNumber = () => {
    const g = numbers.getContext("2d")!;
    g.fillStyle = INK; g.fillRect(0, 0, 46, 22);
    g.fillStyle = "#FFB938"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "900 8px sans-serif";
    g.fillText("ばんごう", 23, 6); g.font = "900 11px sans-serif"; g.fillText(visit().stage === "wait" || visit().stage === "called" ? String(serving) : "--", 23, 16);
  };
  if (visit().stage === "called") serving = visit().no;
  showNumber();

  const staff = (who: string, line: Line, face = desk.img) => tell(game, who, line, face);
  function reception() {
    const v = visit();
    if (v.stage === "pay") return ask(game, "かいけい", [`おかいけいは せんにひゃくえんに なります。`, "Okaikei wa sen nihyaku en ni narimasu.", `That will be ¥${FEE.toLocaleString("en")}.`], [
      { ...reply(["これで おねがいします", "kore de onegai shimasu", "here you are (pay)"], () => {
        if (!game.pay(FEE)) return staff("うけつけ", ["おかねが たりませんね。こんどで いいですよ。", "Okane ga tarimasen ne. Kondo de ii desu yo.", "You don't have enough. Next time is fine. (The school quiz earns pocket money.)"]);
        game.chime("coin"); go("medicine");
        staff("うけつけ", ["ありがとうございます。おくすりの まどぐちへ どうぞ。", "Arigatou gozaimasu. Okusuri no madoguchi e douzo.", "Thank you. Please go to the medicine window."]);
      }), end: `¥${FEE.toLocaleString("en")}` },
    ]);
    if (v.stage === "wait") return staff("うけつけ", ["ばんごうで およびしますので、おかけに なって おまちください。", "Bangou de oyobi shimasu node, okake ni natte omachi kudasai.", "We will call your number, so please have a seat and wait."]);
    if (v.stage === "called") return staff("うけつけ", ["しんさつしつへ どうぞ。", "Shinsatsushitsu e douzo.", "Please go to the examination room on the right."]);
    if (v.stage === "medicine") return staff("うけつけ", ["おくすりの まどぐちへ どうぞ。", "Okusuri no madoguchi e douzo.", "Please go to the medicine window."]);
    ask(game, "うけつけ", ["こんにちは。どうされましたか。", "Konnichiwa. Dou saremashita ka.", "Hello. What brings you in?"], [
      reply(["しんさつを おねがいします", "shinsatsu o onegai shimasu", "I would like to see a doctor"], () => ask(game, "うけつけ", ["マイナンバーカードを おねがいします。", "Mai nanbaa kaado o onegai shimasu.", "Your My Number card, please. (In Japan it is also the health insurance card now.)"], [
        reply(["はい、どうぞ", "hai, douzo", "here you are"], () => { const no = shuffle(Object.keys(TICKETS).map(Number))[0]; pages(game, "うけつけ", [
          ["こちらの もんしんひょうに ごきにゅう ください。", "Kochira no monshinhyou ni gokinyuu kudasai.", "Please fill in this question sheet."],
          [`ありがとうございます。${TICKETS[no][0]}ばんで およびしますね。`, `Arigatou gozaimasu. ${TICKETS[no][1]} ban de oyobi shimasu ne.`, `Thank you. We will call you as number ${no}.`],
          ["おかけに なって おまちください。", "Okake ni natte omachi kudasai.", "Please have a seat and wait."],
        ], () => { go("wait", no); serving = no - 3; wait = 0; showNumber(); game.chime("pickup"); game.closeMenu(); game.toast(`Your number: ${no}`); }); }),
      ])),
    ]);
  }
  function see() {
    const v = visit();
    if (v.stage !== "called") return staff("いとうせんせい", v.stage === "new" ? ["まず、うけつけへ どうぞ。", "Mazu, uketsuke e douzo.", "Please go to reception first."]
      : v.stage === "wait" ? ["もう しょうしょう おまちください。", "Mou shoushou omachi kudasai.", "Please wait a little longer."]
      : ["おだいじに。", "Odaiji ni.", "Take care of yourself."], doctor.img);
    ask(game, "いとうせんせい", ["きょうは どうしましたか。", "Kyou wa dou shimashita ka.", "What brings you in today?"], SYMPTOMS.map(({ says, look, found, advice }, ill) => reply(says, () =>
      ask(game, "いとうせんせい", ["いつからですか。", "Itsu kara desu ka.", "Since when?"], ([["きのうからです", "kinou kara desu", "since yesterday"], ["けさからです", "kesa kara desu", "since this morning"]] as Line[]).map((when) => reply(when, () => { const more = shuffle(EXTRA_ASK)[0]; ask(game, "いとうせんせい", more.ask, more.answers.map((answer) => reply(answer, () => pages(game, "いとうせんせい", [
        look,
        found,
        advice,
        ["おくすりを だして おきますね。おかいけいは うけつけで おねがいします。おだいじに。", "Okusuri o dashite okimasu ne. Okaikei wa uketsuke de onegai shimasu. Odaiji ni.", "I'll prescribe you some medicine. Please pay at reception. Take care."],
      ], () => { go("pay", visit().no, ill); showNumber(); game.closeMenu(); game.toast("Pay at reception (かいけい)"); })))); }))))));
  }
  function pharmacy() {
    if (visit().stage !== "medicine") return staff("くすりの まどぐち", ["しんさつと おかいけいの あとで どうぞ。", "Shinsatsu to okaikei no ato de douzo.", "Come after seeing the doctor and paying."], pharmacist.img);
    pages(game, "くすりの まどぐち", [
      [`${reading()[0]}ばんの かた、おまたせしました。おくすりです。`, `${reading()[1]} ban no kata, omatase shimashita. Okusuri desu.`, `Number ${visit().no}, thank you for waiting. Here is your medicine.`],
      HOW_TO_TAKE[visit().ill ?? 2] ?? AFTER,
    ], () => { go("new", 0); game.give(MEDICINE); game.chime("good"); staff("くすりの まどぐち", ["おだいじに。", "Odaiji ni.", "Take care of yourself."], pharmacist.img); });
  }

  const bed = art(fixtureArt("bed")), chairs = () => benchArt(64);
  const screen = make(16, 72, (_, r) => { box(r, 0, 0, 16, 4, STONE); r(1, 68, 3, 4, INK); r(12, 68, 3, 4, INK); box(r, 1, 3, 14, 66, LILAC); for (let x = 4; x < 14; x += 4) r(x, 4, 2, 64, "#C6B3F6"); });
  const cross = make(18, 18, (_, r) => { box(r, 0, 0, 18, 18, WHITE); r(7, 3, 4, 12, RED); r(3, 7, 12, 4, RED); });
  const room: Room = {
    ja: "びょういん", name: "Hospital", w: 312, h: 224, floor: ["#E8EAF6", "#DDE0F0"], wall: "#FFFFFF",
    people: [desk, doctor, pharmacist],
    things: [
      flat(cross, 18, 30), flat(label("うけつけ・かいけい", 8, "#DCCEFC"), 66, 24), flat(numbers, 138, 36), flat(label("しんさつしつ", 8, "#DCCEFC"), 248, 22), flat(windowArt(30, 28), 196, 42),
      thing(counterArt(72, "#9DB9F2", WHITE), 62, 112, [72, 14]), on(paperArt(12, 9), 44, 97, 112), on(art(fixtureArt("computer")), 86, 96, 112),
      thing(screen, 194, 124, [16, 58]),
      thing(bed, 288, 82, [29, 14]), thing(tableArt(30, 20, WHITE), 224, 106, [30, 10]), on(paperArt(10, 9), 220, 93, 106),
      flat(floorMat(100, 92, "#CFD8F4"), 254, 150), flat(floorMat(92, 74, "#D9D0F2"), 58, 204), flat(paperArt(18, 22), 100, 46), thing(vaseArt(), 122, 190, [14, 8]),
      thing(chairs(), 58, 162, [64, 10]), thing(chairs(), 58, 196, [64, 10]),
      thing(counterArt(56, "#DCCEFC", WHITE), 246, 190, [56, 14]), on(label("くすり", 8), 246, 188, 190), on(art(fixtureArt("medicine")), 264, 174, 190),
      thing(art(fixtureArt("wheelchair")), 122, 92, [20, 10]), thing(vaseArt("#FFC2CF", "#9DB9F2"), 298, 138, [14, 8]),
    ],
    spots: [
      spot(62, 124, "Talk", "うけつけ", reception),
      spot(58, 176, "Sit", "いす", () => {
        const v = visit();
        if (v.stage !== "wait") return tell(game, "タマ", ["いすに すわりました。", "Isu ni suwarimashita.", "I sat down on the seat."]);
        serving = v.no - 1; wait = 2; showNumber();
        game.toast("Waiting for your number…");
      }),
      spot(232, 118, "Talk", "いしゃ", see),
      spot(246, 202, "Talk", "くすり", pharmacy),
    ],
    update(dt) {
      if (visit().stage !== "wait") return;
      wait += dt;
      if (wait < 2.6) return;
      wait = 0; serving++; showNumber(); game.chime("bell");
      if (serving >= visit().no) { serving = visit().no; go("called"); showNumber(); game.say("かんごし", `${reading()[0]}ばんの かた、しんさつしつに おはいり ください。`, `${reading()[1]} ban no kata, shinsatsushitsu ni ohairi kudasai.`, `Number ${visit().no}, please come into the examination room.`, doctor.img); }
    },
    leave() {
      const v = visit();
      if (v.stage === "pay" && game.save.yen >= FEE) { game.say("うけつけ", "おかいけいを おねがいします。", "Okaikei o onegai shimasu.", "Please pay before you go.", desk.img); return false; }
      if (v.stage === "medicine") { game.say("うけつけ", "おくすり、おわすれですよ。", "Okusuri, owasure desu yo.", "You have forgotten your medicine.", desk.img); return false; }
      return true;
    },
  };
  return room;
};

export const rooms = { police, library, hospital };
