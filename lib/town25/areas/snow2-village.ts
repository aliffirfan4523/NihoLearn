/** Inside the ski and hot spring village: ski rental, the lift, the slope, the ramen shop, the log lodge and the bath. */
import { BLUE, COCOA, CORAL, CREAM, DARK_WOOD, GOLD, INK, LIGHT_BLUE, PINK, RED, STONE, WHITE, WOOD, label, make, type Draw, type Room, type RoomMaker, type Row } from "../rooms/api";
import { benchArt, box, clockArt, counterArt, flat, floorMat, on, oval, spot, tableArt, thing, vaseArt, windowArt } from "../rooms/places-kit";
import { eat, lowMoney } from "../rooms/shops-kit";
import { DEEP, SHADE, SNOW, koharuArt, pine, rinArt, skis, snowman, tetsuArt } from "./snow2-art";
import { L, ask, buy, flag, give, icon, remember, reply, tell, ware, yen, type Said } from "./snow2-kit";

const person = (coat: string, hair: string, x: number, y: number) => ({
  img: make(14, 25, (_, r) => { box(r, 2, 1, 10, 11, "#F6CBA4"); r(3, 2, 8, 3, hair); r(3, 4, 1, 4, hair); r(10, 4, 1, 4, hair); r(5, 7, 1, 2, INK); r(8, 7, 1, 2, INK); box(r, 1, 11, 12, 10, coat); r(6, 12, 2, 8, CREAM); box(r, 3, 20, 4, 5, COCOA); box(r, 7, 20, 4, 5, COCOA); }),
  x, y,
});

/* ── Ski rental ── */
const rental: RoomMaker = (game) => {
  const clerk = person("#D9553A", "#4B2A20", 140, 92);
  const say = (l: Said) => tell(game, "てんいん", l, clerk);
  lowMoney(game);
  const geared = () => flag(game, "gear", false);
  const order = () => {
    if (geared()) return ask(game, "てんいん", L("ごへんきゃくですか。", "Go-henkyaku desu ka.", "Are you returning your rental?"), [
      reply(L("はい、かえします", "hai, kaeshimasu", "yes, I'll return them"), () => { remember(game, "gear", false); game.chime("pickup"); say(L("ありがとうございました。", "Arigatou gozaimashita.", "Thank you very much.")); }),
      reply(L("いいえ、まだです", "iie, mada desu", "no, not yet"), () => game.closeMenu()),
    ]);
    ask(game, "てんいん", L("いらっしゃいませ。スキーと スノーボード、どちらに なさいますか。", "Irasshaimase. Sukii to sunooboodo, dochira ni nasaimasu ka.", "Welcome. Skis or a snowboard?"), [
      reply(L("スキーを かります", "sukii o karimasu", "I'll rent skis"), () => shoe("スキー")),
      reply(L("スノーボードを かります", "sunooboodo o karimasu", "I'll rent a snowboard"), () => shoe("スノーボード")),
    ]);
  };
  const shoe = (kind: string) => ask(game, "てんいん", L("くつの サイズは おいくつですか。", "Kutsu no saizu wa oikutsu desu ka.", "What is your shoe size?"),
    ([["じゅうよんセンチ", "juuyon senchi", "14 cm"], ["にじゅうごセンチ", "nijuugo senchi", "25 cm"]] as const).map(([ja, ro, en]) => reply(L(`${ja}です`, `${ro} desu`, en), () => {
      if (en !== "14 cm") { game.chime("bad"); return say(L("それは おおきすぎますね。", "Sore wa ookisugimasu ne.", "That is far too big for your paws. Try again.")); }
      buy(game, "てんいん", clerk, 1500, () => { remember(game, "gear", true); game.toast(`${kind}と くつを かりました。リフトの のりばへ どうぞ。 (Now go to the lift.)`); });
    })), "レンタル いちにち ¥1,500");
  const wear = () => tell(game, "タマ", L("あたたかい ふくと てぶくろが あります。", "Atatakai fuku to tebukuro ga arimasu.", "There are warm clothes and gloves."));
  const rack = () => make(70, 40, (_, r) => { r(0, 3, 70, 3, INK); [["#4F7BD9", WHITE], ["#D63A4F", GOLD], ["#7657B8", PINK]].forEach(([c, d], i) => { const x = 6 + i * 22; box(r, x, 6, 16, 28, c); box(r, x - 3, 8, 5, 18, c); box(r, x + 14, 8, 5, 18, c); r(x + 7, 8, 2, 24, d); }); r(1, 3, 3, 37, INK); r(66, 3, 3, 37, INK); });
  const boots = () => make(60, 40, (_, r) => { box(r, 0, 0, 60, 40, DARK_WOOD); for (const y of [4, 22]) { r(3, y, 54, 14, "#5B3A2E"); for (let x = 5; x < 52; x += 13) { box(r, x, y + 1, 7, 12, "#43332D"); box(r, x, y + 8, 11, 6, "#43332D"); r(x + 1, y + 4, 5, 1, RED); } } });
  const room: Room = {
    ja: "スキー レンタル", name: "Ski rental", w: 280, h: 196, floor: ["#B8ADB0", "#ADA1A5"], wall: "#C99A6A",
    people: [clerk],
    things: [
      flat(floorMat(66, 34, "#9B5A3C"), 140, 160), flat(label("いちにち ¥1,500", 8), 140, 24), flat(windowArt(36, 26), 210, 40),
      thing(skis(), 26, 82, [26, 8]), thing(skis(), 56, 82, [26, 8]), thing(skis(), 86, 82, [26, 8]),
      thing(counterArt(74, "#D9553A"), 140, 118, [74, 14]), thing(boots(), 242, 100, [60, 30]), thing(rack(), 52, 152, [70, 10]),
      thing(benchArt(44, "#4F7BD9"), 232, 160, [44, 8]), thing(snowman(), 262, 188, [14, 8]),
    ],
    spots: [spot(140, 134, "Rent", "うけつけ", order), spot(52, 168, "Look", "スキーウェア", wear)],
  };
  return room;
};

/* ── The lift station: buy a ticket, go through the gate ── */
const ticketIcon = () => icon(18, 11, (r, b) => { b(0, 0, 18, 11, "#FFF3DC"); r(1, 1, 16, 3, BLUE); r(3, 6, 12, 1, INK); r(3, 8, 8, 1, INK); });
const lift: RoomMaker = (game) => {
  const rin = { img: rinArt(), x: 222, y: 126 };
  const window_ = person("#4F7BD9", "#2A2030", 62, 88);
  const say = (l: Said) => tell(game, "りんさん", l, rin);
  lowMoney(game);
  const rides = () => flag(game, "rides", 0);
  const ticket = () => ask(game, "きっぷうりば", L("リフトけんは どれに なさいますか。", "Rifuto ken wa dore ni nasaimasu ka.", "Which lift ticket would you like?"),
    ([["いっかいけん", "ikkai ken", "one ride", 1, 500], ["ごかいけん", "gokai ken", "five rides", 5, 2000]] as const).map(([ja, ro, en, n, price]): Row => ({
      label: ja, sub: `${ro}, ${en}`, end: yen(price), icon: ticketIcon(),
      pick: () => buy(game, "きっぷうりば", window_, price, () => { remember(game, "rides", rides() + n); game.toast(`リフトけんを かいました。あと ${rides()}かい。 (Rides left: ${rides()})`); }),
    })), `もっている けん: ${rides()}かい`);
  const gate = () => {
    if (!flag(game, "gear", false)) return say(L("スキーは おもちですか。となりの みせで レンタル できますよ。", "Sukii wa omochi desu ka. Tonari no mise de rentaru dekimasu yo.", "Do you have skis? You can rent them at the shop next door."));
    if (!rides()) return say(L("リフトけんを かって ください。", "Rifuto ken o katte kudasai.", "Please buy a lift ticket."));
    remember(game, "rides", rides() - 1);
    game.chime("bell");
    game.enter("snow2-ride");
  };
  const map = () => tell(game, "タマ", L("うえから したまで、コースは ふたつです。", "Ue kara shita made, koosu wa futatsu desu.", "There are two courses from the top to the bottom."));
  const chairs = () => make(84, 46, (_, r) => { r(0, 2, 84, 2, INK); for (const x of [8, 50]) { r(x + 12, 4, 2, 18, INK); box(r, x, 20, 26, 5, "#857A80"); box(r, x, 30, 26, 6, RED); r(x + 2, 24, 2, 7, INK); r(x + 22, 24, 2, 7, INK); } });
  const booth = () => make(64, 30, (_, r) => { box(r, 0, 0, 64, 30, "#4F7BD9"); box(r, 2, 0, 60, 6, CREAM); box(r, 22, 12, 20, 8, LIGHT_BLUE); r(4, 26, 56, 2, WHITE); });
  const gates = () => make(12, 30, (_, r) => { box(r, 0, 6, 12, 24, STONE); box(r, 1, 0, 10, 10, "#43332D"); r(3, 3, 6, 4, LIGHT_BLUE); r(2, 14, 8, 3, RED); });
  const poster = () => make(56, 38, (_, r) => { box(r, 0, 0, 56, 38, LIGHT_BLUE); for (let y = 8; y < 34; y++) r(28 - y * 0.7, y, y * 1.4, 1, SNOW); for (let y = 10; y < 34; y += 2) { r(24 + Math.sin(y / 4) * 8, y, 2, 2, RED); r(32 + (y - 10) / 2, y, 2, 2, BLUE); } });
  const room: Room = {
    ja: "リフトの のりば", name: "Ski lift station", w: 290, h: 200, floor: ["#D5E0F8", "#C9D6F4"], wall: "#9DB9F2",
    people: [window_, rin],
    things: [
      flat(floorMat(120, 36, "#9DB9F2"), 80, 154), flat(chairs(), 232, 50), flat(poster(), 138, 46), flat(label("きっぷ", 9), 62, 22),
      thing(booth(), 62, 108, [64, 30]), thing(gates(), 190, 100, [12, 10]), thing(gates(), 268, 100, [12, 10]),
      flat(floorMat(64, 40, "#B4C6EE"), 229, 108), thing(skis(), 24, 180, [26, 8]), thing(benchArt(40, "#D9553A"), 250, 186, [40, 8]),
    ],
    spots: [spot(62, 128, "Buy", "きっぷうりば", ticket), spot(229, 86, "Ride", "リフト", gate), spot(138, 70, "Look", "コースの ちず", map), spot(222, 142, "Talk", "りんさん", () => say(L("きっぷを かって、ゲートを とおって ください。", "Kippu o katte, geeto o tootte kudasai.", "Buy a ticket, then go through the gate.")))],
  };
  return room;
};

/* ── On the chair ── */
const ride: RoomMaker = (game) => {
  const W = 260, H = 190, LONG = 9;
  const view = make(W, H - 56, () => {});
  const g = view.getContext("2d")!;
  const r: Draw = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const tree = pine();
  let t = 0, arrived = false;
  const paint = () => {
    r(0, 0, W, H - 56, SNOW);
    const move = t * 16;
    for (let i = 0; i < 12; i++) { const y = ((i * 47 + move) % 190) - 40; g.drawImage(tree, i % 2 ? 8 + (i % 4) * 12 : W - 40 - (i % 4) * 12, y); }
    for (let i = 0; i < 40; i++) r((i * 67) % W, ((i * 31 + move) % 150) - 6, 6, 2, i % 2 ? SHADE : DEEP);
    r(W / 2 - 1, 0, 2, H, INK);
    // The chair under Tama.
    box(r, W / 2 - 34, 62, 68, 8, "#857A80"); box(r, W / 2 - 34, 84, 68, 10, RED); r(W / 2 - 30, 70, 3, 14, INK); r(W / 2 + 27, 70, 3, 14, INK);
  };
  paint();
  const look = () => {
    if (arrived) return;
    ask(game, "リフト", L("たかいですね。", "Takai desu ne.", "We are high up, aren't we?"), [
      reply(L("やまが きれいです", "yama ga kirei desu", "the mountain is beautiful"), () => game.closeMenu()),
      reply(L("ちょっと こわいです", "chotto kowai desu", "it's a bit scary"), () => tell(game, "こはる", L("だいじょうぶ！ すぐ つくよ。", "Daijoubu! Sugu tsuku yo.", "It's all right! We'll be there soon."), friend)),
    ]);
  };
  const off = () => {
    if (!arrived) return tell(game, "タマ", L("まだ つきません。", "Mada tsukimasen.", "Not there yet."));
    game.chime("good"); game.enter("snow2-slope");
  };
  const friend = { img: koharuArt(), x: W / 2 + 18, y: 144 };
  const room: Room = {
    ja: "リフト", name: "On the ski lift", w: W, h: H, floor: [SNOW, SNOW], wall: "#9DB9F2", shut: true, start: { x: W / 2 - 12, y: 144 },
    people: [friend],
    things: [flat(view, W / 2, H)],
    spots: [spot(W / 2 - 40, 146, "Look", "けしき", look, { reach: 40 }), spot(W / 2, 160, "Get off", "おりば", off, { reach: 44 })],
    update(dt) {
      if (arrived) return;
      t += dt;
      paint();
      if (t >= LONG) { arrived = true; game.chime("bell"); game.toast("もうすぐ おりばです。きを つけて おりて ください。 (Press Get off.)"); }
    },
  };
  return room;
};

/* ── The slope: ski down by listening to which way to turn ── */
const TURNS: [Said, string][] = [
  [L("みぎに まがって ください。", "Migi ni magatte kudasai.", "Turn right."), "right"],
  [L("ひだりに まがって ください。", "Hidari ni magatte kudasai.", "Turn left."), "left"],
  [L("まっすぐ いって ください。", "Massugu itte kudasai.", "Go straight."), "straight"],
  [L("ゆっくり すべって ください。", "Yukkuri subette kudasai.", "Ski slowly."), "slow"],
  [L("とまって ください。", "Tomatte kudasai.", "Stop."), "stop"],
];
const MOVES: [string, Said][] = [["left", L("ひだり", "hidari", "left")], ["right", L("みぎ", "migi", "right")], ["straight", L("まっすぐ", "massugu", "straight")], ["slow", L("ゆっくり", "yukkuri", "slowly")], ["stop", L("ストップ", "sutoppu", "stop")]];
const slope: RoomMaker = (game) => {
  const rin = { img: rinArt(), x: 88, y: 92 };
  const say = (l: Said) => tell(game, "りんさん", l, rin);
  const run = (gates: number) => {
    let falls = 0;
    const gate = (i: number) => {
      if (i === gates) {
        const prize = falls ? 200 : 600;
        game.earn(prize); game.chime("coin"); remember(game, "runs", flag(game, "runs", 0) + 1);
        return say(falls ? L("よく できました！", "Yoku dekimashita!", `Well done! You fell ${falls} ${falls === 1 ? "time" : "times"}. Prize: ${yen(prize)}.`) : L("すごい！ いちども ころびませんでした。", "Sugoi! Ichido mo korobimasen deshita.", `Amazing! Not one fall. Prize: ${yen(prize)}.`));
      }
      const [line, want] = TURNS[(i * 3 + flag(game, "runs", 0) + Math.floor(Math.random() * 5)) % 5];
      const move = (ok: boolean) => () => { if (ok) game.chime("pickup"); else { falls++; game.chime("bad"); game.toast("ころびました！ (You fell. Up you get.)"); } gate(i + 1); };
      ask(game, "りんさん", line, MOVES.map(([id, l]) => reply(l, move(id === want))), `ゲート ${i + 1} / ${gates}`);
    };
    gate(0);
  };
  const start = () => ask(game, "りんさん", L("どの コースを すべりますか。", "Dono koosu o suberimasu ka.", "Which course will you ski?"), [
    reply(L("はじめての コース", "hajimete no koosu", "beginner course"), () => run(4)),
    reply(L("むずかしい コース", "muzukashii koosu", "hard course"), () => run(7)),
  ]);
  const down = () => { game.chime("door"); game.enter("snow2-lift"); };
  const view = () => tell(game, "タマ", L("むらが ちいさく みえます。ゆげも みえます。", "Mura ga chiisaku miemasu. Yuge mo miemasu.", "The village looks small. I can see the steam too."));
  const hill = () => make(300, 150, (_, r) => {
    for (let i = 0; i < 70; i++) r((i * 83) % 290, (i * 37) % 146, 9, 2, i % 2 ? SHADE : DEEP);
    for (let y = 4; y < 146; y += 3) { r(150 + Math.sin(y / 18) * 36 - 6, y, 2, 3, DEEP); r(150 + Math.sin(y / 18) * 36 + 6, y, 2, 3, DEEP); }
  });
  const flagArt = (c: string) => make(14, 24, (_, r) => { r(1, 0, 2, 24, INK); box(r, 3, 1, 11, 8, c); });
  const peaks = () => make(300, 46, (_, r) => { for (const [cx, h] of [[50, 36], [140, 44], [240, 32]]) for (let y = 0; y < h; y++) r(cx - y * 1.6, 46 - h + y, y * 3.2, 1, y < h / 3 ? SNOW : y % 9 < 3 ? DEEP : "#8FA6DC"); });
  const room: Room = {
    ja: "やまの うえ", name: "Top of the slope", w: 300, h: 210, floor: [SNOW, "#EEF3FF"], wall: "#7FA3F0",
    people: [rin],
    things: [
      flat(peaks(), 150, 56), flat(hill(), 150, 208),
      thing(pine(), 24, 88, [10, 6]), thing(pine(), 276, 88, [10, 6]), thing(pine(0.8), 40, 150, [8, 5]), thing(pine(), 264, 164, [10, 6]), thing(pine(1.2), 14, 204, [10, 6]), thing(pine(), 286, 206, [10, 6]),
      thing(flagArt(RED), 128, 116, [4, 4]), thing(flagArt(BLUE), 184, 140, [4, 4]), thing(flagArt(RED), 120, 168, [4, 4]),
      thing(benchArt(36, "#9B5A3C"), 232, 106, [36, 8]),
    ],
    spots: [spot(150, 92, "Ski", "スタート", start), spot(232, 122, "Look", "けしき", view), spot(72, 188, "Go down", "した へ", down), spot(88, 110, "Talk", "りんさん", () => say(L("わたしの いう とおりに すべって ください。", "Watashi no iu toori ni subette kudasai.", "Ski the way I tell you.")))],
    leave: () => { game.enter("snow2-lift"); return false; },
  };
  return room;
};

/* ── みそ ramen: ticket machine, counter, self-serve water ── */
const bowl = (top: string) => icon(20, 14, (r, b) => { b(1, 6, 18, 5, "#D63A4F"); b(4, 10, 12, 4, "#D63A4F"); b(2, 4, 16, 4, "#D88A30"); r(4, 2, 5, 4, top); r(10, 3, 5, 3, "#8A5A44"); r(13, 1, 3, 3, WHITE); });
const DISHES = [
  ["みそラーメン", "miso raamen", "miso ramen", 900, CREAM], ["コーンバターみそラーメン", "koon bataa miso raamen", "miso ramen with corn and butter", 1100, GOLD], ["ぎょうざ", "gyouza", "dumplings", 400, "#F5D9A8"],
] as const;
const ramen: RoomMaker = (game) => {
  const tetsu = { img: tetsuArt(), x: 150, y: 80 };
  const say = (l: Said) => tell(game, "てつさん", l, tetsu);
  lowMoney(game);
  const dishes = DISHES.map(([ja, romaji, en, price, c]) => ware(ja, romaji, en, price, ja === "ぎょうざ" ? icon(20, 10, (r, b) => { b(0, 5, 20, 5, WHITE); for (const x of [2, 8, 14]) { b(x, 1, 6, 6, "#F5D9A8"); r(x + 1, 3, 4, 1, "#C97F1E"); } }) : bowl(c)));
  let ticket = -1, full = false, water = false, empty = false;
  const machine = () => {
    if (ticket >= 0) return say(L("しょっけん、ちょうだいします！", "Shokken, choudai shimasu!", "I'll take your meal ticket!"));
    ask(game, "けんばいき", L("さきに しょっけんを かって ください。", "Saki ni shokken o katte kudasai.", "Please buy a meal ticket first."), dishes.map((d, i): Row => ({
      label: d.ja, sub: `${d.romaji}, ${d.en}`, end: yen(d.price), icon: d.icon,
      pick: () => buy(game, "けんばいき", undefined, d.price, () => { ticket = i; game.toast("しょっけんが でました。カウンターで わたして ください。 (Give it at the counter.)"); }),
    })));
  };
  const counter = () => {
    if (empty) { empty = false; game.chime("good"); return say(L("どんぶり、ありがとう！ また きてね！", "Donburi, arigatou! Mata kite ne!", "Thanks for bringing the bowl up! Come again!")); }
    if (full) return eat(game, dishes[ticket], L("あつくて、おいしいです。", "atsukute, oishii desu", "Hot and tasty."), () => { full = false; empty = true; ticket = -1; game.toast("どんぶりを カウンターに かえしましょう。 (Return the bowl to the counter.)"); });
    if (ticket < 0) return say(L("いらっしゃい！ あそこで しょっけんを かってね。", "Irasshai! Asoko de shokken o katte ne.", "Welcome! Buy a ticket over there."));
    const serve = () => { full = true; game.chime("bell"); say(L("へい、おまち！", "Hei, omachi!", "Here you go! Press the counter again to eat.")); };
    if (dishes[ticket].ja === "ぎょうざ") return serve();
    ask(game, "てつさん", L("めんの かたさは どうしますか。", "Men no katasa wa dou shimasu ka.", "How firm would you like the noodles?"), [["かため", "katame", "firm"], ["ふつう", "futsuu", "normal"], ["やわらかめ", "yawarakame", "soft"]].map(([ja, ro, en]) => reply(L(`${ja}で`, `${ro} de`, en), () =>
      ask(game, "てつさん", L("にんにくは いれますか。", "Ninniku wa iremasu ka.", "Shall I add garlic?"), [reply(L("はい、おねがいします", "hai, onegai shimasu", "yes, please"), serve), reply(L("いいえ、けっこうです", "iie, kekkou desu", "no, thank you"), serve)]))));
  };
  const pour = () => { water = true; game.chime("pickup"); tell(game, "タマ", L("みずは セルフサービスです。コップに いれました。", "Mizu wa serufu saabisu desu. Koppu ni iremashita.", "Water is self-service. I filled a cup.")); };
  const seat = () => tell(game, "タマ", water ? L("みずを のみます。ふう。", "Mizu o nomimasu. Fuu.", "I drink my water. Ahh.") : L("いすに すわります。いい においです。", "Isu ni suwarimasu. Ii nioi desu.", "I sit down. It smells good."));
  const vending = () => make(36, 52, (_, r) => { box(r, 0, 0, 36, 52, "#D63A4F"); box(r, 3, 3, 30, 24, CREAM); for (let y = 6; y < 24; y += 6) for (let x = 6; x < 30; x += 9) box(r, x, y, 7, 5, y === 6 ? GOLD : WHITE); box(r, 8, 32, 8, 6, STONE); r(21, 33, 8, 2, INK); box(r, 8, 42, 20, 6, "#43332D"); });
  const pots = () => make(70, 30, (g, r) => { for (const x of [4, 40]) { box(r, x, 10, 26, 20, STONE); oval(g, x + 13, 11, 13, 4, INK); oval(g, x + 13, 11, 11.5, 3, "#D88A30"); r(x + 6, 2, 2, 5, WHITE); r(x + 14, 0, 2, 6, WHITE); } });
  const cooler = () => make(22, 34, (_, r) => { box(r, 0, 14, 22, 20, WOOD); box(r, 3, 0, 10, 16, LIGHT_BLUE); r(5, 3, 2, 10, WHITE); for (const x of [13, 17]) box(r, x, 9, 4, 6, WHITE); });
  const stool = () => make(14, 14, (_, r) => { box(r, 0, 0, 14, 7, RED); box(r, 3, 6, 3, 8, DARK_WOOD); box(r, 8, 6, 3, 8, DARK_WOOD); });
  const curtain = () => make(120, 18, (_, r) => { r(0, 0, 120, 2, DARK_WOOD); for (let x = 2; x < 116; x += 20) box(r, x, 2, 18, 15, RED); });
  const room: Room = {
    ja: "みそラーメン てつ", name: "Tetsu miso ramen", w: 290, h: 200, floor: ["#8A5A44", "#7F503C"], wall: "#E8C9A0",
    people: [tetsu],
    things: [
      flat(floorMat(188, 28, "#9B5A3C"), 150, 140), flat(pots(), 70, 56), flat(curtain(), 150, 18), flat(label("みそラーメン ¥900", 8), 244, 30),
      thing(counterArt(190, "#9B5A3C"), 150, 108, [190, 16]),
      thing(stool(), 80, 130, [14, 6]), thing(stool(), 116, 130, [14, 6]), thing(stool(), 190, 130, [14, 6]), thing(stool(), 222, 130, [14, 6]),
      thing(tableArt(34, 18), 226, 172, [34, 10]), on(bowl(CREAM), 226, 163, 172), thing(stool(), 198, 178, [14, 6]), thing(stool(), 254, 178, [14, 6]), thing(vending(), 36, 168, [36, 14]), thing(cooler(), 262, 136, [22, 12]), thing(vaseArt(RED), 270, 188, [14, 8]),
    ],
    spots: [spot(40, 182, "Buy", "けんばいき", machine), spot(150, 124, "Counter", "カウンター", counter), spot(262, 150, "Pour", "おみず", pour), spot(100, 140, "Sit", "いす", seat)],
    leave() {
      if (ticket >= 0) { say(L("おきゃくさん、まだ たべて ないよ！", "Okyakusan, mada tabete nai yo!", "Hey, you haven't eaten yet!")); return false; }
      return true;
    },
  };
  return room;
};

/* ── The log lodge ── */
const lodge: RoomMaker = (game) => {
  const host = person("#7A4B3A", "#8A7A98", 66, 100);
  const say = (l: Said) => tell(game, "ロッジの ひと", l, host);
  lowMoney(game);
  const stay = () => flag(game, "lodge", false);
  let coat = false;
  const front = () => {
    if (stay()) return say(L("おへやは あちらです。ごゆっくり。", "Oheya wa achira desu. Goyukkuri.", "Your room is over there. Please relax."));
    ask(game, "ロッジの ひと", L("いらっしゃいませ。おとまりですか。", "Irasshaimase. Otomari desu ka.", "Welcome. Are you staying?"), [
      reply(L("はい、いっぱく おねがいします", "hai, ippaku onegai shimasu", "yes, one night, please"), () => buy(game, "ロッジの ひと", host, 2000, () => { remember(game, "lodge", true); game.toast("ごゆっくり どうぞ。ベッドは みぎです。 (Your bed is on the right.)"); })),
      reply(L("また きます", "mata kimasu", "I'll come again"), () => game.closeMenu()),
    ], "いっぱく ¥2,000");
  };
  const hang = () => { coat = !coat; game.chime("pickup"); tell(game, "タマ", coat ? L("コートを ぬいで、かけました。", "Kooto o nuide, kakemashita.", "I took my coat off and hung it up.") : L("コートを きました。", "Kooto o kimashita.", "I put my coat on.")); };
  const fire = () => ask(game, "だんろ", L("ひが あたたかいです。", "Hi ga atatakai desu.", "The fire is warm."), [
    reply(L("まきを いれる", "maki o ireru", "add a log"), () => { game.chime("pickup"); tell(game, "タマ", L("ぱちぱち。ひが おおきく なりました。", "Pachi pachi. Hi ga ookiku narimashita.", "Crackle, crackle. The fire grew bigger.")); }),
    reply(L("ココアを のむ", "kokoa o nomu", "drink cocoa"), () => { game.chime("good"); tell(game, "タマ", L("あまくて、あたたかいです。", "Amakute, atatakai desu.", "Sweet and warm.")); }),
  ]);
  const bed = () => {
    if (!stay()) return say(L("さきに うけつけを して ください。", "Saki ni uketsuke o shite kudasai.", "Please check in first."));
    ask(game, "ベッド", L("もう ねますか。", "Mou nemasu ka.", "Going to sleep now?"), [
      reply(L("おやすみなさい", "oyasuminasai", "good night"), () => { remember(game, "lodge", false); game.chime("bell"); tell(game, "タマ", L("おはようございます！ よく ねました。", "Ohayou gozaimasu! Yoku nemashita.", "Good morning! I slept well.")); }),
      reply(L("まだです", "mada desu", "not yet"), () => game.closeMenu()),
    ]);
  };
  const fireplace = () => make(62, 56, (_, r) => { box(r, 0, 8, 62, 48, STONE); for (let y = 12; y < 52; y += 9) for (let x = 3; x < 56; x += 14) box(r, x + (y % 2) * 3, y, 12, 8, "#A39699"); box(r, 14, 26, 34, 30, "#2A1C18"); r(20, 40, 8, 12, RED); r(27, 34, 9, 18, CORAL); r(36, 42, 7, 10, RED); r(29, 42, 5, 10, GOLD); box(r, 16, 50, 30, 6, DARK_WOOD); box(r, 0, 4, 62, 8, DARK_WOOD); });
  const bunk = () => make(48, 62, (_, r) => { box(r, 0, 0, 48, 62, DARK_WOOD); box(r, 4, 8, 40, 50, WHITE); box(r, 10, 11, 28, 12, CREAM); box(r, 4, 28, 40, 30, "#D9553A"); for (let y = 34; y < 54; y += 8) r(6, y, 36, 2, GOLD); });
  const rack = () => make(30, 46, (_, r) => { box(r, 13, 0, 4, 44, DARK_WOOD); box(r, 4, 6, 22, 3, DARK_WOOD); box(r, 2, 8, 11, 22, "#4F7BD9"); box(r, 18, 8, 10, 20, "#D63A4F"); box(r, 7, 42, 16, 4, DARK_WOOD); });
  const logWall = () => make(280, 56, (_, r) => { for (let y = 0; y < 56; y += 9) { box(r, 0, y, 280, 9, "#B8804E"); r(1, y + 2, 278, 1, "#D9A875"); } });
  const rug = () => make(80, 40, (g) => { oval(g, 40, 20, 40, 20, "#7657B8"); oval(g, 40, 20, 33, 15, CREAM); oval(g, 40, 20, 24, 10, "#D9553A"); });
  const room: Room = {
    ja: "ゆきみ ロッジ", name: "Snow view lodge", w: 280, h: 200, floor: ["#C99A6A", "#BF8F60"], wall: "#B8804E",
    people: [host],
    things: [
      flat(logWall(), 140, 56), flat(windowArt(30, 26), 40, 42), flat(clockArt(), 80, 26), flat(rug(), 142, 126), flat(label("ようこそ", 8), 214, 26),
      thing(fireplace(), 142, 80, [62, 22]), thing(counterArt(54, "#7A4B3A"), 66, 114, [54, 14]), thing(bunk(), 244, 118, [48, 50]),
      thing(rack(), 30, 170, [20, 8]), thing(benchArt(40, "#D63A4F"), 196, 146, [40, 8]), thing(tableArt(30, 14), 96, 156, [30, 10]), on(icon(8, 8, (_, b) => b(0, 1, 8, 7, "#D9553A")), 96, 148, 156),
    ],
    spots: [spot(66, 130, "Talk", "うけつけ", front), spot(142, 94, "Warm", "だんろ", fire), spot(244, 132, "Sleep", "ベッド", bed), spot(48, 178, "Use", "コートかけ", hang)],
  };
  return room;
};

/* ── The hot spring bath ── */
const yu: RoomMaker = (game) => {
  const keeper = person("#4B2A20", "#D8D4DC", 140, 82);
  const say = (l: Said) => tell(game, "ばんだいさん", l, keeper);
  lowMoney(game);
  let paid = false, clothes = false, washed = false;
  const desk = () => {
    if (paid) return say(L("ごゆっくり どうぞ。", "Goyukkuri douzo.", "Take your time."));
    buy(game, "ばんだいさん", keeper, 500, () => { paid = true; game.toast("ごゆっくり どうぞ。 (¥500. The lockers are on the left.)"); });
  };
  const locker = () => {
    if (!paid) return say(L("さきに おかいけいを おねがいします。", "Saki ni okaikei o onegai shimasu.", "Please pay first."));
    clothes = !clothes; game.chime("pickup");
    tell(game, "タマ", clothes ? L("ふくを ぬいで、ロッカーに いれました。", "Fuku o nuide, rokkaa ni iremashita.", "I put my clothes in the locker.") : L("ふくを きました。", "Fuku o kimashita.", "I got dressed."));
  };
  const wash = () => {
    if (!clothes) return say(L("ふくを ぬいで ください。", "Fuku o nuide kudasai.", "Please undress first."));
    washed = true; game.chime("pickup");
    tell(game, "タマ", L("おふろの まえに、からだを あらいます。", "Ofuro no mae ni, karada o araimasu.", "I wash myself before getting into the bath."));
  };
  const soak = () => {
    if (!clothes) return say(L("ふくを きた まま はいらないで ください。", "Fuku o kita mama hairanaide kudasai.", "Please don't get in with your clothes on."));
    if (!washed) return say(L("さきに からだを あらって ください。", "Saki ni karada o aratte kudasai.", "Please wash first."));
    game.chime("good");
    tell(game, "タマ", L("ああ、いい ゆです。ゆきを みながら はいります。", "Aa, ii yu desu. Yuki o minagara hairimasu.", "Ahh, lovely water. I soak while watching the snow."));
  };
  const milkWare = ware("コーヒーぎゅうにゅう", "koohii gyuunyuu", "coffee milk", 150, icon(10, 16, (r, b) => { b(2, 4, 6, 12, "#C08A5A"); b(3, 1, 4, 4, WHITE); r(3, 9, 4, 3, CREAM); }));
  const drink = () => buy(game, "ばんだいさん", keeper, 150, () => { give(game, milkWare); game.toast("おふろの あとの ぎゅうにゅうは おいしいです。 (Milk after a bath is good.)"); });
  const pool = () => make(112, 62, (g, r) => { box(r, 0, 0, 112, 62, STONE); box(r, 5, 5, 102, 52, "#9DD4F2"); for (let y = 12; y < 52; y += 9) for (let x = 12 + (y % 2) * 6; x < 98; x += 20) r(x, y, 9, 1, WHITE); for (const [x, y] of [[8, 8], [104, 10], [10, 52]]) { oval(g, x, y, 8, 6, INK); oval(g, x, y - 1, 7, 5, "#A39699"); oval(g, x, y - 4, 5, 2, SNOW); } });
  const showers = () => make(56, 30, (_, r) => { for (const x of [2, 30]) { r(x + 10, 0, 3, 14, STONE); box(r, x + 6, 0, 10, 5, STONE); box(r, x, 18, 24, 12, WOOD); box(r, x + 6, 12, 10, 8, "#E8B878"); r(x + 2, 22, 20, 1, DARK_WOOD); } });
  const lockers = () => make(58, 44, (_, r) => { box(r, 0, 0, 58, 44, DARK_WOOD); for (let y = 2; y < 40; y += 14) for (let x = 2; x < 54; x += 14) { box(r, x, y, 13, 13, WOOD); r(x + 9, y + 6, 2, 3, INK); } });
  const curtain = () => make(44, 30, (g, r) => { r(0, 0, 44, 3, DARK_WOOD); box(r, 2, 3, 20, 25, "#4F7BD9"); box(r, 22, 3, 20, 25, "#4F7BD9"); g.fillStyle = CREAM; g.font = "900 16px 'Zen Kaku Gothic New',sans-serif"; g.textAlign = "center"; g.fillText("ゆ", 22, 22); });
  const fridge = () => make(28, 40, (_, r) => { box(r, 0, 0, 28, 40, WHITE); box(r, 3, 3, 22, 30, LIGHT_BLUE); for (let y = 6; y < 30; y += 10) for (let x = 6; x < 22; x += 6) box(r, x, y, 4, 8, y > 10 && y < 20 ? "#C08A5A" : WHITE); });
  const room: Room = {
    ja: "ゆきの ゆ", name: "Snow hot spring", w: 300, h: 210, floor: ["#D9D0E8", "#CFC4E2"], wall: "#A9774E",
    people: [keeper],
    things: [
      flat(curtain(), 140, 40), flat(windowArt(56, 34), 242, 46), flat(label("おとな ¥500", 8), 60, 24),
      thing(counterArt(56, "#4B2A20"), 140, 104, [56, 14]), thing(lockers(), 40, 116, [58, 30]),
      thing(pool(), 238, 124, [112, 56]), thing(showers(), 250, 176, [56, 12]),
      thing(fridge(), 28, 186, [28, 12]), thing(benchArt(40, "#9DB9F2"), 78, 158, [40, 8]),
    ],
    spots: [spot(140, 120, "Pay", "ばんだい", desk), spot(44, 132, "Use", "ロッカー", locker), spot(250, 192, "Wash", "あらいば", wash), spot(194, 138, "Bathe", "おんせん", soak), spot(46, 194, "Buy", "ぎゅうにゅう", drink)],
    leave() {
      if (clothes) { say(L("おきゃくさま、ふくを きて ください！", "Okyakusama, fuku o kite kudasai!", "Please get dressed before you go!")); return false; }
      return true;
    },
  };
  return room;
};

export const rooms: Record<string, RoomMaker> = { "snow2-rental": rental, "snow2-lift": lift, "snow2-ride": ride, "snow2-slope": slope, "snow2-ramen": ramen, "snow2-lodge": lodge, "snow2-yu": yu };
