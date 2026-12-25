/** Inside the hot spring town: the inn and your room there, the bathhouse, the footbath, the cork gun gallery and the manju shop. */
import { BLUE, COCOA, CORAL, CREAM, DARK_WOOD, GOLD, INK, LIGHT_BLUE, PINK, RED, STONE, WHITE, WISTERIA, WOOD, actor, label, make, type Room, type RoomMaker, type Row } from "../rooms/api";
import { benchArt, box, clockArt, counterArt, flat, inOrder, on, oval, paperArt, spot, tableArt, thing, vaseArt, windowArt, type Line } from "../rooms/places-kit";
import { L, ask, canPay, cushion, flag, give, lanternArt, remember, reply, settle, tell, yen, type Said } from "./east2-kit";

/* ── つきのやど: check in, sleep, check out ── */
const NIGHT = 2500;
interface Stay { in: boolean; meal?: "ろくじ" | "しちじ"; ate?: boolean; slept?: boolean; yukata?: boolean; futon?: boolean }
const stayOf = (game: Parameters<RoomMaker>[0]) => flag<Stay>(game, "stay", { in: false });
let slippers = false;

const ryokan: RoomMaker = (game) => {
  const okami = actor("okami", 84, 104);
  const say = (line: Said) => tell(game, "おかみさん", line, okami);
  const stay = () => stayOf(game);
  function shoes() {
    slippers = !slippers;
    game.chime("pickup");
    tell(game, "タマ", slippers ? L("くつを ぬいで、スリッパを はきます。", "Kutsu o nuide, surippa o hakimasu.", "I take my shoes off and put on slippers.") : L("くつを はきます。", "Kutsu o hakimasu.", "I put my shoes on."));
  }
  const bow = (l: Said, next: () => void) => reply(l, () => { game.chime("pickup"); next(); });
  function front() {
    if (!slippers) return say(L("げんかんで くつを おぬぎ ください。", "Genkan de kutsu o onugi kudasai.", "Please take your shoes off at the entrance."));
    const s = stay();
    if (s.in) return ask(game, "おかみさん", s.slept ? L("おはようございます。よく おやすみに なれましたか。", "Ohayou gozaimasu. Yoku oyasumi ni naremashita ka.", "Good morning. Did you sleep well?") : L("おへやは にかいで ございます。ごゆっくり どうぞ。", "Oheya wa nikai de gozaimasu. Goyukkuri douzo.", "Your room is upstairs. Please relax."), [
      reply(L("チェックアウト おねがいします", "chekkuauto onegai shimasu", "check out, please"), () => {
        remember(game, "stay", { in: false }); game.chime("bell");
        say(L("かぎを おあずかりします。また おこし ください。", "Kagi o oazukari shimasu. Mata okoshi kudasai.", "I will take the key. Please come again."));
      }),
      reply(L("また あとで", "mata ato de", "later"), () => game.closeMenu()),
    ]);
    ask(game, "おかみさん", L("いらっしゃいませ。ごよやくは ございますか。", "Irasshaimase. Goyoyaku wa gozaimasu ka.", "Welcome. Do you have a reservation?"), [
      bow(L("よやくは ないんですが、へや ありますか", "yoyaku wa nain desu ga, heya arimasu ka", "I don't have one. Do you have a room?"), nights),
      reply(L("また きます", "mata kimasu", "I'll come again"), () => game.closeMenu()),
    ]);
  }
  const nights = () => ask(game, "おかみさん", L("はい、ございます。なんぱくの ごよていですか。", "Hai, gozaimasu. Nanpaku no goyotei desu ka.", "Yes, we do. How many nights?"), [bow(L("いっぱくです", "ippaku desu", "one night"), name)], `いっぱく ${yen(NIGHT)}、ゆうはんと あさごはん つき`);
  const name = () => ask(game, "やどちょう", L("こちらに おなまえを おねがいします。", "Kochira ni onamae o onegai shimasu.", "Please write your name."), [
    bow(L("タマ", "tama", "Tama, in katakana"), dinner),
    reply(L("ねこ", "neko", "cat"), () => say(L("それは おなまえですか。", "Sore wa onamae desu ka.", "Is that your name? (Write your name: タマ.)"))),
  ]);
  const dinner = () => ask(game, "おかみさん", L("おゆうはんは なんじに なさいますか。", "Oyuuhan wa nanji ni nasaimasu ka.", "What time would you like dinner?"), ([["ろくじ", "rokuji", "six o'clock"], ["しちじ", "shichiji", "seven o'clock"]] as const).map(([ja, ro, en]) =>
    bow(L(`${ja}に おねがいします`, `${ro} ni onegai shimasu`, `at ${en}, please`), () => {
      if (!canPay(game, NIGHT, "おかみさん", okami)) return;
      settle(game, "おかみさん", okami, NIGHT, () => { remember(game, "stay", { in: true, meal: ja }); game.toast("かぎを もらいました。さくらの ま (Your key: the Sakura room, upstairs)"); });
    })));
  function stairs() {
    if (!stay().in) return say(L("にかいは おとまりの おきゃくさまだけと なって おります。", "Nikai wa otomari no okyakusama dake to natte orimasu.", "Upstairs is for guests who are staying."));
    if (!slippers) return say(L("くつを ぬいで おあがり ください。", "Kutsu o nuide oagari kudasai.", "Please take your shoes off before going up."));
    game.enter("east2-ryokan-room");
  }
  const step = make(292, 36, (_, r) => { r(0, 0, 292, 36, STONE); r(0, 0, 292, 2, INK); r(0, 2, 292, 7, WOOD); r(0, 9, 292, 1, INK); box(r, 130, 24, 32, 10, DARK_WOOD); });
  const stair = make(56, 62, (_, r) => { box(r, 0, 0, 56, 62, DARK_WOOD); for (let i = 0; i < 7; i++) { box(r, 4 + i, 4 + i * 8, 48 - i * 2, 9, i % 2 ? WOOD : "#D9A875"); } r(2, 2, 3, 58, INK); r(51, 2, 3, 58, INK); });
  const shoeShelf = make(52, 30, (_, r) => { box(r, 0, 0, 52, 30, DARK_WOOD); for (const y of [3, 16]) { r(3, y, 46, 11, "#5B3A2E"); for (let x = 5; x < 46; x += 11) { box(r, x, y + 5, 8, 6, x % 2 ? CORAL : BLUE); } } });
  const garden = make(64, 40, (g, r) => { box(r, 0, 0, 64, 40, DARK_WOOD); r(3, 3, 58, 34, "#DCCEFC"); r(3, 27, 58, 10, "#E8D8C8"); oval(g, 16, 14, 11, 9, PINK); r(15, 20, 3, 10, COCOA); oval(g, 44, 30, 9, 5, STONE); oval(g, 52, 32, 5, 3, "#A39699"); r(31, 3, 2, 34, DARK_WOOD); });
  const room: Room = {
    ja: "つきのやど", name: "Tsukinoya inn", w: 300, h: 220, floor: ["#C99A6A", "#BF8F60"], wall: "#F3DCC0",
    people: [okami],
    things: [
      flat(step, 150, 216), flat(garden, 164, 48), flat(clockArt(), 116, 28), flat(label("つきのやど", 9), 60, 24),
      thing(stair, 254, 110, [56, 40]),
      thing(counterArt(62, "#7657B8", "#E8B878"), 84, 118, [62, 14]), on(paperArt(16, 10), 70, 104, 118), on(vaseArt("#FF7F5C"), 108, 104, 118),
      thing(shoeShelf, 40, 182, [52, 12]),
      thing(benchArt(44, "#D63A4F"), 236, 160, [44, 8]), thing(tableArt(30, 14), 190, 158, [30, 10]),
      thing(lanternArt("#FFB938", "月"), 24, 66, [12, 4]), thing(vaseArt(), 208, 72, [14, 8]),
    ],
    spots: [
      spot(42, 194, "Use", "げたばこ", shoes),
      spot(84, 132, "Talk", "フロント", front),
      spot(254, 120, "Go up", "かいだん", stairs),
    ],
    leave() {
      if (slippers) { game.say("おかみさん", "スリッパの まま ですよ。くつに はきかえて ください。", "Surippa no mama desu yo. Kutsu ni hakikaete kudasai.", "You are still in slippers. Please change back into your shoes.", okami.img); return false; }
      if (stay().in) game.toast("いってらっしゃいませ。 (See you later. Your room is kept.)");
      return true;
    },
  };
  return room;
};

const inRoom: RoomMaker = (game) => {
  const maid = actor("suzuki", 52, 84);
  const s: Stay = { ...stayOf(game) };
  const keep = () => remember(game, "stay", s);
  let night = 0;
  const say = (line: Said) => tell(game, "なかいさん", line, maid);
  const tray = make(48, 22, () => {});
  const futon = make(52, 76, () => {});
  const paint = () => {
    const g = tray.getContext("2d")!;
    g.clearRect(0, 0, 48, 22);
    const r = (x: number, y: number, w: number, h: number, c: string) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    box(r, 4, 6, 10, 10, "#7657B8"); r(6, 8, 6, 2, "#C9A86A");
    oval(g, 26, 12, 7, 4, WHITE); oval(g, 26, 11, 3, 3, PINK);
    if (mealOut) { box(r, 0, 0, 48, 22, DARK_WOOD); oval(g, 9, 8, 7, 5, WHITE); oval(g, 9, 7, 4, 3, CREAM); oval(g, 24, 8, 6, 5, RED); oval(g, 39, 8, 7, 4, WHITE); r(36, 6, 7, 3, CORAL); oval(g, 14, 17, 6, 3, LIGHT_BLUE); oval(g, 32, 17, 7, 3, GOLD); }
    const f = futon.getContext("2d")!;
    f.clearRect(0, 0, 52, 76);
    if (!s.futon) return;
    const q = (x: number, y: number, w: number, h: number, c: string) => { f.fillStyle = c; f.fillRect(x, y, w, h); };
    box(q, 0, 0, 52, 76, WHITE); box(q, 13, 5, 26, 12, CREAM); box(q, 2, 24, 48, 50, "#A98BEB"); q(3, 25, 46, 6, WHITE);
    for (let y = 36; y < 70; y += 11) for (let x = 8; x < 44; x += 12) q(x, y, 4, 4, PINK);
  };
  let mealOut = false;
  paint();
  function yukata() {
    if (s.yukata) return say(L("ゆかた、よく おにあいですね。", "Yukata, yoku oniai desu ne.", "The yukata suits you."));
    ask(game, "ゆかた", L("どちらを うえに しますか。", "Dochira o ue ni shimasu ka.", "Which side goes on top? (Your own left and right.)"), [
      reply(L("ひだりを うえに", "hidari o ue ni", "the left side on top"), () => { s.yukata = true; keep(); game.chime("good"); tell(game, "タマ", L("ゆかたを きて、おびを しめました。", "Yukata o kite, obi o shimemashita.", "I put on the yukata and tied the sash.")); }),
      reply(L("みぎを うえに", "migi o ue ni", "the right side on top"), () => { game.chime("bad"); say(L("それは だめです。ひだりが うえですよ。", "Sore wa dame desu. Hidari ga ue desu yo.", "Not like that: that way is only for the dead. Left goes on top.")); }),
    ]);
  }
  function table() {
    if (s.slept) return ask(game, "あさごはん", L("あさごはんを おもちしました。", "Asagohan o omochi shimashita.", "I have brought your breakfast."), [reply(L("いただきます", "itadakimasu", "(said before eating)"), () => { game.chime("good"); tell(game, "タマ", L("ごはんと みそしる。いい あさです。", "Gohan to misoshiru. Ii asa desu.", "Rice and miso soup. A good morning. Check out downstairs when you like.")); })]);
    if (s.ate) return say(L("おちゃを どうぞ。", "Ocha o douzo.", "Have some tea."));
    ask(game, "テーブル", L("おちゃと おかしが あります。", "Ocha to okashi ga arimasu.", "There is tea and a sweet."), [
      reply(L("おちゃを のむ", "ocha o nomu", "drink tea"), () => { game.chime("pickup"); tell(game, "タマ", L("ふう。ほっと します。", "Fuu. Hotto shimasu.", "Ahh. That is restful.")); }),
      reply(L(`ゆうはんを おねがいします（${s.meal ?? "ろくじ"}）`, "yuuhan o onegai shimasu", "dinner, please"), () => {
        mealOut = true; paint(); game.chime("bell");
        ask(game, "なかいさん", L("おまたせしました。おゆうはんで ございます。", "Omatase shimashita. Oyuuhan de gozaimasu.", "Sorry to keep you waiting. Here is dinner."), [
          reply(L("いただきます", "itadakimasu", "(said before eating)"), () => ask(game, "ゆうはん", L("どれも おいしいです。", "Dore mo oishii desu.", "Everything is delicious."), [
            reply(L("ごちそうさまでした", "gochisousama deshita", "(said after eating)"), () => { mealOut = false; s.ate = true; keep(); paint(); game.chime("good"); say(L("おそれいります。おさげしますね。", "Osore irimasu. Osage shimasu ne.", "Thank you very much. I will clear the dishes.")); }),
          ])),
        ]);
      }),
    ]);
  }
  function closet() {
    ask(game, "おしいれ", s.futon ? L("ふとんは どうしますか。", "Futon wa dou shimasu ka.", "What about the futon?") : L("なかに ふとんが あります。", "Naka ni futon ga arimasu.", "There is a futon inside."), [
      s.futon
        ? reply(L("ふとんを しまう", "futon o shimau", "put the futon away"), () => { s.futon = false; keep(); paint(); game.closeMenu(); game.chime("pickup"); })
        : reply(L("ふとんを しく", "futon o shiku", "lay out the futon"), () => { s.futon = true; keep(); paint(); game.closeMenu(); game.chime("pickup"); }),
    ]);
  }
  function sleep() {
    if (!s.futon) return say(L("ふとんは おしいれに あります。", "Futon wa oshiire ni arimasu.", "The futon is in the closet."));
    if (s.slept) return say(L("もう あさですよ。", "Mou asa desu yo.", "It is morning already."));
    if (!s.ate) return say(L("ゆうはんが まだですよ。テーブルへ どうぞ。", "Yuuhan ga mada desu yo. Teeburu e douzo.", "You have not had dinner yet. Sit at the table."));
    ask(game, "ふとん", L("もう ねますか。", "Mou nemasu ka.", "Going to sleep now?"), [
      reply(L("おやすみなさい", "oyasuminasai", "good night"), () => { game.closeMenu(); night = 3; game.speak("おやすみなさい"); }),
    ]);
  }
  const mats = make(252, 130, (_, r) => { for (let x = 0; x <= 252; x += 63) r(Math.min(x, 250), 0, 2, 130, "#A98A4C"); r(0, 64, 252, 2, "#A98A4C"); });
  const closetArt = make(56, 50, (_, r) => { box(r, 0, 0, 56, 50, DARK_WOOD); box(r, 3, 3, 26, 44, CREAM); box(r, 27, 3, 26, 44, CREAM); r(23, 24, 3, 6, INK); r(30, 24, 3, 6, INK); });
  const alcove = make(44, 48, (g, r) => { box(r, 0, 0, 44, 48, DARK_WOOD); r(3, 3, 38, 42, "#E8D3A0"); box(r, 14, 5, 16, 32, CREAM); oval(g, 22, 16, 5, 5, GOLD); r(17, 28, 10, 2, WISTERIA); });
  const rack = make(34, 44, (_, r) => { r(1, 2, 32, 3, INK); r(3, 2, 2, 42, INK); r(29, 2, 2, 42, INK); box(r, 8, 5, 18, 32, "#4F7BD9"); box(r, 4, 6, 6, 14, "#4F7BD9"); box(r, 24, 6, 6, 14, "#4F7BD9"); r(9, 20, 16, 4, WHITE); for (let y = 9; y < 34; y += 8) { r(12, y, 2, 2, WHITE); r(20, y + 3, 2, 2, WHITE); } });
  const room: Room = {
    ja: "さくらの ま", name: "Your room at the inn", w: 260, h: 204, floor: ["#E8D3A0", "#E2CB95"], wall: "#FFF6E6",
    people: [maid],
    things: [
      flat(mats, 130, 190), flat(windowArt(58, 36), 130, 46), flat(alcove, 72, 50), flat(closetArt, 214, 54),
      flat(cushion("#D63A4F"), 90, 164), thing(tableArt(56, 20, "#9B5A3C"), 90, 142, [56, 14]), on(tray, 90, 138, 142),
      flat(futon, 196, 176), thing(rack, 28, 134, [34, 8]), thing(lanternArt("#FFF3DC"), 236, 84, [12, 4]), thing(vaseArt(), 28, 80, [14, 8]),
    ],
    spots: [
      spot(90, 160, "Sit", "テーブル", table),
      spot(36, 148, "Take", "ゆかた", yukata),
      spot(214, 68, "Use", "おしいれ", closet),
      spot(160, 150, "Sleep", "ふとん", sleep),
    ],
    update(dt) {
      if (!night) return;
      night = Math.max(0, night - dt);
      if (!night) { s.slept = true; s.futon = false; keep(); paint(); game.chime("bell"); say(L("おはようございます。あさごはんの よういが できました。", "Ohayou gozaimasu. Asagohan no youi ga dekimashita.", "Good morning. Breakfast is ready at the table.")); }
    },
    draw(g) {
      if (!night) return;
      g.fillStyle = `rgba(30,20,64,${Math.min(0.9, Math.sin((night / 3) * Math.PI) + 0.15)})`;
      g.fillRect(0, 0, 260, 204);
      g.fillStyle = WHITE; g.font = "900 12px 'Zen Kaku Gothic New',sans-serif"; g.textAlign = "center"; g.fillText("すやすや…", 130, 100);
    },
    leave() { game.enter("east2-ryokan"); return false; },
  };
  return room;
};

/* ── ゆのはな: the public bathhouse ── */
const visit = { ticket: false, towel: false, paid: false, washed: false };
const curtain = (colour: string, mark: string) => make(46, 44, (g, r) => {
  box(r, 0, 0, 46, 44, DARK_WOOD); r(4, 6, 38, 36, COCOA);
  for (const x of [4, 17, 30]) box(r, x, 5, 12, 28, colour);
  g.fillStyle = WHITE; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "900 16px 'Zen Kaku Gothic New',sans-serif"; g.fillText(mark, 23, 18);
});
const yuya: RoomMaker = (game) => {
  const bandai = actor("granny", 148, 92);
  const say = (line: Said) => tell(game, "ばんだいの ひと", line, bandai);
  function machine() {
    if (visit.ticket) return say(L("きっぷは もう ありますよ。", "Kippu wa mou arimasu yo.", "You already have a ticket."));
    if (visit.paid) return say(L("ごゆっくり。", "Goyukkuri.", "Enjoy your bath."));
    const buy = (price: number, towel: boolean) => { if (!canPay(game, price, "けんばいき")) return; game.pay(price); game.chime("coin"); visit.ticket = true; visit.towel = towel; tell(game, "タマ", L("きっぷが でました。ばんだいへ いきます。", "Kippu ga demashita. Bandai e ikimasu.", "Out came a ticket. Now to the front desk.")); };
    ask(game, "けんばいき", L("ボタンを おして ください。", "Botan o oshite kudasai.", "Please press a button."), [
      reply(L("おとな", "otona", "adult"), () => buy(450, false), { end: "¥450" }),
      reply(L("おとなと タオル", "otona to taoru", "adult, with a towel"), () => buy(600, true), { end: "¥600" }),
    ]);
  }
  function desk() {
    if (visit.paid) return say(L("おふろは みっつ ありますよ。", "Ofuro wa mittsu arimasu yo.", "There are three tubs, you know."));
    if (!visit.ticket) return say(L("さきに きっぷを かって ください。", "Saki ni kippu o katte kudasai.", "Please buy a ticket first, at the machine."));
    ask(game, "ばんだいの ひと", L("いらっしゃい。きっぷ、おあずかりします。", "Irasshai. Kippu, oazukari shimasu.", "Welcome. I will take your ticket."), [
      reply(L("はい、どうぞ", "hai, douzo", "here you are"), () => { visit.ticket = false; visit.paid = true; game.chime("good"); say(visit.towel ? L("タオルです。おんなゆは あかい のれんですよ。", "Taoru desu. Onnayu wa akai noren desu yo.", "Here is your towel. The women's bath is the red curtain.") : L("おんなゆは あかい のれんですよ。", "Onnayu wa akai noren desu yo.", "The women's bath is the red curtain.")); }),
    ]);
  }
  function curtainIn(women: boolean) {
    if (!visit.paid) return say(L("さきに こちらで うけつけを おねがいします。", "Saki ni kochira de uketsuke o onegai shimasu.", "Please come to me first."));
    if (!women) return say(L("そっちは おとこゆですよ！", "Sotchi wa otokoyu desu yo!", "That one is the men's bath (男)!"));
    visit.washed = false; game.enter("east2-yuya-bath");
  }
  function milk() {
    ask(game, "れいぞうこ", L("おふろあがりに ぎゅうにゅうは いかがですか。", "Ofuroagari ni gyuunyuu wa ikaga desu ka.", "Some milk after your bath?"), [L("ぎゅうにゅう", "gyuunyuu", "milk"), L("いちごぎゅうにゅう", "ichigo gyuunyuu", "strawberry milk"), L("みず", "mizu", "water")].map((m, i) => {
      const price = [150, 160, 100][i];
      return reply(m, () => { if (!canPay(game, price, "れいぞうこ")) return; game.pay(price); game.chime("coin"); tell(game, "タマ", L(`こしに てを あてて、${m.ja}を のみます。ぷはー！`, `Koshi ni te o atete, ${m.romaji} o nomimasu. Puhaa!`, `Hand on hip, I drink the ${m.en}. Aaah!`)); }, { end: yen(price) });
    }));
  }
  const ticket = make(30, 46, (_, r) => { box(r, 0, 0, 30, 46, "#F5B85A"); box(r, 3, 3, 24, 16, CREAM); for (let y = 6; y < 17; y += 5) for (let x = 6; x < 24; x += 7) r(x, y, 5, 3, x % 2 ? RED : BLUE); r(8, 24, 14, 2, INK); r(18, 29, 6, 3, STONE); box(r, 6, 35, 18, 6, INK); });
  const desk_ = make(48, 40, (_, r) => { box(r, 0, 8, 48, 32, "#9B5A3C"); box(r, 0, 0, 48, 10, "#E8B878"); for (let x = 6; x < 44; x += 8) r(x, 14, 3, 22, DARK_WOOD); });
  const lockers = make(52, 36, (_, r) => { box(r, 0, 0, 52, 36, DARK_WOOD); for (let y = 0; y < 3; y++) for (let x = 0; x < 4; x++) { box(r, 2 + x * 12, 2 + y * 11, 11, 11, WOOD); r(5 + x * 12, 5 + y * 11, 4, 5, GOLD); } });
  const fridge = make(30, 46, (_, r) => { box(r, 0, 0, 30, 46, WHITE); r(3, 4, 24, 34, "#CFE0FA"); for (let row = 0; row < 3; row++) for (let i = 0; i < 5; i++) box(r, 4 + i * 5, 7 + row * 11, 4, 8, [PINK, WHITE, LIGHT_BLUE][row]); r(10, 41, 10, 2, STONE); });
  const room: Room = {
    ja: "ゆのはな", name: "Yunohana bathhouse", w: 290, h: 212, floor: ["#D9B07A", "#CFA570"], wall: "#F8E8D0",
    people: [bandai, actor("tanaka", 244, 150)],
    things: [
      flat(curtain("#4F7BD9", "男"), 68, 52), flat(curtain("#D63A4F", "女"), 224, 52), flat(label("ばんだい", 8), 148, 22), flat(clockArt(), 188, 26),
      flat(make(60, 30, (_, r) => { r(0, 0, 60, 30, "#7A4B3A"); r(3, 3, 54, 24, "#C08A5A"); }), 224, 92), flat(make(60, 30, (_, r) => { r(0, 0, 60, 30, "#43332D"); r(3, 3, 54, 24, "#75645C"); }), 68, 92),
      thing(desk_, 148, 118, [48, 20]),
      thing(ticket, 30, 116, [30, 14]), thing(lockers, 44, 180, [52, 12]), thing(fridge, 264, 114, [30, 14]), thing(benchArt(46, "#E8B878"), 236, 164, [46, 8]),
      thing(vaseArt("#FF7F5C"), 114, 70, [14, 8]), thing(vaseArt(), 184, 70, [14, 8]),
    ],
    spots: [
      spot(30, 130, "Buy", "けんばいき", machine),
      spot(148, 130, "Talk", "ばんだい", desk),
      spot(68, 68, "Go in", "おとこゆ", () => curtainIn(false)),
      spot(224, 68, "Go in", "おんなゆ", () => curtainIn(true)),
      spot(264, 128, "Buy", "れいぞうこ", milk),
    ],
    leave() {
      if (visit.ticket) game.toast("The ticket is still good next time.");
      visit.paid = false;
      return true;
    },
  };
  return room;
};
const TUBS = [
  { x: 76, colour: "#B9DDF6", l: L("ぬるい おふろ", "nurui ofuro", "the lukewarm bath (38°)"), feel: L("ぬるくて、ゆっくり できます。", "Nurukute, yukkuri dekimasu.", "Lukewarm. I can stay a while.") },
  { x: 150, colour: "#9DB9F2", l: L("ふつうの おふろ", "futsuu no ofuro", "the ordinary bath (41°)"), feel: L("ちょうど いいです。ごくらく、ごくらく。", "Choudo ii desu. Gokuraku, gokuraku.", "Just right. Pure bliss.") },
  { x: 224, colour: "#F2B8B0", l: L("あつい おふろ", "atsui ofuro", "the hot bath (44°)"), feel: L("あつい！ すこしだけ はいります。", "Atsui! Sukoshi dake hairimasu.", "Hot! Just for a moment.") },
];
const yuyaBath: RoomMaker = (game) => {
  let inside = -1;
  function wash() {
    inOrder(game, "あらいば", [
      ["いすに すわる", "isu ni suwaru", "sit on the little stool"],
      ["からだを あらう", "karada o arau", "wash your body"],
      ["おゆで ながす", "oyu de nagasu", "rinse with warm water"],
    ] as Line[], () => { visit.washed = true; game.chime("good"); tell(game, "タマ", L("きれいに なりました。どの おふろに しようかな。", "Kirei ni narimashita. Dono ofuro ni shiyou kana.", "All clean. Which bath shall I try?")); });
  }
  const soak = (i: number) => {
    if (!visit.washed) return tell(game, "はりがみ", L("ゆぶねに はいる まえに、からだを あらって ください。", "Yubune ni hairu mae ni, karada o aratte kudasai.", "Please wash before getting into the tub."));
    inside = i; game.chime("good"); tell(game, "タマ", TUBS[i].feel);
  };
  const tub = (water: string, name: string) => make(58, 48, (g, r) => { box(r, 0, 4, 58, 44, WOOD); r(4, 8, 50, 30, water); r(4, 8, 50, 3, "rgba(42,28,24,.2)"); for (let x = 10; x < 52; x += 12) r(x, 39, 1, 8, DARK_WOOD); box(r, 8, 34, 42, 13, CREAM); g.fillStyle = INK; g.font = "900 8px 'Zen Kaku Gothic New',sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(name, 29, 41); });
  const station = make(20, 26, (_, r) => { box(r, 3, 0, 14, 14, "#DCCEFC"); r(5, 2, 10, 2, WHITE); box(r, 8, 6, 4, 6, STONE); box(r, 4, 17, 12, 8, "#E8B878"); });
  const mural = make(200, 44, (g, r) => { box(r, 0, 0, 200, 44, "#9DB9F2"); for (let y = 8; y < 36; y++) { const half = (y - 6) * 1.7; r(100 - half, y, half * 2, 1, y < 16 ? WHITE : "#7657B8"); } oval(g, 36, 12, 7, 7, CORAL); r(2, 36, 196, 6, BLUE); });
  const room: Room = {
    ja: "おんなゆ", name: "Women's bath", w: 280, h: 204, floor: ["#C9C0C8", "#BFB5BE"], wall: "#E8B878",
    people: [actor("fujita", 252, 164)],
    things: [
      flat(mural, 140, 50),
      ...TUBS.map((t) => thing(tub(t.colour, t.l.ja.replace(" おふろ", "").replace("の", "")), t.x, 108, [58, 40])),
      thing(station, 40, 164, [20, 12]), thing(station, 80, 164, [20, 12]), thing(station, 120, 164, [20, 12]),
      thing(vaseArt(), 258, 80, [14, 8]),
    ],
    spots: [spot(80, 178, "Use", "あらいば", wash), ...TUBS.map((t, i) => spot(t.x, 120, "Bathe", ["ぬるい", "ふつう", "あつい"][i], () => soak(i)))],
    draw(g, t) {
      g.fillStyle = "rgba(255,255,255,.6)";
      TUBS.forEach((tub_, i) => { for (let k = 0; k < i + 2; k++) { const up = (t * (6 + i * 4) + k * 9) % 28; g.fillRect(tub_.x - 18 + k * 11, Math.round(86 - up), 3, 5); } });
      // Her head, with a towel on it, in the tub she chose.
      if (inside < 0) return;
      const x = TUBS[inside].x;
      g.fillStyle = INK; g.fillRect(x - 7, 70, 14, 11); g.fillStyle = WHITE; g.fillRect(x - 6, 71, 12, 9); g.fillStyle = CORAL; g.fillRect(x - 6, 71, 4, 4); g.fillStyle = COCOA; g.fillRect(x + 2, 71, 4, 4);
      g.fillStyle = INK; g.fillRect(x - 4, 76, 2, 1); g.fillRect(x + 2, 76, 2, 1); g.fillStyle = PINK; g.fillRect(x - 5, 66, 10, 4);
    },
    leave() { game.enter("east2-yuya"); return false; },
  };
  return room;
};

/* ── あしゆ: the footbath. It costs nothing. ── */
const ashiyu: RoomMaker = (game) => {
  const old = actor("matsuda", 36, 112);
  let bare = false, soaking = 0, wet = false;
  const say = (line: Said) => tell(game, "おじいさん", line, old);
  function socks() {
    if (wet) return say(L("さきに あしを ふきましょう。", "Saki ni ashi o fukimashou.", "Dry your feet first."));
    bare = !bare; game.chime("pickup");
    tell(game, "タマ", bare ? L("くつしたを ぬぎます。", "Kutsushita o nugimasu.", "I take my socks off.") : L("くつしたを はきます。", "Kutsushita o hakimasu.", "I put my socks on."));
  }
  function bathe() {
    if (!bare) return say(L("くつしたを ぬいで ください。", "Kutsushita o nuide kudasai.", "Take your socks off first."));
    if (soaking) return say(L("きもちいいですね。", "Kimochi ii desu ne.", "Feels good, doesn't it?"));
    soaking = 6; wet = true; game.chime("good");
    tell(game, "タマ", L("あしを おゆに いれます。あったかい…。", "Ashi o oyu ni iremasu. Attakai…", "I put my feet in the hot water. So warm…"));
  }
  function towel() {
    if (!wet) return say(L("タオルは そこです。", "Taoru wa soko desu.", "The towels are there."));
    wet = false; soaking = 0; game.chime("pickup");
    tell(game, "タマ", L("あしを ふきました。", "Ashi o fukimashita.", "I have dried my feet."));
  }
  const pool = make(150, 62, (_, r) => { box(r, 0, 0, 150, 62, WOOD); box(r, 8, 8, 134, 46, "#9DD4F2"); for (let y = 16; y < 50; y += 10) for (let x = 18 + (y % 20); x < 130; x += 30) r(x, y, 12, 1, WHITE); box(r, 72, 8, 6, 46, DARK_WOOD); });
  const rack = make(34, 34, (_, r) => { box(r, 0, 0, 34, 34, DARK_WOOD); for (const y of [4, 14, 24]) { box(r, 4, y, 12, 7, WHITE); box(r, 18, y, 12, 7, PINK); } });
  const view = make(100, 40, (g, r) => { box(r, 0, 0, 100, 40, DARK_WOOD); r(3, 3, 94, 34, "#C6D8F8"); for (let y = 16; y < 37; y++) { const h = (y - 12) * 1.6; r(Math.max(3, 36 - h), y, Math.min(h * 2, 80), 1, "#A98BEB"); } oval(g, 80, 12, 6, 6, CORAL); oval(g, 62, 33, 14, 8, PINK); });
  const room: Room = {
    ja: "あしゆ", name: "Footbath", w: 260, h: 204, floor: ["#C99A6A", "#BF8F60"], wall: "#E8D8C8",
    people: [old],
    things: [
      flat(view, 130, 48), flat(label("あしゆ むりょう", 8), 40, 26),
      flat(pool, 130, 142),
      thing(benchArt(150, "#E8B878"), 130, 166, [150, 6]), thing(rack, 232, 96, [34, 14]),
      thing(lanternArt("#FFB938", "ゆ"), 24, 66, [12, 4]), thing(vaseArt(), 230, 160, [14, 8]),
    ],
    spots: [
      spot(36, 176, "Use", "くつした", socks),
      spot(130, 176, "Sit", "あしゆ", bathe),
      spot(232, 110, "Take", "タオル", towel),
      spot(36, 128, "Talk", "おじいさん", () => say(L("あしだけでも、からだが あったまりますよ。", "Ashi dake demo, karada ga attamarimasu yo.", "Even with only your feet in, your whole body warms up."))),
    ],
    update(dt) { if (soaking) { soaking = Math.max(0, soaking - dt); if (!soaking) { game.chime("bell"); game.toast("ぽかぽかです！ Warm all over. Dry your feet at the towels."); } } },
    draw(g, t) {
      g.fillStyle = "rgba(255,255,255,.55)";
      for (let i = 0; i < 9; i++) { const up = (t * 8 + i * 7) % 26; g.fillRect(70 + i * 15 + Math.round(Math.sin(t + i) * 3), Math.round(122 - up), 3, 5); }
    },
    leave() {
      if (bare) { game.say("おじいさん", "くつしたを わすれて いますよ。", "Kutsushita o wasurete imasu yo.", "You have forgotten your socks.", old.img); return false; }
      return true;
    },
  };
  return room;
};

/* ── しゃてき: five corks ── */
const TARGETS: (Said & { chance: number; x: number; y: number; colour: string })[] = [
  { ...L("キャラメル", "kyarameru", "a box of caramels"), chance: 0.8, x: 70, y: 48, colour: GOLD },
  { ...L("ラムネがし", "ramunegashi", "ramune candy"), chance: 0.75, x: 130, y: 48, colour: LIGHT_BLUE },
  { ...L("こま", "koma", "a spinning top"), chance: 0.6, x: 190, y: 48, colour: CORAL },
  { ...L("ふうりん", "fuurin", "a wind chime"), chance: 0.45, x: 100, y: 78, colour: "#A98BEB" },
  { ...L("ねこの にんぎょう", "neko no ningyou", "a cat doll"), chance: 0.3, x: 164, y: 78, colour: WHITE },
];
const PATSU = ["いっぱつ", "にはつ", "さんぱつ", "よんはつ", "ごはつ"];
const shateki: RoomMaker = (game) => {
  const keeper = actor("tetsu", 248, 122);
  let corks = 0, flash = 0, aimed = 0;
  const down = TARGETS.map(() => false);
  const say = (line: Said) => tell(game, "おにいさん", line, keeper);
  function pay() {
    if (corks) return say(L("だいで うって ください。", "Dai de utte kudasai.", "Shoot from the counter."));
    ask(game, "しゃてき", L("ごはつ さんびゃくえんです。やって いきますか。", "Gohatsu sanbyaku en desu. Yatte ikimasu ka.", "Five shots for ¥300. Will you play?"), [
      reply(L("やります", "yarimasu", "I'll play"), () => {
        if (!canPay(game, 300, "おにいさん", keeper)) return;
        game.pay(300); game.chime("coin"); corks = 5; down.fill(false);
        say(L("はい、コルクを ごこ。がんばって！", "Hai, koruku o goko. Ganbatte!", "Here are five corks. Good luck!"));
      }, { end: "¥300" }),
    ]);
  }
  const left = (n: number) => `${n} ${n === 1 ? "shot" : "shots"} left.`;
  function shoot() {
    if (!corks) return say(L("さきに おかいけいを おねがいします。", "Saki ni okaikei o onegai shimasu.", "Pay me first, please."));
    const rows: Row[] = TARGETS.map((t, i) => reply(L(t.ja, t.romaji, t.en), () => {
      corks--; aimed = i; flash = 0.4; game.closeMenu();
      if (Math.random() < t.chance) { down[i] = true; give(game, { ja: t.ja, romaji: t.romaji, en: t.en }); game.chime("good"); say(L(`あたり！ ${t.ja}を どうぞ。`, `Atari! ${t.romaji} o douzo.`, `A hit! Here is ${t.en}. ${left(corks)}`)); }
      else { game.chime("bad"); say(L("おしい！", "Oshii!", `So close! ${left(corks)}`)); }
    }, { disabled: down[i], end: t.chance > 0.7 ? "★" : t.chance > 0.4 ? "★★" : "★★★" }));
    ask(game, "ねらう", L("どれを ねらいますか。", "Dore o neraimasu ka.", "Which will you aim at?"), rows, `あと ${PATSU[corks - 1]}`);
  }
  const shelves = make(220, 74, (_, r) => { box(r, 0, 0, 220, 74, "#5B3A2E"); r(4, 34, 212, 5, WOOD); r(4, 64, 212, 5, WOOD); for (let x = 8; x < 216; x += 16) r(x, 3, 8, 6, x % 3 ? "#D63A4F" : CREAM); });
  const gun = make(30, 8, (_, r) => { box(r, 0, 2, 22, 4, STONE); box(r, 18, 1, 12, 7, DARK_WOOD); });
  const room: Room = {
    ja: "しゃてき", name: "Cork gun gallery", w: 280, h: 204, floor: ["#A87C5C", "#9C7152"], wall: "#D63A4F",
    people: [keeper],
    things: [
      flat(label("しゃてき 5はつ 300えん", 7), 140, 16), flat(shelves, 130, 100),
      thing(counterArt(180, "#9B5A3C", "#E8B878"), 126, 150, [180, 14]), on(gun, 92, 138, 150), on(gun, 160, 138, 150),
      thing(lanternArt("#FFB938", "的"), 20, 68, [12, 4]), thing(lanternArt("#FFB938", "的"), 262, 68, [12, 4]),
    ],
    spots: [
      spot(126, 166, "Shoot", "じゅう", shoot),
      spot(248, 138, "Pay", "おにいさん", pay),
    ],
    update(dt) { flash = Math.max(0, flash - dt); },
    draw(g) {
      TARGETS.forEach((t, i) => {
        const x = t.x, y = t.y + 2;
        g.fillStyle = INK;
        if (down[i]) { g.fillRect(x - 8, y + 4, 17, 6); g.fillStyle = t.colour; g.fillRect(x - 7, y + 5, 15, 4); return; }
        g.fillRect(x - 6, y - 8, 13, 18); g.fillStyle = t.colour; g.fillRect(x - 5, y - 7, 11, 16);
        g.fillStyle = INK; if (i === 4) { g.fillRect(x - 5, y - 11, 3, 4); g.fillRect(x + 3, y - 11, 3, 4); g.fillRect(x - 2, y - 3, 1, 2); g.fillRect(x + 2, y - 3, 1, 2); } else g.fillRect(x - 3, y - 2, 7, 3);
      });
      if (flash) { const t = TARGETS[aimed]; g.fillStyle = "#C08A5A"; const k = 1 - flash / 0.4; g.fillRect(Math.round(126 + (t.x - 126) * k) - 2, Math.round(136 + (t.y - 136) * k) - 2, 5, 5); }
    },
  };
  return room;
};

/* ── まんじゅう: steamed while you wait ── */
const SETS = [
  { l: L("ひとつ", "hitotsu", "one"), n: 1, yen: 120 },
  { l: L("みっつ", "mittsu", "three"), n: 3, yen: 350 },
  { l: L("むっつ", "muttsu", "six, in a box"), n: 6, yen: 700 },
];
const bun = () => make(14, 11, (g) => { oval(g, 7, 6, 7, 5, INK); oval(g, 7, 5.5, 6, 4, "#E8B878"); oval(g, 5, 4, 2, 1.2, CREAM); });
const manju: RoomMaker = (game) => {
  const seller = actor("fujita", 92, 96);
  let order: (typeof SETS)[number] | null = null, home = false, steaming = 0, ready = false;
  const say = (line: Said) => tell(game, "おばさん", line, seller);
  function counter() {
    if (steaming) return say(L("もうすこし おまち ください。", "Mou sukoshi omachi kudasai.", "Wait just a little longer."));
    if (ready) return hand();
    ask(game, "おばさん", L("いらっしゃい。いくつに しますか。", "Irasshai. Ikutsu ni shimasu ka.", "Welcome. How many would you like?"), SETS.map((s) => reply(L(`${s.l.ja} ください`, `${s.l.romaji} kudasai`, `${s.l.en}, please`), () => {
      if (!canPay(game, s.yen, "おばさん", seller)) return;
      ask(game, "おばさん", L("こちらで おめしあがりですか、おもちかえりですか。", "Kochira de omeshiagari desu ka, omochikaeri desu ka.", "Eating here, or taking them away?"), [
        reply(L("ここで たべます", "koko de tabemasu", "I'll eat here"), () => pay(s, false)),
        reply(L("もちかえりで", "mochikaeri de", "to take away, please"), () => pay(s, true)),
      ]);
    }, { end: yen(s.yen) })));
  }
  function pay(s: (typeof SETS)[number], takeaway: boolean) {
    settle(game, "おばさん", seller, s.yen, () => { order = s; home = takeaway; steaming = 4; });
  }
  function hand() {
    const s = order!;
    ready = false; order = null; game.chime("good");
    if (home) { for (let i = 0; i < s.n; i++) give(game, { ja: "おんせんまんじゅう", romaji: "onsen manjuu", en: "a hot spring bun", icon: bun() }); return say(L("はい、どうぞ。あついうちに たべてね。", "Hai, douzo. Atsui uchi ni tabete ne.", "Here you are. Eat them while they are hot.")); }
    ask(game, "まんじゅう", L("おまたせ。あついから きを つけてね。", "Omatase. Atsui kara ki o tsukete ne.", "Sorry to keep you. It's hot, so be careful."), [reply(L("いただきます", "itadakimasu", "(said before eating)"), () => tell(game, "タマ", L("あまくて、おいしい！", "Amakute, oishii!", "Sweet and delicious!")))]);
  }
  const steamer = make(48, 46, (_, r) => { box(r, 4, 28, 40, 18, "#75645C"); r(14, 36, 20, 8, INK); r(18, 39, 4, 4, CORAL); r(24, 38, 4, 5, GOLD); for (const y of [4, 12, 20]) { box(r, 0, y, 48, 10, "#E8B878"); r(2, y + 4, 44, 1, DARK_WOOD); } box(r, 4, 0, 40, 6, WOOD); });
  const boxes = make(46, 30, (_, r) => { for (const [x, y] of [[0, 16], [23, 16], [11, 2]]) { box(r, x, y, 23, 13, CREAM); box(r, x + 2, y + 3, 19, 7, "#D9553A"); r(x + 8, y + 5, 7, 2, CREAM); } });
  const room: Room = {
    ja: "まんじゅう", name: "Manju shop", w: 260, h: 192, floor: ["#C99A6A", "#BF8F60"], wall: "#F3DCC0",
    people: [seller],
    things: [
      flat(label("ひとつ 120えん", 7), 60, 22), flat(label("むっつ 700えん", 7), 134, 22), flat(windowArt(40, 30), 214, 44),
      thing(steamer, 36, 100, [48, 18]),
      thing(counterArt(70, "#7657B8"), 100, 114, [70, 14]), on(bun(), 84, 102, 114), on(bun(), 100, 100, 114), on(bun(), 116, 102, 114),
      thing(boxes, 176, 76, [46, 16]),
      thing(benchArt(48, "#D63A4F"), 210, 140, [48, 8]), thing(vaseArt(), 236, 82, [14, 8]), thing(lanternArt("#D63A4F", "湯"), 24, 160, [12, 4]),
    ],
    spots: [spot(100, 128, "Buy", "まんじゅう", counter)],
    update(dt) { if (steaming) { steaming = Math.max(0, steaming - dt); if (!steaming) { ready = true; game.chime("bell"); game.toast("むしあがりました！ (Steamed and ready. Go to the counter.)"); } } },
    draw(g, t) {
      g.fillStyle = "rgba(255,255,255,.65)";
      for (let i = 0; i < (steaming ? 10 : 4); i++) { const up = (t * 12 + i * 5) % 30; g.fillRect(18 + ((i * 11) % 36), Math.round(56 - up), 3, 5); }
    },
    leave() {
      if (order) { game.say("おばさん", "おきゃくさん、まんじゅう わすれてますよ！", "Okyakusan, manjuu wasuretemasu yo!", "Don't forget your buns!", seller.img); return false; }
      return true;
    },
  };
  return room;
};

export const spaRooms: Record<string, RoomMaker> = { "east2-ryokan": ryokan, "east2-ryokan-room": inRoom, "east2-yuya": yuya, "east2-yuya-bath": yuyaBath, "east2-ashiyu": ashiyu, "east2-shateki": shateki, "east2-manju": manju };
