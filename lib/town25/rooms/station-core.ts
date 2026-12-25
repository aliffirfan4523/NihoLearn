/** What the whole line shares: fares, what Tama holds, and small drawing helpers. */
import { art, FONT, INK, make, STOPS, type Draw, type Game, type StopId } from "./api";
import { goodArt } from "@/lib/street/town-art";

export const LINE = "#FF7F5C", LED = "#2A1C18", LED_ON = "#FFB938";

export const stopAt = (id: StopId) => STOPS.findIndex((s) => s.id === id);
/** The local-train fare grows with every stop. */
export const fare = (a: number, b: number) => [0, 150, 180, 210, 240][Math.abs(a - b)];
/** Platform 1 goes toward the sea, platform 2 toward the old town. */
export type Way = 1 | -1;
export const platformNo = (way: Way) => (way === 1 ? 1 : 2);
export const bound = (way: Way) => STOPS[way === 1 ? STOPS.length - 1 : 0];
export const waysFrom = (i: number): Way[] => ([1, -1] as Way[]).filter((w) => !!STOPS[i + w]);
export const wayTo = (from: number, to: number): Way => (to > from ? 1 : -1);

/* ── What is kept ── */
/** A paper ticket bought but not yet used. */
export interface Ticket { from: number; fare: number }
/** Set while Tama is inside the gates. */
/** `at` is the station she is at now, so that a reload on the way cannot leave her inside another station. */
export interface Inside { from: number; by: "ticket" | "ic"; fare: number; at?: number }
const read = <T>(game: Game, key: string) => game.save.flags[`station_${key}`] as T | undefined;
const write = (game: Game, key: string, value: unknown) => {
  if (value === undefined) delete game.save.flags[`station_${key}`];
  else game.save.flags[`station_${key}`] = value;
  game.keep();
};
export const held = {
  ticket: (g: Game) => read<Ticket>(g, "ticket"),
  setTicket: (g: Game, t?: Ticket) => { g.take("station_ticket", g.save.bag.station_ticket ?? 0); if (t) g.give("station_ticket"); write(g, "ticket", t); },
  inside: (g: Game) => read<Inside>(g, "in"),
  setInside: (g: Game, v?: Inside) => write(g, "in", v),
  /** Money on the IC card, or undefined with no card. */
  ic: (g: Game) => read<number>(g, "ic"),
  setIc: (g: Game, yen: number) => { if (!g.save.bag.station_ic) g.give("station_ic"); write(g, "ic", yen); },
};

/** A canvas drawn at 4 times its size, so small words stay sharp. */
export function sharp(w: number, h: number, draw: (g: CanvasRenderingContext2D, r: Draw) => void) {
  const c = make(w * 4, h * 4, (g) => paint(g, draw));
  c.dataset.scale = "4";
  return c;
}
/** Draw again on a canvas made by `sharp`. */
export function paint(g: CanvasRenderingContext2D, draw: (g: CanvasRenderingContext2D, r: Draw) => void) {
  g.setTransform(4, 0, 0, 4, 0, 0);
  draw(g, (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); });
}
export function word(g: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, colour = INK, align: CanvasTextAlign = "center") {
  g.font = `900 ${size}px ${FONT}`; g.textAlign = align; g.textBaseline = "middle"; g.fillStyle = colour;
  g.fillText(text, x, y);
}
export const redraw = (c: HTMLCanvasElement, draw: (g: CanvasRenderingContext2D, r: Draw) => void) => paint(c.getContext("2d")!, draw);

export const goodIcon = (id: Parameters<typeof goodArt>[0]) => art(goodArt(id));
export const ticketIcon = make(16, 16, (_, r) => { r(1, 4, 14, 9, INK); r(2, 5, 12, 7, "#FFC2CF"); r(3, 7, 7, 1, INK); r(3, 9, 5, 1, INK); r(12, 6, 1, 5, "#D9553A"); });
export const icIcon = make(16, 16, (_, r) => { r(1, 3, 14, 11, INK); r(2, 4, 12, 9, "#9DB9F2"); r(2, 10, 12, 3, "#4F7BD9"); r(4, 6, 3, 3, "#FFB938"); });
export const bentoIcon = make(16, 16, (_, r) => { r(1, 3, 14, 11, INK); r(2, 4, 12, 9, "#D63A4F"); r(3, 5, 5, 7, "#FFFFFF"); r(5, 8, 1, 1, "#D63A4F"); r(9, 5, 4, 3, "#FFB938"); r(9, 9, 4, 3, "#C97F1E"); });

export function register(game: Game) {
  game.item("station_ticket", { ja: "きっぷ", romaji: "kippu", en: "a train ticket", icon: ticketIcon });
  game.item("station_ic", { ja: "ICカード", romaji: "ai shii kaado", en: "a train card", icon: icIcon });
  game.item("station_bento", { ja: "えきべん", romaji: "ekiben", en: "a station lunch box", icon: bentoIcon });
}

/** Things that happen a little later, run from a room's update. */
export function timers() {
  let list: { at: number; do: () => void }[] = [];
  return {
    after(s: number, f: () => void) { list.push({ at: s, do: f }); },
    run(dt: number) {
      for (const t of list) t.at -= dt;
      const due = list.filter((t) => t.at <= 0);
      list = list.filter((t) => t.at > 0);
      due.forEach((t) => t.do());
    },
  };
}
/** The tune before a train comes in. */
export function melody(game: Game, after: (s: number, f: () => void) => void) {
  (["pickup", "good", "pickup", "bell"] as const).forEach((c, i) => after(i * 0.32, () => game.chime(c)));
}

/** A platform nameboard: this station large, the ones on either side below. */
export function nameboard(i: number) {
  const s = STOPS[i], before = STOPS[i - 1], next = STOPS[i + 1];
  return sharp(104, 50, (g, r) => {
    r(14, 36, 3, 14, INK); r(87, 36, 3, 14, INK);
    r(0, 0, 104, 38, INK); r(1, 1, 102, 36, "#FFFFFF");
    r(5, 5, 14, 14, LINE); r(7, 7, 10, 10, "#FFFFFF"); word(g, `T${i + 1}`, 12, 12.4, 6);
    word(g, s.ja, 58, 10, s.ja.length > 5 ? 10 : 12);
    word(g, s.romaji, 58, 20, 5);
    r(1, 25, 102, 12, LINE); r(47, 25, 10, 12, "#D9553A");
    if (before) word(g, `← ${before.ja}`, 3, 31.5, 4.8, INK, "left");
    if (next) word(g, `${next.ja} →`, 101, 31.5, 4.8, INK, "right");
  });
}
