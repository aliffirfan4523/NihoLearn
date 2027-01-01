/** One lost thing a day, lying in one of the public places, to be handed in at the police box. */
import { COCOA, DARK_CORAL, GOLD, INK, LIGHT_BLUE, RED, WHITE, WISTERIA, make, type Game, type Room } from "./api";
import { box, flag, flat, oval, remember, spot, tell, today, type Line } from "./places-kit";

export const LOST_PLACES: Record<string, Line> = {
  school: ["がっこう", "gakkou", "school"],
  library: ["としょかん", "toshokan", "library"],
  aquarium: ["すいぞくかん", "suizokukan", "aquarium"],
  shrine: ["じんじゃ", "jinja", "shrine"],
  onsen: ["おんせん", "onsen", "hot spring"],
};
export const LOST_THINGS: Line[] = [["さいふ", "saifu", "a wallet"], ["かぎ", "kagi", "a key"], ["かさ", "kasa", "an umbrella"], ["ハンカチ", "hankachi", "a handkerchief"]];

export interface Lost { day: string; thing: number; at: string; state: "out" | "held" | "done" }
/** Today's lost thing. One already picked up is kept until it is handed in. */
export function lost(game: Game): Lost {
  const old = flag<Lost | null>(game, "lost", null);
  if (old && (old.day === today() || old.state === "held")) return old;
  const n = [...today()].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 7);
  const places = Object.keys(LOST_PLACES);
  const fresh: Lost = { day: today(), thing: n % LOST_THINGS.length, at: places[n % places.length], state: "out" };
  remember(game, "lost", fresh);
  return fresh;
}

const pictures = [
  () => make(13, 10, (_, r) => { box(r, 0, 1, 13, 9, COCOA); r(1, 4, 11, 1, INK); r(8, 3, 3, 3, GOLD); }),
  () => make(13, 8, (g, r) => { oval(g, 3, 4, 3.5, 3.5, INK); oval(g, 3, 4, 2, 2, GOLD); r(6, 3, 7, 2, GOLD); r(9, 5, 1, 2, INK); r(11, 5, 1, 2, INK); r(3, 3, 1, 2, INK); }),
  () => make(18, 8, (_, r) => { r(1, 3, 12, 3, INK); r(2, 4, 10, 1, WISTERIA); r(4, 2, 6, 5, WISTERIA); r(13, 4, 4, 1, INK); r(16, 4, 1, 3, INK); }),
  () => make(12, 10, (_, r) => { box(r, 0, 0, 12, 10, WHITE); r(2, 2, 8, 6, LIGHT_BLUE); r(3, 3, 2, 2, RED); r(7, 5, 2, 2, DARK_CORAL); }),
];
export const lostArt = (n: number) => pictures[n]();

/** Puts today's lost thing into a room at (x, y), if this is where it lies. */
export function dropLost(game: Game, room: Room, place: string, x: number, y: number) {
  const it = lost(game);
  if (it.at !== place || it.state !== "out") return;
  const [ja, romaji, en] = LOST_THINGS[it.thing];
  const picture = flat(lostArt(it.thing), x, y - 2);
  const here = spot(x, y, "Take", "おとしもの", () => {
    remember(game, "lost", { ...it, state: "held" });
    game.chime("pickup");
    room.things.splice(room.things.indexOf(picture), 1);
    room.spots.splice(room.spots.indexOf(here), 1);
    tell(game, "タマ", [`あ、${ja}です。こうばんに とどけましょう。`, `A, ${romaji} desu. Kouban ni todokemashou.`, `Oh, ${en}. Let's take it to the police box.`]);
  }, { reach: 12 });
  room.things.push(picture);
  room.spots.push(here);
}
