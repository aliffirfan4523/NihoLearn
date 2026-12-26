/** The platforms and the inside of the train. */
import { actor, art, COCOA, CORAL, CREAM, DARK_CORAL, DARK_WISTERIA, DARK_WOOD, GOLD, INK, LIGHT_BLUE, LILAC, make, PINK, STONE, STOPS, WALL, WHITE, WISTERIA, WOOD,
  type Draw, type Game, type Room, type RoomMaker, type Spot, type Thing } from "./api";
import { personArt, type LookId } from "@/lib/street/people-art";
import { bound, goodIcon, held, LED, LED_ON, LINE, melody, nameboard, platformNo, redraw, register, sharp, stopAt, timers, waysFrom, word, type Way } from "./station-core";

/* ── Where the train and Tama are ── */
/** The platform Tama is on, or last climbed to. `open` means a train is already standing there. */
export const platform = { way: 1 as Way, open: false };
type Phase = "stop" | "closing" | "run";
const ride = { at: 1, way: 1 as Way, phase: "stop" as Phase, t: 0, far: 0, said: false, seat: null as number | null, granny: null as number | null, asked: false, fast: false };
function board(at: number, way: Way) {
  Object.assign(ride, { at, way, phase: "stop", t: 2, said: false, seat: null, granny: null, asked: false, fast: false });
}

/* ── Platform ── */
function trainSide(open: number, c: HTMLCanvasElement) {
  redraw(c, (g, r) => {
    g.clearRect(0, 0, 300, 46);
    r(0, 3, 300, 39, INK); r(2, 5, 296, 35, CREAM); r(2, 5, 296, 3, STONE); r(2, 30, 296, 5, LINE); r(2, 35, 296, 1, DARK_CORAL);
    for (const x of [8, 70, 100, 190, 220, 270]) { r(x, 11, 24, 16, INK); r(x + 1, 12, 22, 14, DARK_WISTERIA); r(x + 3, 13, 4, 5, LILAC); r(x + 11, 12, 1, 14, INK); }
    for (const x of [38, 138, 238]) {
      r(x - 1, 9, 30, 32, INK); r(x, 10, 28, 30, "#4B2A20");
      const slide = Math.round(open * 12);
      for (const [px, w] of [[x, 14 - slide], [x + 14 + slide, 14 - slide]]) {
        if (w <= 0) continue;
        r(px, 10, w, 30, STONE); if (w > 6) { r(px + 2, 13, w - 4, 13, DARK_WISTERIA); r(px + 2, 13, 2, 4, LILAC); }
      }
    }
    for (let x = 14; x < 290; x += 38) r(x, 42, 18, 4, "#4B2A20");
    r(116, 0, 68, 9, INK); r(117, 1, 66, 7, LED); word(g, `ふつう ${bound(platform.way).ja}`, 150, 4.8, 5.5, LED_ON);
  });
}

function platformRoom(i: number): RoomMaker {
  return (game) => {
    register(game);
    const stop = STOPS[i], ways = waysFrom(i);
    if (!ways.includes(platform.way)) platform.way = ways[0];
    const way = platform.way, next = STOPS[i + way];
    const later = timers();
    const PERIOD = 17, IN = 3.5, DOORS = 5.2, SHUT = 13, GO = 14;
    let t = platform.open ? 6 : 0.5, door = -1, heard = false;
    // Getting off here is what brings her to this station.
    const inside = held.inside(game);
    if (inside) held.setInside(game, { ...inside, at: i });
    platform.open = false;

    const train = sharp(300, 46, () => {});
    const car: Thing = { img: train, x: 1000, base: 55, flat: true };
    const track = make(320, 26, (_, r) => {
      r(0, 0, 320, 26, "#857A80");
      for (let x = 4; x < 320; x += 12) r(x, 8, 5, 18, DARK_WOOD);
      r(0, 12, 320, 2, INK); r(0, 21, 320, 2, INK);
    });
    // The far side: roofs, or the sea at Seaside.
    const beyond = make(320, 30, (_, r) => {
      if (stop.id === "sea") { r(0, 16, 320, 14, "#4F7BD9"); for (let x = 6; x < 320; x += 23) r(x, 19 + (x % 3) * 3, 9, 1, WHITE); return; }
      for (let x = 0, k = i; x < 320; x += 26, k++) {
        const h = stop.id === "city" ? 16 + ((k * 7) % 14) : 10 + ((k * 5) % 9);
        r(x, 30 - h, 24, h, [LILAC, PINK, CREAM][k % 3]); r(x - 1, 30 - h - 3, 26, 3, stop.id === "old" ? COCOA : [DARK_WISTERIA, CORAL, WOOD][k % 3]);
        for (let y = 30 - h + 3; y < 26; y += 6) for (let wx = x + 4; wx < x + 20; wx += 7) r(wx, y, 3, 3, DARK_WISTERIA);
      }
    });
    const edge = make(312, 18, (_, r) => {
      r(0, 0, 312, 4, WHITE); r(0, 4, 312, 1, INK);
      r(0, 9, 312, 7, GOLD); r(0, 9, 312, 1, INK); r(0, 15, 312, 1, "#C97F1E");
      for (let x = 2; x < 312; x += 5) r(x, 11, 2, 3, "#C97F1E");
    });
    const stairs = make(48, 20, (_, r) => {
      r(0, 0, 48, 20, INK); r(2, 2, 44, 18, COCOA);
      for (let k = 0; k < 5; k++) { r(5 + k, 3 + k * 3, 38 - k * 2, 3, STONE); r(5 + k, 3 + k * 3, 38 - k * 2, 1, WHITE); }
      r(0, 0, 3, 20, CORAL); r(45, 0, 3, 20, CORAL);
    });
    const bench = make(46, 18, (_, r) => {
      for (let k = 0; k < 3; k++) { r(1 + k * 15, 0, 14, 9, INK); r(2 + k * 15, 1, 12, 7, WISTERIA); r(1 + k * 15, 9, 14, 5, INK); r(2 + k * 15, 10, 12, 3, LILAC); r(7 + k * 15, 14, 2, 4, INK); }
    });
    const machine = sharp(24, 36, (g, r) => {
      r(0, 0, 24, 36, INK); r(1, 1, 22, 34, "#D63A4F"); r(3, 3, 18, 15, WHITE);
      for (let k = 0; k < 4; k++) for (let j = 0; j < 2; j++) { r(4.5 + k * 4, 5 + j * 7, 3, 5, [CORAL, "#4F7BD9", GOLD, DARK_WISTERIA][(k + j) % 4]); }
      word(g, "のみもの", 12, 22.5, 4.4, WHITE); r(5, 27, 14, 5, INK);
    });
    const times = sharp(70, 40, () => {});
    const showTimes = (status: string) => redraw(times, (g, r) => {
      g.clearRect(0, 0, 70, 40);
      r(10, 26, 3, 14, INK); r(57, 26, 3, 14, INK); r(0, 0, 70, 28, INK); r(2, 2, 66, 24, LED);
      word(g, `${platformNo(way)}ばんせん`, 35, 7, 5.5, WHITE);
      word(g, `ふつう  ${bound(way).ja}`, 35, 14.5, 5.5, LED_ON);
      word(g, status, 35, 21.5, 5, LINE);
    });
    showTimes("まもなく");

    const spots: Spot[] = [
      { x: 160, y: 154, reach: 18, label: "Go", name: "かいだん", act: () => game.enter(`station-${stop.id}`) },
      { x: 88, y: 148, label: "Read", name: "えきめい", act: () => game.say("Station sign", `ここは ${stop.ja} です。`, `Koko wa ${stop.romaji} desu.`, `This is ${stop.name}. The next stop on this side is ${next.name} (${next.ja}).`) },
      { x: 236, y: 148, label: "Read", name: "じこくひょう", act: () => timetable(game, way) },
      { x: 250, y: 76, label: "Read", name: "きいろい せん", act: () => game.say("Painted line", "きいろい せんの うちがわで おまちください。", "Kiiroi sen no uchigawa de omachi kudasai.", "Please wait behind the yellow line.") },
      { x: 296, y: 110, label: "Buy", name: "じはんき", act: () => vending(game) },
    ];
    const boardSpot: Spot = { x: 160, y: 76, reach: 20, label: "Board", name: "のる", act: () => { board(i, way); game.enter("train"); } };

    const room: Room = {
      ja: `${platformNo(way)}ばんせん`, name: `Platform ${platformNo(way)}, for ${bound(way).name}`,
      w: 320, h: 180, floor: ["#E9DFE1", "#E0D4D7"], wall: LIGHT_BLUE, shut: true, start: { x: 160, y: 140 },
      things: [
        { img: beyond, x: 160, base: 31, flat: true }, { img: track, x: 160, base: 56, flat: true }, car,
        // Tama cannot pass the line.
        { img: edge, x: 160, base: WALL + 16, flat: true, block: [320, 12] },
        { img: stairs, x: 160, base: 176, flat: true, block: [48, 14] },
        { img: nameboard(i), x: 88, base: 136, block: [80, 6] },
        { img: times, x: 236, base: 136, block: [54, 6] },
        { img: machine, x: 296, base: 100, block: [24, 14] },
        { img: bench, x: 40, base: 158, block: [46, 10] }, { img: bench, x: 280, base: 158, block: [46, 10] },
      ],
      people: [actor(i % 2 ? "tanaka" : "yui", 58, 82), actor(i % 3 ? "tourist" : "granny", 176, 90)],
      spots,
      update(dt) {
        later.run(dt);
        const was = t;
        t += dt;
        const passed = (at: number) => was < at && t >= at;
        if (passed(1)) {
          melody(game, later.after);
          // Said in full once; after that a short line, so the box does not keep covering the Board button.
          later.after(1.4, () => {
            if (heard) return game.toast("まもなく でんしゃが まいります (a train is coming)");
            heard = true;
            game.say("Announcement", `まもなく ${platformNo(way)}ばんせんに でんしゃが まいります。きいろい せんの うちがわまで おさがり ください。`, `Mamonaku ${platformNo(way)}-bansen ni densha ga mairimasu. Kiiroi sen no uchigawa made osagari kudasai.`, `A train will soon arrive at platform ${platformNo(way)}. Please stand back behind the yellow line.`);
          });
        }
        if (passed(SHUT)) game.toast("ドアが しまります (the doors are closing)");
        if (t >= PERIOD) { t = 0; showTimes("つぎの でんしゃ"); }
        // In from one end, out at the other: toward the sea is to the right.
        const x = t < IN ? 1000 : t < DOORS ? 160 - way * 320 * ((DOORS - t) / (DOORS - IN)) ** 2 : t < GO ? 160 : t < GO + 2 ? 160 + way * 330 * ((t - GO) / 2) ** 2 : 1000;
        car.x = x;
        const open = t < DOORS ? 0 : t < SHUT ? Math.min(1, (t - DOORS) * 2) : Math.max(0, 1 - (t - SHUT) * 2);
        const step = Math.round(open * 12);
        if (step !== door) { door = step; trainSide(open, train); }
        if (passed(IN)) showTimes("きます");
        if (passed(DOORS)) { game.chime("door"); showTimes("とうちゃく"); }
        const can = t > DOORS + 0.3 && t < SHUT, at = spots.indexOf(boardSpot);
        if (can && at < 0) spots.push(boardSpot);
        if (!can && at >= 0) spots.splice(at, 1);
      },
    };
    room.update!(0);
    return room;
  };
}

/** Departures by the hour, as on a real platform. The hour is on the left, the minutes beside it. */
function timetable(game: Game, way: Way) {
  const hours = [["7じ", "しちじ", "shichi-ji", "05  20  35  50"], ["8じ", "はちじ", "hachi-ji", "00  10  20  30  40  50"], ["9じ", "くじ", "ku-ji", "05  20  35  50"], ["10じ", "じゅうじ", "juu-ji", "10  30  50"]];
  game.menu(`じこくひょう ${platformNo(way)}ばんせん`, hours.map(([ja, kana, romaji, minutes]) => ({
    label: `${ja}   ${minutes}`, sub: `${kana} (${romaji})`, pick: () => game.speak(kana),
  })), `ふつう ${bound(way).ja} いき: local train for ${bound(way).name}. じこくひょう (jikokuhyou) means timetable.`);
}

function vending(game: Game) {
  const sell = (id: "tea", ja: string, yen: number) => {
    if (!game.pay(yen)) return game.toast("おかねが たりません (not enough money)");
    game.give(id);
    game.chime("coin");
    game.closeMenu();
    game.say("Vending machine", `${ja}です。ありがとうございました。`, "Ocha desu. Arigatou gozaimashita.", `Here is your tea (¥${yen}). Thank you.`);
  };
  game.menu("じはんき", [{ label: "おちゃ", sub: "ocha, tea", end: "¥110", icon: goodIcon("tea"), disabled: game.save.yen < 110, pick: () => sell("tea", "おちゃ", 110) }], "じはんき (jihanki) means vending machine.");
}

/* ── Inside the train ── */
const W = 320, DOORS_X = [94, 226];
/** Seat places, left to right. The first three are priority seats. */
const SEATS = [20, 38, 56, 128, 146, 164, 182, 260, 278, 296];
const PASSENGERS: { seat: number; look: LookId; who: string; line: [string, string, string] }[] = [
  { seat: 3, look: "student", who: "Student", line: ["がっこうへ いきます。", "Gakkou e ikimasu.", "I'm going to school."] },
  { seat: 6, look: "tanaka", who: "Mr Tanaka", line: ["でんしゃは べんりですね。", "Densha wa benri desu ne.", "Trains are handy, aren't they?"] },
  { seat: 8, look: "tourist", who: "Tourist", line: ["まどの そとが きれいです。", "Mado no soto ga kirei desu.", "It's pretty outside the window."] },
];
/** A sitting person: the top of the standing picture, lowered onto the seat. */
const sitting = (look: LookId) => { const whole = art(personArt(look)); return make(14, 19, (g) => g.drawImage(whole, 0, 0, 14, 19, 0, 0, 14, 19)); };
const catSit = make(14, 16, (_, r) => {
  r(2, 1, 3, 3, INK); r(9, 1, 3, 3, INK); r(3, 2, 1, 2, "#FF7F5C"); r(2, 3, 10, 7, INK); r(3, 4, 8, 5, WHITE); r(3, 4, 3, 2, "#FFB938"); r(8, 4, 3, 2, COCOA);
  r(5, 6, 1, 2, INK); r(8, 6, 1, 2, INK); r(3, 10, 8, 6, INK); r(4, 10, 6, 5, WHITE); r(8, 11, 2, 3, "#FFB938");
});

/** What goes past a window while the train runs toward stop `to`. */
function outside(draw: Draw, w: number, h: number, shift: number, to: number) {
  const r: Draw = (x, y, rw, rh, c) => { const a = Math.max(0, x), b = Math.min(w, x + rw); if (b > a) draw(a, y, b - a, rh, c); };
  const id = STOPS[to].id;
  r(0, 0, w, h, LIGHT_BLUE);
  const band = (speed: number, gap: number, draw: (x: number, k: number) => void) => {
    const off = shift * speed * ride.way;
    for (let k = Math.floor(off / gap) - 1; k * gap - off < w; k++) draw(Math.round(k * gap - off), Math.abs(k));
  };
  band(0.08, 70, (x, k) => { r(x, 3 + (k % 2) * 3, 16, 3, WHITE); r(x + 4, 1 + (k % 2) * 3, 8, 2, WHITE); });
  if (id === "sea") {
    r(0, 15, w, h - 15, "#4F7BD9");
    band(0.25, 58, (x) => { r(x, 9, 1, 8, INK); r(x + 1, 10, 5, 5, WHITE); r(x - 3, 17, 10, 2, DARK_WOOD); });
    band(0.6, 19, (x, k) => r(x, 20 + (k % 3) * 3, 7, 1, WHITE));
    r(0, h - 3, w, 3, "#F3D49A");
    return;
  }
  band(0.35, id === "city" ? 17 : 25, (x, k) => {
    const tall = id === "city" ? 14 + ((k * 7) % 14) : 8 + ((k * 5) % 8);
    const top = h - 3 - tall;
    r(x, top, id === "city" ? 15 : 21, tall, id === "city" ? [DARK_WISTERIA, WISTERIA, STONE][k % 3] : [CREAM, PINK, LILAC][k % 3]);
    if (id === "old") { r(x - 2, top - 3, 25, 3, COCOA); r(x + 2, top - 5, 17, 2, COCOA); }
    else if (id === "town") { for (let s = 0; s < 21; s += 6) r(x + s, top, 3, 4, CORAL); }
    for (let y = top + 6; y < h - 6; y += 6) for (let at = x + 3; at < x + 13; at += 6) r(at, y, 3, 3, id === "city" ? LED_ON : DARK_WISTERIA);
  });
  r(0, h - 3, w, 3, "#857A80");
  band(1.8, 90, (x) => { r(x, 0, 3, h, COCOA); r(x - 4, 3, 11, 1, COCOA); });
}

const trainRoom: RoomMaker = (game) => {
  register(game);
  const later = timers();
  const speed = () => (ride.phase === "run" ? Math.min(1, ride.t / 2.5, Math.max(0.05, (RUN - ride.t) / 2.5)) : 0);
  const RUN = 11, STOPPED = 10;
  const nextStop = () => STOPS[ride.at + ride.way];
  const side = () => (ride.way === 1 ? "ひだりがわ" : "みぎがわ");

  /* Windows, doors and the line display are pictures drawn again as things change. */
  const panes = [{ x: 38, w: 58 }, { x: 160, w: 76 }, { x: 282, w: 58 }].map((p) => ({ ...p, img: sharp(p.w, 34, () => {}) }));
  const doors = DOORS_X.map(() => sharp(40, 52, () => {}));
  const led = sharp(92, 11, () => {});
  let open = ride.phase === "stop" ? 1 : 0;
  const paintAll = () => {
    const moving = ride.phase === "run";
    const view = (g: CanvasRenderingContext2D, w: number, h: number, shift: number) => {
      const r: Draw = (x, y, rw, rh, c) => { g.fillStyle = c; g.fillRect(x, y, rw, rh); };
      // Nothing may spill out of the glass.
      if (moving) return outside(r, w, h, ride.far + shift, ride.at + ride.way);
      r(0, 0, w, h, "#E9DFE1"); r(0, 0, w, 8, DARK_WOOD); r(0, h - 9, w, 3, GOLD);
    };
    for (const p of panes) redraw(p.img, (g, r) => {
      view(g, p.w, 34, p.x);
      if (!moving) {
        r(p.w / 2 - 24, 11, 48, 14, INK); r(p.w / 2 - 23, 12, 46, 12, WHITE); r(p.w / 2 - 23, 21, 46, 3, LINE);
        word(g, STOPS[ride.at].ja, p.w / 2, 16.8, 6);
      }
      for (const [x, y, w, h] of [[0, 0, p.w, 2], [0, 32, p.w, 2], [0, 0, 2, 34], [p.w - 2, 0, 2, 34], [p.w / 2 - 1, 0, 2, 34]]) if (moving || w !== 2 || x === 0 || x === p.w - 2) r(x, y, w, h, STONE);
      g.strokeStyle = INK; g.lineWidth = 1; g.strokeRect(0.5, 0.5, p.w - 1, 33);
    });
    doors.forEach((img, k) => redraw(img, (g, r) => {
      r(0, 0, 40, 52, INK); g.save(); g.translate(2, 2); g.beginPath(); g.rect(0, 0, 36, 50); g.clip(); view(g, 36, 50, DOORS_X[k]); g.restore();
      const slide = Math.round(open * 16);
      for (const [x, w] of [[2, 18 - slide], [20 + slide, 18 - slide]]) {
        if (w <= 0) continue;
        r(x, 2, w, 50, STONE); r(x, 2, 1, 50, WHITE); r(x + w - 1, 2, 1, 50, INK);
        if (w > 8) { g.save(); g.translate(x + 3, 9); g.beginPath(); g.rect(0, 0, w - 6, 24); g.clip(); view(g, w - 6, 24, DOORS_X[k] + x); g.restore(); }
      }
    }));
    redraw(led, (g, r) => {
      r(0, 0, 92, 11, INK); r(1, 1, 90, 9, LED);
      const to = moving ? nextStop() : STOPS[ride.at];
      const roman = Math.floor(performance.now() / 2000) % 2 === 1;
      word(g, moving ? (roman ? `Next: ${to.romaji}` : `つぎは ${to.ja}`) : roman ? to.romaji : `${to.ja} です`, 46, 6, 6.5, LED_ON);
    });
  };

  const stand = () => { const k = ride.seat!; ride.seat = null; return { x: SEATS[k], y: 84 }; };
  const getUp = () => { game.closeMenu(); stood = stand(); game.enter("train"); };
  let start = { x: DOORS_X[0], y: 92 };
  if (stood) { start = stood; stood = null; }

  const seats = make(W - 8, 30, (_, r) => {
    for (const [from, n] of [[0, 3], [3, 4], [7, 3]]) {
      const x = SEATS[from] - 13, w = n * 18 + 8, priority = from === 0;
      const main = priority ? DARK_WISTERIA : CORAL, lit = priority ? WISTERIA : "#FF9C80";
      r(x, 0, w, 16, INK); r(x + 1, 1, w - 2, 14, main); r(x + 1, 1, w - 2, 2, lit);
      r(x, 16, w, 10, INK); r(x + 1, 17, w - 2, 8, lit); r(x + 1, 23, w - 2, 2, main);
      for (let k = 1; k < n; k++) r(x + 4 + k * 18, 3, 1, 22, INK);
      r(x, 4, 3, 24, STONE); r(x + w - 3, 4, 3, 24, STONE); r(x + 4, 26, w - 8, 3, "rgba(42,28,24,.3)");
    }
  });
  const sign = sharp(44, 10, (g, r) => { r(0, 0, 44, 10, INK); r(1, 1, 42, 8, LILAC); word(g, "ゆうせんせき", 22, 5.4, 5.8); });
  // The bench across the aisle, seen from behind.
  const near = make(112, 17, (_, r) => { r(0, 0, 112, 17, INK); r(1, 1, 110, 15, "#D9553A"); r(1, 1, 110, 3, CORAL); r(0, 0, 3, 17, STONE); r(109, 0, 3, 17, STONE); for (let x = 28; x < 110; x += 28) r(x, 3, 1, 13, INK); });

  const talk = (k: number) => () => { const p = PASSENGERS[k]; game.say(p.who, ...p.line); };
  const room: Room = {
    ja: "でんしゃの なか", name: `Local train for ${bound(ride.way).name}`,
    w: W, h: 176, floor: ["#F3E3C3", "#EDD9B4"], wall: "#FFF6E6", shut: true, start,
    things: [
      ...panes.map((p): Thing => ({ img: p.img, x: p.x, base: 46, flat: true })),
      ...doors.map((img, k): Thing => ({ img, x: DOORS_X[k], base: WALL, flat: true })),
      { img: led, x: 160, base: 12, flat: true },
      { img: sign, x: 38, base: 11, flat: true },
      { img: seats, x: W / 2, base: 80, flat: true },
      ...[[SEATS[0] - 13, SEATS[2] + 13], [SEATS[3] - 13, SEATS[6] + 13], [SEATS[7] - 13, SEATS[9] + 13]].map(([a, b]): Thing => ({ img: make(1, 1, () => {}), x: (a + b) / 2, base: 76, block: [b - a, 20], flat: true })),
      { img: near, x: 62, base: 170, block: [112, 16] }, { img: near, x: W - 62, base: 170, block: [112, 16] },
      ...PASSENGERS.map((p): Thing => ({ img: sitting(p.look), x: SEATS[p.seat], base: 75 })),
    ],
    people: [actor("yui", 132, 128)],
    spots: [],
    update(real) {
      // Dozing, the way to the next station goes by quickly.
      const dt = ride.fast ? real * 6 : real;
      later.run(dt);
      ride.t += dt;
      ride.far += dt * 70 * speed();
      if (ride.phase === "stop" && ride.t > STOPPED) {
        ride.phase = "closing"; ride.t = 0;
        game.say("Announcement", "ドアが しまります。ごちゅうい ください。", "Doa ga shimarimasu. Gochuui kudasai.", "The doors are closing. Please be careful.");
        setSpots();
      } else if (ride.phase === "closing" && ride.t > 1.4) {
        // At the end of the line the train turns back.
        if (!STOPS[ride.at + ride.way]) ride.way = ride.way === 1 ? -1 : 1;
        ride.phase = "run"; ride.t = 0; ride.said = false; ride.asked = false;
        room.name = `Local train for ${bound(ride.way).name}`;
        const to = nextStop();
        game.say("Announcement", `つぎは ${to.ja}、${to.ja} です。`, `Tsugi wa ${to.romaji}, ${to.romaji} desu.`, `The next stop is ${to.name}.`);
        setSpots();
      } else if (ride.phase === "run") {
        if (!ride.said && ride.t > RUN - 4) {
          ride.said = true;
          const to = nextStop();
          game.chime("bell");
          game.say("Announcement", `まもなく ${to.ja} です。おでぐちは ${side()} です。`, `Mamonaku ${to.romaji} desu. Odeguchi wa ${ride.way === 1 ? "hidarigawa" : "migigawa"} desu.`, `We will soon arrive at ${to.name}. The doors on the ${ride.way === 1 ? "left" : "right"} will open.`);
        }
        if (ride.t >= RUN) {
          ride.at += ride.way; ride.phase = "stop"; ride.t = 0; ride.fast = false;
          game.chime("door");
          const s = STOPS[ride.at];
          if (!STOPS[ride.at + ride.way]) game.say("Announcement", `しゅうてん、${s.ja} です。ごじょうしゃ ありがとうございました。`, `Shuuten, ${s.romaji} desu. Gojousha arigatou gozaimashita.`, `This is ${s.name}, the last stop. Thank you for riding with us.`);
          else game.say("Announcement", `${s.ja}、${s.ja} です。`, `${s.romaji}, ${s.romaji} desu.`, `This is ${s.name}.`);
          setSpots();
          // Someone who needs the priority seat gets on.
          if (ride.seat !== null && ride.seat < 3 && !ride.asked) later.after(1.2, askSeat);
        }
      }
      const want = ride.phase === "stop" ? 1 : 0;
      open += Math.sign(want - open) * Math.min(Math.abs(want - open), dt * 1.6);
      paintAll();
    },
  };

  function doze() {
    game.closeMenu();
    ride.fast = true;
    game.toast("うとうと… (dozing to the next station)");
  }

  function askSeat() {
    if (ride.seat === null || ride.seat > 2) return;
    ride.asked = true;
    game.menu("おばあさんが のりました", [
      { label: "よかったら、どうぞ。", sub: "Yokattara, douzo. Please take this seat, if you like.", pick: () => {
        ride.granny = ride.seat;
        stood = stand();
        game.closeMenu();
        game.chime("good");
        game.enter("train");
        game.say("Granny", "どうも ありがとう。", "Doumo arigatou.", "Thank you very much.");
      } },
      { label: "そのまま すわる", sub: "sono mama suwaru, stay sitting", pick: () => game.closeMenu() },
    ], "You are in a priority seat (ゆうせんせき), and an old lady has got on.");
  }

  function setSpots() {
    room.spots.length = 0;
    if (ride.seat !== null) {
      room.spots.push({ x: SEATS[ride.seat], y: 73, reach: 30, mark: 59, label: "Rest", name: "せき", act: () => game.menu("せき (your seat)", [
        { label: "つぎの えきまで ねる", sub: "tsugi no eki made neru, doze to the next station", pick: doze },
        { label: "たつ", sub: "tatsu, stand up", pick: getUp },
      ]) });
      return;
    }
    SEATS.forEach((x, k) => {
      if (PASSENGERS.some((p) => p.seat === k) || ride.granny === k) return;
      room.spots.push({ x, y: 80, reach: 9, mark: 60, label: "Sit", name: k < 3 ? "ゆうせんせき" : "せき", act: () => {
        ride.seat = k;
        stood = { x, y: 73 };
        game.enter("train");
        if (k < 3) game.say("Sign", "ここは ゆうせんせき です。", "Koko wa yuusenseki desu.", "This is a priority seat, for older people and others who need it.");
      } });
    });
    PASSENGERS.forEach((p, k) => room.spots.push({ x: SEATS[p.seat], y: 82, reach: 10, label: "Talk", name: p.who === "Student" ? "がくせい" : undefined, act: talk(k) }));
    room.spots.push({ x: 160, y: 84, reach: 12, mark: 30, label: "Read", name: "ろせんず", act: () => routeMap(game, doze) });
    if (ride.phase === "stop") for (const x of DOORS_X) room.spots.push({ x, y: 68, reach: 14, label: "Get off", name: "おりる", act: () => {
      // A town the story has not opened has no way out: getting off there only to be sent back would waste the fare.
      const why = game.closed(STOPS[ride.at].id);
      if (why) {
        game.chime("bad");
        return game.say("Conductor", "この まちでは まだ おりられません。", "Kono machi de wa mada oriraremasen.", `You can't get off at ${STOPS[ride.at].name} yet, so stay on the train. ${why}`);
      }
      platform.way = ride.way; platform.open = true;
      // Inside the gates of the station she got off at.
      game.enter(`platform-${STOPS[ride.at].id}`);
    } });
  }
  if (ride.seat !== null) room.seated = getUp;
  if (ride.granny !== null) room.things.push({ img: sitting("granny"), x: SEATS[ride.granny], base: 75 });
  setSpots();
  paintAll();
  // Straps hang over everyone's heads.
  room.draw = (g, t) => {
    const sway = Math.round(Math.sin(t * 7) * speed() * 2);
    for (let x = 122; x <= 198; x += 19) {
      g.fillStyle = STONE; g.fillRect(x + sway / 2, 12, 1, 4);
      g.fillStyle = INK; g.fillRect(x - 2 + sway, 16, 5, 1); g.fillRect(x - 2 + sway, 20, 5, 1); g.fillRect(x - 3 + sway, 17, 1, 3); g.fillRect(x + 3 + sway, 17, 1, 3);
    }
    if (ride.seat !== null) g.drawImage(catSit, SEATS[ride.seat] - 7, 58);
    // On a low screen the line display is off the top, so it is shown again at the top of the view.
    const m = g.getTransform(), top = -m.f / m.d, mid = (g.canvas.width / 2 - m.e) / m.a;
    if (top > 8) g.drawImage(led, Math.round(mid - 46), Math.round(top) + 2, 92, 11);
    if (ride.fast) {
      g.fillStyle = "rgba(42,28,24,.35)";
      g.fillRect(0, 0, W, 176);
      word(g, "ぐう ぐう…", ride.seat === null ? 160 : SEATS[ride.seat] + 14, 34, 9, WHITE);
    }
  };
  return room;
};
/** Where Tama is put when the carriage is drawn again after sitting down or standing up. */
let stood: { x: number; y: number } | null = null;

function routeMap(game: Game, wait?: () => void) {
  game.menu("ろせんず (line map)", STOPS.map((s, i) => ({
    label: `T${i + 1}  ${s.ja}`, sub: `${s.romaji}, ${s.name}`,
    end: i === ride.at ? (ride.phase === "run" ? "left" : "here") : i === ride.at + ride.way && ride.phase === "run" ? "next" : game.closed(s.id) ? "shut" : "",
    pick: () => game.speak(s.ja),
  })).concat(wait ? [{ label: "つぎの えきまで まつ", sub: "tsugi no eki made matsu, wait for the next station", end: "", pick: wait }] : []), `This train is going toward ${bound(ride.way).name}.`);
}

export const lineRooms: Record<string, RoomMaker> = {
  ...Object.fromEntries(STOPS.map((s) => [`platform-${s.id}`, platformRoom(stopAt(s.id))])),
  train: trainRoom,
};
