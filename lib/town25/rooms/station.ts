/**
 * The stations of the line. Each has a ticket hall with fare map, ticket machines, a kiosk, a staffed window and ticket
 * gates; beyond the gates are the platforms (station-line.ts), and the train.
 */
import { actor, COCOA, CORAL, CREAM, DARK_CORAL, DARK_WISTERIA, DARK_WOOD, GOLD, INK, LILAC, make, PINK, STONE, STOPS, WHITE, WISTERIA, WOOD,
  type Game, type Room, type RoomMaker, type Row, type Spot, type Thing } from "./api";
import { bentoIcon, bound, fare, goodIcon, held, icIcon, LED, LED_ON, LINE, platformNo, register, sharp, ticketIcon, timers, waysFrom, wayTo, word } from "./station-core";
import { lineRooms, platform } from "./station-line";
import { withHints } from "./places-kit";

const W = 320, H = 220, GATE = 134;

/* ── Ticket machine ── */
const MONEY = [{ yen: 10, ja: "10えん だま" }, { yen: 50, ja: "50えん だま" }, { yen: 100, ja: "100えん だま" }, { yen: 500, ja: "500えん だま" }, { yen: 1000, ja: "1000えん さつ" }];
const coin = (yen: number) => make(16, 16, (_, r) => {
  if (yen === 1000) { r(0, 4, 16, 9, INK); r(1, 5, 14, 7, LILAC); r(6, 6, 4, 5, DARK_WISTERIA); return; }
  const face = yen === 10 ? "#C97F1E" : yen === 500 ? GOLD : STONE;
  r(5, 1, 6, 14, INK); r(1, 5, 14, 6, INK); r(3, 3, 10, 10, INK); r(5, 2, 6, 12, face); r(2, 5, 12, 6, face); r(3, 4, 10, 8, face); r(5, 4, 3, 1, WHITE);
  if (yen === 50) r(7, 7, 2, 2, INK);
});

/** Put money in until there is enough, then give the change. Nothing is taken until then. */
function payIn(game: Game, title: string, price: number, done: (change: number) => void) {
  let put = 0;
  const show = () => game.menu(title, [
    ...MONEY.map((m): Row => ({
      label: m.ja, sub: `${m.yen} en ${m.yen === 1000 ? "note" : "coin"}`, icon: coin(m.yen), disabled: game.save.yen - put < m.yen,
      pick: () => {
        put += m.yen;
        game.chime("coin");
        if (put < price) return show();
        game.pay(price);
        game.closeMenu();
        done(put - price);
      },
    })),
    { label: "とりけし", sub: "torikeshi, cancel and take the money back", pick: () => { put = 0; game.closeMenu(); game.toast("おかねが もどりました (your money is back)"); } },
  ], `Price ¥${price}. Put in ¥${put}. ¥${Math.max(0, price - put)} to go.${game.save.yen < price ? "\nNot enough money. The station worker has a little job." : ""}`);
  show();
}
const changeLine = (n: number) => (n ? `おつりは ${n}えん です。` : "ありがとうございました。");
const changeRomaji = (n: number) => (n ? `Otsuri wa ${n}-en desu.` : "Arigatou gozaimashita.");
const changeEn = (n: number) => (n ? `Here is ¥${n} change.` : "Thank you.");

function ticketMachine(game: Game, here: number) {
  const ic = held.ic(game);
  game.menu("きっぷうりば (ticket machine)", [
    { label: "きっぷを かう", sub: "kippu o kau, buy a ticket", icon: ticketIcon, pick: () => tickets(game, here) },
    ic === undefined
      ? { label: "ICカードを かう", sub: "buy a train card (¥500 deposit + ¥1,500 on it)", end: "¥2,000", icon: icIcon, pick: () => payIn(game, "ICカードを かう", 2000, (change) => {
        held.setIc(game, 1500);
        game.chime("good");
        game.say("Ticket machine", "ICカードを おとりください。", "Ai shii kaado o otori kudasai.", `Please take your card. It has ¥1,500 on it.${change ? ` ¥${change} change.` : ""}`);
      }) }
      : { label: "チャージする", sub: "chaaji suru, put money on the card", end: `¥${ic}`, icon: icIcon, pick: () => charge(game, ticketMachine.bind(null, game, here)) },
  ], ic === undefined ? "Buy one ticket each ride, or buy a card and just touch the gates." : `Your card has ¥${ic}.`);
}
function charge(game: Game, back: () => void) {
  game.menu("チャージ (add money)", [
    ...[500, 1000, 2000].map((n): Row => ({ label: `${n}えん`, end: `¥${n}`, icon: icIcon, pick: () => payIn(game, "チャージ", n, () => {
      held.setIc(game, (held.ic(game) ?? 0) + n);
      game.chime("good");
      game.toast(`チャージしました。のこり ¥${held.ic(game)}`);
    }) })),
    { label: "もどる", sub: "modoru, go back", pick: back },
  ], `Your card has ¥${held.ic(game) ?? 0}.`);
}
function tickets(game: Game, here: number) {
  if (held.ticket(game)) {
    return game.say("Ticket machine", "もう きっぷを おもちです。", "Mou kippu o omochi desu.", "You already have a ticket. The station worker can give your money back.");
  }
  game.menu("いくらの きっぷ？ (which fare?)", [150, 180, 210, 240].map((n): Row => ({
    label: `${n}えん`, icon: ticketIcon, end: `¥${n}`,
    pick: () => payIn(game, `きっぷ ${n}えん`, n, (change) => {
      held.setTicket(game, { from: here, fare: n });
      game.chime("good");
      game.say("Ticket machine", `きっぷを おとりください。${changeLine(change)}`, `Kippu o otori kudasai. ${changeRomaji(change)}`, `Please take your ticket. ${changeEn(change)}`);
    }),
  })), "Find your station on the fare map, then press that price.");
}

function fareMap(game: Game, here: number) {
  game.menu("うんちんひょう (fare map)", STOPS.map((s, i): Row => ({
    label: `T${i + 1}  ${s.ja}`, sub: `${s.romaji}, ${s.name}`, end: i === here ? "ここ" : game.closed(s.id) ? "shut" : `¥${fare(here, i)}`,
    pick: () => (i === here
      ? game.say("Fare map", "ここです。", "Koko desu.", "You are here.")
      : game.say("Fare map", `${s.ja}まで ${fare(here, i)}えん です。`, `${s.romaji} made ${fare(here, i)}-en desu.`, `It is ¥${fare(here, i)} to ${s.name}, from platform ${platformNo(wayTo(here, i))}.`)),
  })), `You are at ${STOPS[here].name}. うんちん (unchin) means fare.`, "tickets");
}

/* ── Kiosk ── */
function kiosk(game: Game) {
  const goods = [
    { id: "station_bento", ja: "えきべん", romaji: "ekiben", en: "station lunch box", yen: 800, icon: bentoIcon },
    { id: "onigiri", ja: "おにぎり", romaji: "onigiri", en: "rice ball", yen: 130, icon: goodIcon("onigiri") },
    { id: "tea", ja: "おちゃ", romaji: "ocha", en: "tea", yen: 110, icon: goodIcon("tea") },
    { id: "sandwich", ja: "サンドイッチ", romaji: "sandoicchi", en: "sandwich", yen: 350, icon: goodIcon("sandwich") },
  ];
  game.menu("ばいてん (station kiosk)", goods.map((good): Row => ({
    label: good.ja, sub: `${good.romaji}, ${good.en}`, end: `¥${good.yen}`, icon: good.icon, disabled: game.save.yen < good.yen,
    pick: () => {
      if (!game.pay(good.yen)) return;
      game.give(good.id);
      game.chime("coin");
      game.closeMenu();
      game.say("Kiosk clerk", `${good.ja}ですね。${good.yen}えんに なります。ありがとうございました。`, `${good.romaji} desu ne. ${good.yen}-en ni narimasu. Arigatou gozaimashita.`, `The ${good.en}. That is ¥${good.yen}. Thank you very much.`);
    },
  })), "いらっしゃいませ (irasshaimase, welcome)");
}

/* ── The station worker ── */
/** A little work, so that nobody is ever without the fare. */
function job(game: Game) {
  const lost = [["かさ", "kasa", "umbrella"], ["かばん", "kaban", "bag"], ["ぼうし", "boushi", "hat"], ["ほん", "hon", "book"], ["かぎ", "kagi", "key"], ["とけい", "tokei", "watch"]];
  const k = Math.floor(Math.random() * lost.length);
  const choices = [lost[k], lost[(k + 1) % 6], lost[(k + 3) % 6]].sort(() => Math.random() - 0.5);
  game.menu("わすれもの (lost things)", choices.map((c): Row => ({
    label: c[0], sub: c[1],
    pick: () => {
      game.closeMenu();
      if (c !== lost[k]) { game.chime("bad"); return game.say("Station worker", "いえ、それじゃ ないですね。", "Ie, sore ja nai desu ne.", "No, that's not it. Ask me to try again."); }
      game.earn(200);
      game.chime("good");
      game.say("Station worker", "あ、それです！ ありがとうございます。200えん どうぞ。", "A, sore desu! Arigatou gozaimasu. Nihyaku-en douzo.", "That's it! Thank you. Here is ¥200.");
    },
  })), `Someone lost their ${lost[k][2]}. Which is it?`);
}

function worker(game: Game, here: number, reopen: () => void) {
  const inside = held.inside(game), ticket = held.ticket(game);
  const tell = (ja: string, romaji: string, en: string) => { game.closeMenu(); game.say("Station worker", ja, romaji, en); };
  const rows: Row[] = [
    { label: "ホームは どこですか。", sub: "Where is the platform?", pick: () => {
      const ways = waysFrom(here);
      tell(ways.map((w) => `${bound(w).ja} ほうめんは ${platformNo(w)}ばんせん`).join("、") + "です。", ways.map((w) => `${bound(w).romaji} houmen wa ${platformNo(w)}-bansen`).join(", ") + " desu.",
        `${ways.map((w) => `Toward ${bound(w).name}: platform ${platformNo(w)}`).join(". ")}. Go through the gate first.`);
    } },
    { label: "いくら ですか。", sub: "How much is it?", pick: () => fareMap(game, here) },
    { label: "きっぷは どうやって かいますか。", sub: "How do I buy a ticket?", pick: () => tell("あちらの けんばいきで かえますよ。", "Achira no kenbaiki de kaemasu yo.", "You can buy it at the ticket machine over there: check the fare map, pick the price, then put your money in. Then go through the gate.") },
  ];
  if (ticket && !inside) rows.push({ label: "はらいもどし", sub: "haraimodoshi, give the ticket back", end: `¥${ticket.fare}`, icon: ticketIcon, pick: () => {
    held.setTicket(game); game.earn(ticket.fare); game.chime("coin");
    tell(`はい、${ticket.fare}えんの おかえしです。`, `Hai, ${ticket.fare}-en no okaeshi desu.`, `Here is your ¥${ticket.fare} back.`);
  } });
  if (inside && inside.from === here) rows.push({ label: "やっぱり のらないので、でたいです。", sub: "Yappari noranai node, detai desu. I won't ride after all, so I'd like to get out.", pick: () => {
    if (inside.by === "ticket") game.earn(inside.fare);
    held.setInside(game); game.closeMenu(); reopen();
    game.say("Station worker", "かしこまりました。こちらへ どうぞ。", "Kashikomarimashita. Kochira e douzo.", inside.by === "ticket" ? "I understand. This way, please. Here is your money back." : "I understand. This way, please.");
  } });
  if (game.save.yen < 500) rows.push({ label: "おてつだいしましょうか。", sub: "Otetsudai shimashou ka. Can I help? (earn ¥200)", pick: () => job(game) });
  game.menu("えきいんさん (station worker)", rows, "はい、どうされましたか。(how can I help?)");
}

/* ── Ticket hall ── */
function fareBoard(here: number) {
  return sharp(100, 58, (g, r) => {
    r(0, 0, 100, 58, INK); r(1.5, 1.5, 97, 55, CREAM);
    word(g, "うんちんひょう", 50, 7, 5.5);
    r(10, 23, 80, 3, LINE);
    STOPS.forEach((s, i) => {
      const x = 10 + i * 20;
      r(x - 4, 20.5, 8, 8, INK); r(x - 3, 21.5, 6, 6, i === here ? GOLD : WHITE);
      word(g, i === here ? "ここ" : `${fare(here, i)}`, x, 15.5, i === here ? 5 : 6, i === here ? DARK_CORAL : INK);
      // Names run downward, as on a real fare map.
      [...s.ja].forEach((c, n) => word(g, c, x, 33 + n * 3.6, 3.8));
    });
  });
}
const vendor = sharp(100, 30, (g, r) => {
  r(0, 0, 100, 30, INK); r(1, 1, 98, 28, STONE); r(1, 1, 98, 6, DARK_WISTERIA);
  word(g, "きっぷうりば", 50, 4.2, 4.6, WHITE);
  for (const x of [6, 54]) {
    r(x, 9, 40, 19, INK); r(x + 1, 10, 38, 17, "#E9DFE1"); r(x + 3, 11, 22, 11, "#4F7BD9");
    for (let k = 0; k < 4; k++) r(x + 5 + (k % 2) * 10, 13 + Math.floor(k / 2) * 4, 8, 3, WHITE);
    r(x + 28, 12, 8, 2, INK); r(x + 28, 17, 8, 5, GOLD); r(x + 8, 24, 14, 2, INK);
  }
});
const shop = sharp(72, 54, (g, r) => {
  r(2, 0, 68, 54, INK); r(3, 1, 66, 9, DARK_CORAL); word(g, "ばいてん", 36, 5.8, 6, WHITE);
  for (let k = 0; k < 11; k++) r(3 + k * 6, 10, 6, 6, k % 2 ? WHITE : CORAL);
  r(3, 16, 66, 20, COCOA);
  for (let k = 0; k < 8; k++) { r(6 + k * 8, 20, 6, 5, [WHITE, PINK, GOLD, LILAC][k % 4]); r(6 + k * 8, 28, 6, 6, ["#D63A4F", WOOD, WHITE][k % 3]); }
  r(3, 26, 66, 1, WOOD); r(0, 36, 72, 18, INK); r(1, 37, 70, 16, WOOD); r(1, 37, 70, 3, "#D9A875");
  for (let k = 0; k < 4; k++) { r(6 + k * 16, 42, 13, 8, CREAM); r(8 + k * 16, 44, 9, 4, [DARK_CORAL, GOLD, DARK_WISTERIA, CORAL][k]); }
});
const post = make(14, 30, (_, r) => { r(0, 4, 14, 26, INK); r(1, 5, 12, 24, STONE); r(1, 5, 12, 3, WHITE); r(3, 10, 8, 6, "#4F7BD9"); r(5, 12, 4, 2, WHITE); r(3, 19, 8, 2, INK); r(1, 25, 12, 4, DARK_WISTERIA); });
const flaps = (shut: boolean) => make(32, 16, (_, r) => {
  const w = shut ? 15 : 3;
  r(0, 4, w, 7, INK); r(0, 5, w - 1, 5, DARK_CORAL); r(32 - w, 4, w, 7, INK); r(33 - w, 5, w - 1, 5, DARK_CORAL);
});
const rail = (w: number) => make(w, 14, (_, r) => { r(0, 2, w, 3, INK); r(0, 3, w, 1, STONE); for (let x = 1; x < w - 2; x += 9) { r(x, 4, 3, 10, INK); r(x + 1, 4, 1, 9, STONE); } });
const windowDesk = sharp(64, 46, (g, r) => {
  r(0, 0, 64, 9, INK); r(1, 1, 62, 7, DARK_WISTERIA); word(g, "まどぐち", 32, 4.7, 5, WHITE);
  r(1, 9, 3, 24, INK); r(60, 9, 3, 24, INK);
  r(0, 28, 64, 18, INK); r(1, 29, 62, 16, LILAC); r(1, 29, 62, 3, WHITE); r(8, 36, 48, 7, WISTERIA);
});
const adjuster = sharp(30, 34, (g, r) => {
  r(0, 0, 30, 34, INK); r(1, 1, 28, 32, GOLD); r(1, 1, 28, 9, CREAM); word(g, "せいさん", 15, 5.8, 5.4);
  r(4, 12, 22, 11, INK); r(5, 13, 20, 9, "#4F7BD9"); r(7, 15, 12, 2, WHITE); r(7, 19, 8, 1, WHITE); r(6, 26, 10, 2, INK); r(20, 25, 5, 5, DARK_WOOD);
});
const stairsUp = (n: number, to: string) => sharp(52, 52, (g, r) => {
  r(0, 0, 52, 52, INK); r(2, 2, 48, 48, COCOA);
  for (let k = 0; k < 6; k++) { const y = 46 - k * 5; r(4 + k, y, 44 - k * 2, 5, k % 2 ? STONE : "#D5CACC"); r(4 + k, y, 44 - k * 2, 1, WHITE); }
  r(2, 2, 48, 14, INK); r(3, 3, 46, 12, WHITE); r(3, 3, 12, 12, LINE); word(g, `${n}`, 9, 9.6, 9);
  word(g, `${to} ほうめん`, 32, 9.3, to.length > 4 ? 3.9 : 4.4);
});

function hall(here: number): RoomMaker {
  return (game) => {
    register(game);
    const stop = STOPS[here], id = `station-${stop.id}`, later = timers();
    // A reload on the way puts Tama back in the street, with the journey half done. It is undone here, free.
    const last = held.inside(game);
    if (last && (last.at ?? last.from) !== here) {
      if (last.by === "ticket") held.setTicket(game, { from: last.from, fare: last.fare });
      held.setInside(game);
      later.after(0.3, () => game.toast("まえの のりものは とりけしです (your last ride was cancelled; nothing was taken)"));
    }
    const inside = held.inside(game), ways = waysFrom(here);
    if (inside) game.toast(inside.from === here ? "かいだんで ホームへ (up the stairs to your platform)" : "かいさつから でましょう (go out through the gate)");
    const reopen = () => game.enter(id);
    const gates: Thing[] = [{ img: flaps(true), x: 161, base: GATE, block: [32, 12] }, { img: flaps(true), x: 204, base: GATE, block: [32, 12] }];
    let passing = false;
    /** The flaps open, and she is through. */
    const open = (after: () => void) => {
      passing = true;
      for (const g of gates) g.img = flaps(false);
      later.after(0.7, after);
    };
    const refuse = (ja: string, romaji: string, en: string) => { game.chime("bad"); game.say("Ticket gate", ja, romaji, en); };

    const goIn = () => {
      if (passing) return;
      const ticket = held.ticket(game), ic = held.ic(game);
      const enterWith = (by: "ticket" | "ic", paid: number, ja: string, romaji: string, en: string) => {
        game.closeMenu();
        game.chime("good");
        game.say("Ticket gate", ja, romaji, en);
        // Kept at once, so that a reload while the flaps open loses nothing.
        if (by === "ticket") held.setTicket(game);
        held.setInside(game, { from: here, by, fare: paid, at: here });
        open(reopen);
      };
      const paper = ticket && ticket.from === here
        ? () => enterWith("ticket", ticket.fare, "きっぷを おとり ください。", "Kippu o otori kudasai.", "Please take your ticket. Keep it until you get off.")
        : null;
      const card = ic !== undefined && ic >= 150
        ? () => enterWith("ic", 0, `ピッ。のこりは ${ic}えん です。`, `Pi! Nokori wa ${ic}-en desu.`, `Beep. ¥${ic} left on your card. The fare is taken when you get off.`)
        : null;
      if (paper && card) return game.menu("かいさつ (ticket gate)", [
        { label: "きっぷを いれる", sub: "put the ticket in", icon: ticketIcon, pick: paper },
        { label: "カードを タッチする", sub: "touch the card", icon: icIcon, end: `¥${ic}`, pick: card },
      ]);
      if (paper) return paper();
      if (card) return card();
      if (ticket) return refuse("この きっぷは つかえません。", "Kono kippu wa tsukaemasen.", `This ticket was bought at ${STOPS[ticket.from].name}. The station worker can give your money back.`);
      if (ic !== undefined) return refuse("ざんがくが たりません。チャージして ください。", "Zangaku ga tarimasen. Chaaji shite kudasai.", `Only ¥${ic} on your card. Please add money at the ticket machine.`);
      refuse("きっぷを おかいもとめ ください。", "Kippu o okaimotome kudasai.", "Please buy a ticket, at the machine on the left.");
    };

    const out = () => {
      game.chime("good");
      game.alight(stop.id);
    };
    const goOut = () => {
      if (passing || !inside) return;
      const why = game.closed(stop.id);
      if (why) return refuse("この まちでは まだ でられません。", "Kono machi de wa mada deraremasen.", `This town is not open yet. Take the train back. Nothing has been taken. ${why}`);
      const need = fare(inside.from, here);
      if (!need) return refuse("かかりいんに おしらせ ください。", "Kakariin ni oshirase kudasai.", "You got in at this station. Please tell the station worker at the window.");
      if (inside.by === "ticket") {
        if (inside.fare < need) return refuse("りょうきんが たりません。せいさんして ください。", "Ryoukin ga tarimasen. Seisan shite kudasai.", `Your ticket is ¥${inside.fare}, but the ride is ¥${need}. Use the fare adjustment machine (せいさん).`);
        held.setInside(game);
        game.say("Ticket gate", "ありがとうございました。", "Arigatou gozaimashita.", "Thank you. The gate keeps your ticket.");
        return open(out);
      }
      const left = (held.ic(game) ?? 0) - need;
      if (left < 0) return refuse("ざんがくが たりません。", "Zangaku ga tarimasen.", `The ride is ¥${need}, and your card has ¥${held.ic(game)}. Add money at the adjustment machine (せいさん).`);
      held.setIc(game, left);
      held.setInside(game);
      game.say("Ticket gate", `ピッ。のこりは ${left}えん です。`, `Pi! Nokori wa ${left}-en desu.`, `Beep. The fare was ¥${need}. ¥${left} left.`);
      open(out);
    };

    /** のりこし: pay what is missing before going out. */
    const adjust = () => {
      if (!inside) return;
      const need = fare(inside.from, here), ic = held.ic(game) ?? 0;
      if (inside.by === "ic") {
        if (ic >= need) return game.say("Adjustment machine", "せいさんは いりません。", "Seisan wa irimasen.", "Nothing to pay. Just touch your card at the gate.");
        return charge(game, () => game.closeMenu());
      }
      const short = need - inside.fare;
      if (short <= 0) return game.say("Adjustment machine", "せいさんは いりません。", "Seisan wa irimasen.", "Your ticket is enough. Go to the gate.");
      game.menu("のりこし せいさん (fare adjustment)", [
        { label: "はらう", sub: "harau, pay the difference", end: `¥${short}`, icon: ticketIcon, pick: () => payIn(game, "せいさん", short, (change) => {
          held.setInside(game, { ...inside, fare: need });
          reopen();
          game.chime("good");
          game.say("Adjustment machine", `せいさんけんを おとりください。${changeLine(change)}`, `Seisanken o otori kudasai. ${changeRomaji(change)}`, `Please take your adjusted ticket. ${changeEn(change)}`);
        }) },
      ], `You came from ${STOPS[inside.from].name}. The fare is ¥${need} and you paid ¥${inside.fare}.`);
    };

    const departures = sharp(92, 30, (g, r) => {
      r(0, 0, 92, 30, INK); r(2, 2, 88, 26, LED);
      word(g, "はっしゃ あんない", 46, 6.5, 4.8, WHITE);
      ways.forEach((w, k) => {
        word(g, "ふつう", 5, 15 + k * 8, 5, LINE, "left");
        word(g, bound(w).ja, 27, 15 + k * 8, 5.5, LED_ON, "left");
        word(g, `${platformNo(w)}ばん`, 87, 15 + k * 8, 5.5, WHITE, "right");
      });
    });

    const things: Thing[] = [
      { img: departures, x: 160, base: 40, flat: true },
      // Stairs to each platform, against the back wall.
      ...ways.map((w): Thing => ({ img: stairsUp(platformNo(w), bound(w).ja), x: w === 1 ? 252 : 68, base: 62, flat: true })),
      { img: fareBoard(here), x: 56, base: GATE - 26, block: [100, 4] },
      { img: vendor, x: 56, base: GATE + 4, block: [100, 24] },
      { img: rail(20), x: 116, base: GATE, block: [20, 10] },
      { img: post, x: 138, base: GATE + 2, block: [22, 14] }, { img: post, x: 184, base: GATE + 2, block: [14, 14] }, { img: post, x: 224, base: GATE + 2, block: [14, 14] },
      ...gates,
      { img: windowDesk, x: 278, base: GATE + 8, block: [68, 16] },
      { img: rail(16), x: 238, base: GATE, block: [20, 10] },
      { img: adjuster, x: 126, base: 78, block: [30, 14] },
      { img: shop, x: 270, base: 206, block: [72, 34] },
    ];

    const spots: Spot[] = inside ? [
      { x: 164, y: 112, label: "Exit", name: "かいさつ", mark: 100, act: goOut },
      { x: 126, y: 88, label: "Use", name: "せいさんき", act: adjust },
      { x: 262, y: 112, reach: 16, label: "Talk", name: "えきいん", mark: 86, act: () => worker(game, here, reopen) },
      ...ways.map((w): Spot => ({ x: w === 1 ? 252 : 68, y: 70, reach: 18, label: "Go up", name: `${platformNo(w)}ばんせん`, mark: 34, act: () => { platform.way = w; platform.open = false; game.enter(`platform-${stop.id}`); } })),
    ] : [
      { x: 34, y: 150, reach: 16, label: "Read", name: "うんちんひょう", mark: 78, act: () => fareMap(game, here) },
      { x: 80, y: 150, reach: 16, label: "Buy", name: "きっぷ", act: () => ticketMachine(game, here) },
      { x: 164, y: 148, label: "Enter", name: "かいさつ", mark: 110, act: goIn },
      { x: 262, y: 154, reach: 16, label: "Talk", name: "えきいん", mark: 92, act: () => worker(game, here, reopen) },
      { x: 222, y: 200, reach: 18, label: "Buy", name: "ばいてん", mark: 152, act: () => kiosk(game) },
      { x: 62, y: 194, label: "Read", name: "えきめい", act: () => game.say("Station sign", `${stop.ja}えき です。`, `${stop.romaji} eki desu.`, `This is ${stop.name} station. えき means station.`) },
    ];
    // The station's name on a standing sign by the door.
    things.push({ img: sharp(56, 30, (g, r) => {
      r(8, 20, 3, 10, INK); r(45, 20, 3, 10, INK); r(0, 0, 56, 22, INK); r(1, 1, 54, 20, WHITE); r(1, 16, 54, 5, LINE);
      word(g, stop.ja, 28, 7, stop.ja.length > 5 ? 6.2 : 8); word(g, `T${here + 1}  ${stop.romaji}`, 28, 13, 4);
    }), x: 62, base: 186, block: [44, 6] });

    const room: Room = {
      ja: `${stop.ja} えき`, name: `${stop.name} station`,
      w: W, h: H, floor: ["#F3E3C3", "#EAD3AC"], wall: "#FFF0D6",
      start: inside ? { x: 164, y: 104 } : undefined,
      things,
      people: [actor("stationWorker", 278, GATE - 2), ...(here % 2 ? [actor("tanaka", 120, 184)] : [actor("tourist", 204, 176)])],
      spots,
      update: (dt) => later.run(dt),
    };
    return room;
  };
}

export const rooms = withHints({
  ...Object.fromEntries(STOPS.map((s, i) => [`station-${s.id}`, hall(i)])),
  ...lineRooms,
}, {
  ...Object.fromEntries(STOPS.map((s) => [`station-${s.id}`, "きっぷを かって、かいさつへ (buy a ticket, then the gate)"])),
  ...Object.fromEntries(STOPS.map((s) => [`platform-${s.id}`, "でんしゃを まちましょう。きたら「のる」(wait, then board)"])),
});
