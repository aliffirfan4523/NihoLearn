/**
 * Shared pieces for the insides of the street houses: furniture drawings, the things with names,
 * the person at home, and the little activities (ordering, choosing, listening, buying).
 */
import { jobThing } from "../jobs";
import { hasTalks, openTalk } from "../friends";
import { hostIdOf, type Said, type TalkLine } from "@/lib/street/neighbours";
import type { LookId } from "@/lib/street/people-art";
import type { ShopArtId } from "@/lib/street/pixels";
import { thingArt } from "@/lib/street/room-art";
import { ROOM_THINGS } from "@/lib/street/rooms";
import { ALL_SHOPS, streetOf } from "@/lib/street/shops";
import { said } from "@/lib/street/talks/read";
import {
  actor, art, CREAM, CORAL, COCOA, DARK_CORAL, DARK_GOLD, DARK_WISTERIA, DARK_WOOD, DEEP_PINK, GOLD, INK, label, LIGHT_BLUE, LILAC,
  make, PINK, RED, sizeOf, STONE, WHITE, WISTERIA, WOOD, BLUE, type Draw, type Game, type Room, type Row,
} from "./api";

export type Img = HTMLCanvasElement;
export const COLOURS = [CORAL, GOLD, WISTERIA, DEEP_PINK, LIGHT_BLUE, CREAM];

/* ── Lines ── */
/** A line in kana. `_` is a space in the romaji only. */
export const L = (ja: string, en: string): Said => said(`${ja} = ${en}`);
/** A line with kanji or numbers in it, where the reading has to be written out. */
export const K = (ja: string, romaji: string, en: string): Said => ({ japanese: ja, romaji, english: en });

const ONES = ["", "ichi", "ni", "san", "yon", "go", "roku", "nana", "hachi", "kyuu"];
/** How a number up to 9999 is read. */
export function read(n: number): string {
  const parts: string[] = [];
  const th = Math.floor(n / 1000), h = Math.floor(n / 100) % 10, t = Math.floor(n / 10) % 10, o = n % 10;
  if (th) parts.push(th === 1 ? "sen" : th === 3 ? "sanzen" : th === 8 ? "hassen" : `${ONES[th]}sen`);
  if (h) parts.push(h === 1 ? "hyaku" : h === 3 ? "sanbyaku" : h === 6 ? "roppyaku" : h === 8 ? "happyaku" : `${ONES[h]}hyaku`);
  if (t) parts.push(t === 1 ? "juu" : `${ONES[t]}juu`);
  if (o) parts.push(ONES[o]);
  return parts.join(" ") || "zero";
}
/** "420 yen" as it is said: よえん, not よんえん. */
export const yenRead = (n: number) => (n % 10 === 4 ? `${read(n).replace(/yon$/, "yo")} en` : `${read(n)} en`);

export const shuffled = <T>(list: T[]) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

/* ── Drawings ── */
/** A box with an ink edge. */
export const box = (r: Draw, x: number, y: number, w: number, h: number, c: string) => { r(x, y, w, h, INK); r(x + 1, y + 1, w - 2, h - 2, c); };
export const oval = (g: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, c: string) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill(); };
/** A circle with an ink edge. */
export const dot = (g: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, c: string) => { oval(g, x, y, rx, ry, INK); oval(g, x, y, rx - 1, ry - 1, c); };
export const pic = (w: number, h: number, draw: (r: Draw, g: CanvasRenderingContext2D) => void) => make(w, h, (g, r) => draw(r, g));

export const counter = (w: number, top = WOOD, front = DARK_WOOD, h = 18) => pic(w, h, (r) => {
  box(r, 0, 0, w, 7, top); r(1, 1, w - 2, 1, CREAM);
  box(r, 1, 6, w - 2, h - 6, front);
  for (let x = 12; x < w - 4; x += 14) r(x, 8, 1, h - 10, COCOA);
});
export const table = (w: number, top = WOOD, h = 13) => pic(w, h, (r) => {
  box(r, 0, 0, w, 5, top); r(1, 1, w - 2, 1, CREAM);
  for (const x of [2, w - 5]) box(r, x, 4, 3, h - 4, DARK_WOOD);
});
/** A table with a cloth down to near the floor. */
export const clothTable = (w: number, cloth: string, stripe = WHITE) => pic(w, 16, (r) => {
  box(r, 0, 0, w, 16, cloth); r(1, 4, w - 2, 1, INK); r(1, 1, w - 2, 3, stripe);
  for (let x = 4; x < w - 3; x += 8) r(x, 6, 2, 9, stripe);
});
export const stool = (seat = CORAL) => pic(12, 10, (r) => { box(r, 0, 0, 12, 4, seat); r(2, 4, 2, 6, INK); r(8, 4, 2, 6, INK); r(3, 7, 6, 1, DARK_WOOD); });
export const cushion = (c = CORAL) => pic(16, 9, (r) => { box(r, 0, 1, 16, 8, c); r(7, 4, 2, 2, GOLD); r(1, 2, 14, 1, CREAM); });
export const chair = (c = WOOD) => pic(12, 17, (r) => { box(r, 1, 0, 10, 10, c); r(3, 2, 6, 6, DARK_WOOD); box(r, 0, 9, 12, 4, c); r(1, 13, 2, 4, INK); r(9, 13, 2, 4, INK); });
export const rug = (w: number, h: number, c = WISTERIA, edge = DARK_WISTERIA) => pic(w, h, (r) => {
  r(0, 0, w, h, edge); r(2, 2, w - 4, h - 4, c); r(5, 5, w - 10, 1, CREAM); r(5, h - 6, w - 10, 1, CREAM); r(5, 5, 1, h - 10, CREAM); r(w - 6, 5, 1, h - 10, CREAM);
});
/** Straw mats, in the sand colour of an old one, with cloth edges. */
export const tatami = (w: number, h: number, edge = DARK_WISTERIA) => pic(w, h, (r) => {
  r(0, 0, w, h, INK); r(1, 1, w - 2, h - 2, "#E9CB8E");
  for (let y = 3; y < h - 2; y += 3) r(2, y, w - 4, 1, "#DDBA76");
  for (let x = 0; x < w - 8; x += 40) { r(x + 1, 1, 3, h - 2, edge); r(x + 2, 1, 1, h - 2, GOLD); }
  r(w - 4, 1, 3, h - 2, edge);
});
export const window_ = (w: number, h: number, sky = LIGHT_BLUE, night = false) => pic(w, h, (r) => {
  box(r, 0, 0, w, h, DARK_WOOD); r(2, 2, w - 4, h - 4, sky);
  if (night) for (const [x, y] of [[5, 5], [w - 8, 8], [12, h - 8], [w - 14, 4]]) r(x, y, 1, 1, CREAM);
  else { r(4, 6, 7, 2, WHITE); r(6, 5, 4, 1, WHITE); r(w - 13, h - 8, 7, 2, WHITE); }
  r(w / 2 - 1, 1, 2, h - 2, DARK_WOOD); r(1, h / 2 - 1, w - 2, 1, DARK_WOOD);
});
/** A short split curtain hung on the wall, with a sign's letters on it. */
export const noren = (w: number, c: string, text = "") => pic(w, 20, (r, g) => {
  r(0, 0, w, 2, DARK_WOOD);
  // One flap for each letter, so that no letter is cut in two.
  const n = Math.max(2, [...text].length), each = Math.floor(w / n);
  g.font = "900 9px 'Zen Kaku Gothic New','Noto Sans JP',sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  for (let i = 0; i < n; i++) { box(r, i * each, 1, each - 1, 19, c); if (text[i]) { g.fillStyle = WHITE; g.fillText(text[i], i * each + (each - 1) / 2, 11); } }
});
/** Shelves of small goods. `item` draws one, about 6 wide and 7 high, standing at y. */
export const shelves = (w: number, h: number, item: (r: Draw, x: number, y: number, i: number, g: CanvasRenderingContext2D) => void, step = 9, back = DARK_WOOD) => pic(w, h, (r, g) => {
  box(r, 0, 0, w, h, WOOD); r(2, 2, w - 4, h - 4, back);
  let i = 0;
  for (let y = 11; y < h - 1; y += 11) {
    for (let x = 4; x + step <= w - 2; x += step) item(r, x, y - 8, i++, g);
    r(1, y, w - 2, 2, WOOD);
  }
});
export const bottles = (w: number, h: number) => shelves(w, h, (r, x, y, i) => { r(x + 2, y, 2, 3, INK); box(r, x, y + 2, 6, 6, COLOURS[i % 5]); r(x + 1, y + 5, 4, 1, WHITE); }, 8);
export const books = (w: number, h: number) => shelves(w, h, (r, x, y, i) => { const t = (i * 7) % 3; box(r, x, y + t, 4, 8 - t, COLOURS[(i * 3) % 5]); r(x + 1, y + t + 2, 2, 1, CREAM); }, 4, COCOA);
export const jars = (w: number, h: number, inside: string[]) => shelves(w, h, (r, x, y, i) => { box(r, x, y + 1, 7, 7, CREAM); r(x + 1, y + 4, 5, 3, inside[i % inside.length]); r(x + 1, y, 5, 2, DARK_WOOD); }, 9);
/** A vase or pot of blossoms. */
export const vase = (c = DEEP_PINK, pot = WISTERIA) => pic(14, 20, (r, g) => {
  r(6, 6, 1, 8, DARK_WOOD); r(3, 8, 1, 5, DARK_WOOD); r(10, 9, 1, 5, DARK_WOOD);
  for (const [x, y] of [[7, 4], [3, 7], [11, 8]]) { dot(g, x, y, 3.6, 3.4, c); r(x - 1, y - 1, 1, 1, GOLD); }
  box(r, 2, 12, 10, 8, pot); r(3, 14, 8, 1, CREAM);
});
export const paperLamp = (c = CREAM) => pic(12, 18, (r, g) => { r(5, 0, 2, 3, INK); dot(g, 6, 10, 6, 7, c); r(3, 3, 6, 2, INK); r(3, 15, 6, 2, INK); r(1, 9, 10, 1, GOLD); });
/** A framed picture; `inside` draws in the middle of it. */
export const frame = (w: number, h: number, back: string, inside?: (r: Draw, g: CanvasRenderingContext2D) => void) => pic(w, h, (r, g) => { box(r, 0, 0, w, h, DARK_WOOD); r(2, 2, w - 4, h - 4, back); inside?.(r, g); });
export const noticeBoard = (w: number, h: number) => frame(w, h, "#E9CB8E", (r) => {
  for (let i = 0; i * 12 < w - 14; i++) { box(r, 5 + i * 12, 4 + (i % 2) * 2, 9, h - 11, [WHITE, PINK, LILAC][i % 3]); r(9 + i * 12, 4 + (i % 2) * 2, 1, 1, RED); }
});
export const register = () => pic(16, 13, (r) => { box(r, 1, 5, 14, 8, STONE); box(r, 3, 0, 9, 6, COCOA); r(5, 2, 5, 2, LIGHT_BLUE); for (let x = 4; x < 12; x += 3) r(x, 8, 2, 2, WHITE); r(3, 11, 10, 1, GOLD); });
export const crate = (fill: string, w = 24) => pic(w, 18, (r, g) => {
  for (let x = 6; x < w - 3; x += 7) dot(g, x, 6, 4, 4, fill);
  for (let x = 9; x < w - 6; x += 7) dot(g, x, 3, 4, 3.4, fill);
  box(r, 0, 7, w, 11, WOOD); r(1, 11, w - 2, 1, DARK_WOOD); r(1, 15, w - 2, 1, DARK_WOOD);
});
export const barrel = (c = WOOD) => pic(18, 22, (r, g) => { dot(g, 9, 17, 9, 5, c); r(0, 4, 18, 14, INK); r(1, 4, 16, 14, c); dot(g, 9, 5, 9, 5, "#E9CB8E"); r(1, 9, 16, 2, DARK_WOOD); r(1, 15, 16, 2, DARK_WOOD); });
export const sack = (mark: string) => pic(18, 18, (r, g) => { dot(g, 9, 11, 9, 7, "#E9CB8E"); box(r, 5, 1, 8, 5, "#E9CB8E"); r(5, 5, 8, 1, DARK_WOOD); r(6, 10, 6, 4, mark); });
export const sign = (text: string, back = CREAM, ink = INK) => label(text, 8, back, ink);

/* ── The house ── */
/** Something to buy or to eat on the spot. */
export interface Ware { id?: string; ja: string; en: string; romaji: string; price: number; icon?: Img }
export interface Choice { t: string; s?: string; ok?: boolean; end?: string; icon?: Img; set?: () => void }
export interface Step {
  q: Said;
  c: Choice[];
  /** Said again after a wrong choice. */
  hint?: string;
  /** A picture the question is about, shown above the choices. */
  show?: Img;
  /** A listening step: the words are not shown until it is answered. */
  listen?: boolean;
  /** What a listening step asks, in English, where the line's own English would give the answer away. */
  ask?: string;
}

export interface Opts { w: number; h: number; floor: [string, string]; wall: string; host: { name: string; x: number; y: number; at?: [number, number]; hello: Said; talk?: TalkLine[] } }

export function house(game: Game, id: ShopArtId, o: Opts) {
  const shop = ALL_SHOPS.find((s) => s.id === id)!;
  const room: Room = { ja: shop.sign, name: shop.place[0].toUpperCase() + shop.place.slice(1), w: o.w, h: o.h, floor: o.floor, wall: o.wall, things: [], spots: [], people: [] };
  const flags = game.save.flags;
  const today = () => new Date().toDateString();
  const look: LookId = `host-${hostIdOf(id)}`;
  const me = actor(look, o.host.x, o.host.y);
  room.people.push(me);
  const who = o.host.name;

  const put = (img: Img, x: number, base: number, block?: [number, number]) => { const t = { img, x, base, block }; room.things.push(t); return t; };
  /** Furniture that fills its own footprint. */
  const solid = (img: Img, x: number, base: number, deep = 10) => put(img, x, base, [sizeOf(img).w - 2, deep]);
  const flat = (img: Img, x: number, base: number) => { room.things.push({ img, x, base, flat: true }); };
  const spot = (x: number, y: number, verb: string, name: string | undefined, act: () => void, more: { reach?: number; mark?: number } = {}) => { room.spots.push({ x, y, label: verb, name, act, ...more }); };
  const say = (l: Said, name = who) => game.say(name, l.japanese, l.romaji, l.english, me.img);

  /** Once a day each house gives a little pocket money for doing its activity. */
  function reward(line: Said, yen = 120) {
    game.closeMenu();
    say(line);
    game.chime("good");
    const key = `houses.paid.${id}`;
    if (flags[key] === today()) return;
    flags[key] = today();
    // A stamp for each house helped today, with something extra for every fifth.
    const stamps = Object.entries(flags).filter(([k, v]) => k.startsWith("houses.paid.") && v === today()).length;
    const bonus = stamps % 5 === 0 ? 500 : 0;
    game.earn(yen + bonus);
    game.keep();
    game.toast(bonus ? `スタンプ ${stamps}こ！ ¥${yen} + bonus ¥${bonus} (${stamps} houses helped today)` : `おこづかい ¥${yen}. スタンプ ${stamps}こ (houses helped today; ${5 - (stamps % 5)} more for a ¥500 bonus)`);
  }

  /** A run of questions or choices. A wrong one is asked again. */
  function run(steps: (Step | (() => Step))[], done: () => void, at = 0) {
    // The list closes before done(), which may only speak. Without this it stays up over the answer.
    if (at >= steps.length) { game.closeMenu(); return done(); }
    const step = typeof steps[at] === "function" ? (steps[at] as () => Step)() : (steps[at] as Step);
    // Choices are mixed only where there is something to get wrong.
    const graded = step.c.some((c) => c.ok === false);
    const rows = graded ? shuffled(step.c) : step.c;
    const show = (wrong = false) => {
      const list: Row[] = rows.map((c) => ({
        // Where one answer is right, only the romaji is shown: the English would give it away.
        label: c.t, sub: graded ? c.s?.split(",")[0] : c.s, end: c.end, icon: c.icon,
        pick: () => {
          if (c.ok === false) { game.chime("bad"); return show(true); }
          game.chime("pickup");
          // The meaning comes after the answer, so that it is still learnt.
          if (graded && c.s?.includes(",")) game.toast(`せいかい！ ${c.t} = ${c.s}`);
          c.set?.();
          run(steps, done, at + 1);
        },
      }));
      if (step.show) list.unshift({ label: "これ", sub: "kore, this one", icon: step.show, disabled: true, pick: () => {} });
      if (step.listen) list.push({ label: "もういちど", sub: "mou ichido, hear it again", pick: () => game.speak(step.q.japanese) });
      const q = step.q;
      const help = step.listen ? `kiite kudasai: ${step.ask ?? q.english}` : `${q.romaji} / ${q.english}`;
      game.menu(step.listen ? "きいて ください" : q.japanese, list, wrong ? `ちがいます (chigaimasu), try again. ${step.hint ?? help}` : help,
        // A graded question keeps word meanings off its line: 「川」 with "river" under it answers itself.
        graded && !step.c.some((c) => /^a (coin|note)/.test(c.s ?? "")) ? "quiz" : undefined);
      game.speak(q.japanese);
    };
    show();
  }
  /** A step from a question, the right answer and wrong ones, each written "japanese|sub". */
  const quiz = (q: Said, right: string, wrong: string[], more: Partial<Step> = {}): Step => {
    const c = (s: string, ok: boolean): Choice => { const [t, sub] = s.split("|"); return { t, s: sub, ok }; };
    return { q, c: [c(right, true), ...shuffled(wrong).slice(0, 2).map((w) => c(w, false))], ...more };
  };
  /** The same from plain words. */
  const ask = (ja: string, en: string, right: string, ...wrong: string[]) => quiz(L(ja, en), right, wrong);
  /** A few from a pool, or one, so that the next visit is different. */
  const some = <T>(n: number, ...pool: T[]) => shuffled(pool).slice(0, n);
  const one = <T>(...pool: T[]) => shuffled(pool)[0];
  /** A step where every choice is fine. `picked` hears which. */
  const choose = (q: Said, options: string[], picked: (t: string, sub: string) => void = () => {}): Step => ({
    q, c: options.map((o2) => { const [t, sub] = o2.split("|"); return { t, s: sub, set: () => picked(t, sub ?? "") }; }),
  });

  /** Take money, or say there is not enough. */
  function till(total: number, paid: () => void) {
    const price = K(`${total}えん です。`, `${yenRead(total)} desu`, `It's ${total} yen.`);
    game.menu(price.japanese, [
      { label: "はらう", sub: "harau, pay", end: `¥${total}`, pick: () => {
        game.closeMenu();
        if (!game.pay(total)) { game.toast("Help out in another house to earn pocket money."); return say(L("あれ、おかね_が たりません_ね。また どうぞ。", "Oh, you don't have enough money. Come again.")); }
        game.chime("coin");
        paid();
      } },
      { label: "やめる", sub: "yameru, not this time", pick: () => game.closeMenu() },
    ], `${price.romaji} / ${price.english}`);
    game.speak(price.japanese);
  }
  /** Choose a thing, choose how many, pay, and it goes in the bag. */
  function sell(title: Said, wares: Ware[]) {
    game.menu(title.japanese, wares.map((w) => ({
      label: w.ja, sub: `${w.romaji}, ${w.en}`, end: `¥${w.price}`, icon: w.icon,
      pick: () => {
        const counts: [string, string, number][] = [["ひとつ", "hitotsu, one", 1], ["ふたつ", "futatsu, two", 2], ["みっつ", "mittsu, three", 3]];
        game.menu("いくつ ですか。", counts.map(([t, sub, n]) => ({
          label: t, sub, end: `¥${w.price * n}`,
          pick: () => till(w.price * n, () => { game.give(w.id!, n); say(L("はい、どうぞ。ありがとう ございます。", "Here you are. Thank you very much.")); game.toast(`${w.ja} x${n} is in your bag.`); }),
        })), "ikutsu desu ka / How many?");
        game.speak("いくつですか。");
      },
    })), `${title.romaji} / ${title.english}`);
    game.speak(title.japanese);
  }
  /** Teach the bag about this house's own goods. */
  const ware = (key: string, ja: string, romaji: string, en: string, price: number, icon: Img): Ware => {
    const itemId = `houses.${key}`;
    game.item(itemId, { ja, romaji, en, icon });
    return { id: itemId, ja, romaji, en, price, icon };
  };
  /** Food from the till: eaten here, so it never goes in the bag. */
  const eat = (w: Ware, after: Said = L("ごちそうさまでした！", "That was delicious!")) => till(w.price, () => {
    say(L("どうぞ。", "Here you are."));
    game.toast(`いただきます！ (itadakimasu) Tama enjoys the ${w.en}.`);
    setTimeout(() => game.say("たま", after.japanese, after.romaji, after.english), 1800);
  });

  /* The three things with names, each as a picture to walk up to. */
  const word = (i: 0 | 1 | 2, x: number, base: number, how?: "floor" | "table" | "wall") => {
    const t = ROOM_THINGS[id][i];
    const on = how ?? t.on;
    const img = art(thingArt(t.art, true));
    const { w, h } = sizeOf(img);
    const look = () => {
      game.chime("pickup");
      game.say("ことば", t.word, t.reading ? `${t.reading} (${t.romaji})` : t.romaji, t.meaning, img);
    };
    const act = () => void (jobThing(game, t.word, look) || look());
    if (on === "wall") { flat(img, x, base); spot(x, 68, "Look", t.word, act, { mark: 26 }); return; }
    if (on === "table") {
      const stand = table(Math.max(20, w + 4), WOOD, 11);
      put(stand, x, base, [sizeOf(stand).w - 2, 8]);
      // It stands higher than the table, and is still drawn after it.
      room.things.push(lifted(img, x, base));
      spot(x, base + 9, "Look", t.word, act, { mark: base - h - 10 });
      return;
    }
    put(img, x, base, [Math.max(8, w - 4), 8]);
    spot(x, base + 9, "Look", t.word, act, { mark: base - h - 1 });
  };
  /** A small thing on top of a table or counter: the same foot, with empty space under it. */
  function lifted(img: Img, x: number, base: number, up = 9) {
    const { w, h } = sizeOf(img), k = img.width / w;
    const tall = make(img.width, (h + up) * k, (g) => g.drawImage(img, 0, 0));
    if (k !== 1) tall.dataset.scale = String(k);
    return { img: tall, x, base: base + 0.1 };
  }
  /** Put something on a table or counter that stands at `base` and is `up` high. */
  const on = (img: Img, x: number, base: number, up: number) => { room.things.push(lifted(img, x, base, up)); };

  /* Talking: the lines a house gives its own host. Everyone else talks as on the street. */
  function chat() {
    const lines = o.host.talk!;
    const turn = (at: number) => {
      const line = lines[at];
      if (!line) { game.closeMenu(); return say(L("また きて ください_ね。", "Please come again.")); }
      const answers = "answers" in line ? line.answers : null;
      const replies = shuffled(answers ? answers.map((a) => a.reply) : [(line as Exclude<TalkLine, { answers: unknown }>).right, ...(line as Exclude<TalkLine, { answers: unknown }>).wrong]);
      const show = (wrong = false) => {
        game.menu(line.text.japanese, replies.map((reply) => ({
          label: reply.japanese, sub: answers ? `${reply.romaji}, ${reply.english}` : reply.romaji,
          reply: !!answers || reply === (line as { right: Said }).right,
          pick: () => {
            if (answers) {
              const then = answers.find((a) => a.reply === reply)!.then;
              game.menu(then.japanese, [{ label: "つぎ", sub: "tsugi, next", pick: () => turn(at + 1) }], `${then.romaji} / ${then.english}`);
              return game.speak(then.japanese);
            }
            if (reply !== (line as { right: Said }).right) { game.chime("bad"); return show(true); }
            game.chime("good");
            turn(at + 1);
          },
        })), `${wrong ? "ちがいます, try again. " : ""}${line.text.romaji} / ${line.text.english}`);
        game.speak(line.text.spoken ?? line.text.japanese);
      };
      show();
    };
    turn(0);
  }
  /** The person at home: says hello and offers what there is to do. */
  function host(...offers: [string, string, () => void][]) {
    const [x, y] = o.host.at ?? [o.host.x, o.host.y + 24];
    spot(x, y, "Talk", who, () => {
      game.menu(o.host.hello.japanese, [
        // The list closes first: an offer may only speak, and speech is hidden under an open list.
        ...offers.map(([t, sub, act]) => ({ label: t, sub, pick: () => { game.closeMenu(); act(); } })),
        { label: "ことば", sub: "kotoba, the names of things here", pick: () => { game.closeMenu(); things(); } },
        ...(o.host.talk ? [{ label: "はなす", sub: "hanasu, have a chat", pick: chat }] : []),
        ...(hasTalks(look) ? [{ label: "おしゃべり", sub: "oshaberi, get to know them", pick: () => openTalk(game, look, who) }] : []),
      ], `${o.host.hello.romaji} / ${o.host.hello.english}`);
      game.speak(o.host.hello.japanese);
    }, { reach: 18, mark: o.host.y - 26 });
  }

  /* The house's own letters, as a listening game. */
  function letters() {
    const kanji = streetOf(id) === "kanji";
    const all = shop.letters.filter((c) => c !== "ー");
    const three = shuffled(all).slice(0, 3);
    run(three.map((c): Step => {
      if (!kanji) {
        const l = L(c, "Which letter did you hear?");
        const others = shuffled(all.filter((x) => x !== c && L(x, "").romaji !== l.romaji)).slice(0, 3);
        // Half of the time the sound is written and the letter has to be found.
        if (/^[a-z]+$/.test(l.romaji) && Math.random() < 0.5) return { q: K("どれ ですか。", "dore desu ka", `Which letter is "${l.romaji}"?`), c: [{ t: c, ok: true }, ...others.map((t) => ({ t, ok: false }))] };
        return { q: l, listen: true, hint: `It sounds like "${l.romaji}".`, c: [{ t: c, ok: true }, ...others.map((t) => ({ t, ok: false }))] };
      }
      const [yomi, romaji, mean] = KANJI[c];
      const others = shuffled(Object.keys(KANJI).filter((x) => KANJI[x][0] !== yomi && all.includes(x))).slice(0, 3);
      while (others.length < 3) { const x = shuffled(Object.keys(KANJI))[0]; if (x !== c && KANJI[x][0] !== yomi && !others.includes(x)) others.push(x); }
      if (Math.random() < 0.5) return { q: K("どれ ですか。", "dore desu ka", `Which kanji means "${mean}"?`), c: [{ t: c, ok: true }, ...others.map((t) => ({ t, ok: false }))] };
      return { q: K(yomi, romaji, mean), listen: true, ask: "Which kanji did you hear?", hint: `It means "${mean}".`, c: [{ t: c, ok: true }, ...others.map((t) => ({ t, ok: false }))] };
    }), () => reward(kanji ? L("よく できました！", "Very well done!") : L("みみ_が いい_です_ね！よく できました。", "You have good ears! Well done.")));
  }
  /** The house's three things: named from the picture, from the meaning, or by ear. */
  function things() {
    const all = ROOM_THINGS[id].map((t) => ({ t, img: art(thingArt(t.art, true)) }));
    const first = Math.floor(Math.random() * 3);
    run(shuffled(all).map(({ t, img }, i): Step => {
      const way = (first + i) % 3;
      const words = all.map((o2) => ({ t: o2.t.word, s: `${o2.t.romaji}, ${o2.t.meaning}`, ok: o2.t === t }));
      if (way === 0) return { q: K("これは なん ですか。", "kore wa nan desu ka", "What is this?"), show: img, c: words };
      if (way === 1) return { q: K("どれ ですか。", "dore desu ka", `Which one means "${t.meaning}"?`), c: words };
      return { q: K(t.reading || t.word, t.romaji, t.meaning), listen: true, ask: "Which one did you hear?", hint: `It means "${t.meaning}".`, c: all.map((o2) => ({ t: o2.t.word, icon: o2.img, ok: o2.t === t })) };
    }), () => reward(L("よく できました！", "Very well done!")));
  }
  /** The board where the house's letters are practised. */
  const lettersBoard = (x: number, base = 45, y = 68) => {
    const shown = shop.letters.slice(0, 5).join(" ");
    flat(label(shown, 8, "#FFF3DC"), x, base);
    spot(x, y, "Study", "もじ", letters, { mark: 24 });
  };

  return { room, game, shop, put, solid, flat, spot, say, reward, run, quiz, ask, some, one, choose, till, sell, ware, eat, word, on, chat, host, letters, lettersBoard, who, me };
}
export type H = ReturnType<typeof house>;

/** How each kanji of the old town is read on its own (on'yomi where it has no word of its own). */
const KANJI: Record<string, [string, string, string]> = Object.fromEntries(
  ("一:いち:ichi:one 二:に:ni:two 三:さん:san:three 山:やま:yama:mountain 川:かわ:kawa:river 木:き:ki:tree 水:みず:mizu:water 火:ひ:hi:fire 土:つち:tsuchi:earth " +
    "日:にち:nichi:day,~sun 月:つき:tsuki:moon 雨:あめ:ame:rain 人:ひと:hito:person 男:おとこ:otoko:man 女:おんな:onna:woman 子:こ:ko:child " +
    "学:がく:gaku:study 校:こう:kou:school 生:せい:sei:life,~student 本:ほん:hon:book 電:でん:den:electricity 車:くるま:kuruma:car 気:き:ki:spirit,~air " +
    "百:ひゃく:hyaku:hundred 千:せん:sen:thousand 円:えん:en:yen 金:かね:kane:money,~gold 東:ひがし:higashi:east 西:にし:nishi:west 南:みなみ:minami:south 北:きた:kita:north " +
    "四:よん:yon:four 五:ご:go:five 六:ろく:roku:six 七:なな:nana:seven 八:はち:hachi:eight 九:きゅう:kyuu:nine 十:じゅう:juu:ten " +
    "父:ちち:chichi:father 母:はは:haha:mother 友:とも:tomo:friend 年:とし:toshi:year 時:とき:toki:time 間:あいだ:aida:between 分:ふん:fun:minute 半:はん:han:half " +
    "大:だい:dai:big 小:しょう:shou:small 高:たかい:takai:tall,~expensive 上:うえ:ue:up 下:した:shita:down 中:なか:naka:inside " +
    "右:みぎ:migi:right 左:ひだり:hidari:left 前:まえ:mae:front 後:うしろ:ushiro:behind 国:くに:kuni:country 語:ご:go:language 読:よむ:yomu:to~read 書:かく:kaku:to~write")
    .split(" ").map((s) => { const [c, y, ro, en] = s.split(":"); return [c, [y, ro, en.replace(/~/g, " ")] as [string, string, string]]; }),
);

export { COCOA, CREAM, CORAL, DARK_CORAL, DARK_GOLD, DARK_WISTERIA, DARK_WOOD, DEEP_PINK, GOLD, INK, LIGHT_BLUE, LILAC, PINK, RED, STONE, WHITE, WISTERIA, WOOD, BLUE, art, sizeOf };
