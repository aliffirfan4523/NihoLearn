/**
 * Tama's own house, as on the street (lib/street/tama-house.ts): words the player can write become furniture.
 * A new letter is learned in the writing square, the word is spelled from tiles, paid for, carried and put down.
 */
import { FURNITURE_IDS, furnitureOf, tilesFor, type FurnitureId } from "@/lib/street/tama-house";
import { furnitureArt } from "@/lib/street/tama-house-art";
import { known, learnLetters } from "../pad";
import { CREAM, DARK_WOOD, WALL, WOOD, art, label, make, sizeOf, type Game, type Room, type RoomMaker, type Row, type Thing } from "./api";
import { box as paint, flat, on, spot, thing, windowArt } from "./places-kit";

const KEY = "home.items";
/** Everything bought: where it stands, or null while it is in the box. */
type Placed = Partial<Record<FurnitureId, { x: number; y: number } | null>>;
const items = (game: Game) => (game.save.flags[KEY] ?? {}) as Placed;
function set(game: Game, id: FurnitureId, at: { x: number; y: number } | null) {
  game.save.flags[KEY] = { ...items(game), [id]: at };
  game.keep();
}

const chest = () => make(34, 26, (_, r) => {
  paint(r, 0, 6, 34, 20, WOOD); paint(r, 0, 0, 34, 9, DARK_WOOD); r(2, 14, 30, 1, DARK_WOOD); r(14, 9, 6, 7, CREAM); r(16, 11, 2, 3, DARK_WOOD);
});

const home: RoomMaker = (game) => {
  const W = 320, H = 210, BOX = { x: 34, y: 96 };
  let carrying: FurnitureId | null = null;
  const room: Room = { ja: "たまの いえ", name: "Tama's house", w: W, h: H, floor: ["#E8CFA6", "#DFC296"], wall: "#FFE6EC", people: [], things: [], spots: [] };

  const word = (id: FurnitureId) => `${furnitureOf(id).romaji} / ${furnitureOf(id).meaning}`;
  const picture = (id: FurnitureId) => art(furnitureArt(id));

  function furnish() {
    const things: Thing[] = [flat(windowArt(52, 34), 160, 42), thing(chest(), BOX.x, BOX.y, [34, 14]), flat(label("はこ", 7), BOX.x, BOX.y + 12)];
    const spots = [spot(BOX.x, BOX.y + 16, "Open", "はこ", open, { reach: 18 })];
    const placed = FURNITURE_IDS.flatMap((id) => { const at = items(game)[id]; return at ? [{ id, ...at, ...furnitureOf(id) }] : []; });
    for (const p of placed) {
      const img = picture(p.id), { w } = sizeOf(img);
      const under = p.on === "small" ? placed.find((t) => t.top !== undefined && Math.abs(t.x - p.x) < sizeOf(picture(t.id)).w / 2 && Math.abs(t.y - p.y) < 14) : undefined;
      if (p.on === "wall" || p.on === "mat") things.push(flat(img, p.x, p.y));
      else if (under) things.push(on(img, p.x, under.y - under.top!, under.y));
      else things.push(thing(img, p.x, p.y, p.on === "small" ? undefined : [Math.max(8, w - 4), 6]));
      if (p.on !== "mat" && !under) spots.push(spot(p.x, p.on === "wall" ? WALL + 10 : p.y + 8, "Look", p.word, () => look(p.id), { mark: (p.on === "wall" ? WALL + 10 : p.y) - 24 }));
    }
    room.things = things;
    room.spots = spots;
  }

  function look(id: FurnitureId) {
    const f = furnitureOf(id);
    game.say("Tama's house", f.word, f.romaji, f.meaning);
  }

  function open() {
    const all = items(game);
    const rows: Row[] = [{ label: "つくります", sub: "tsukurimasu / Make something new", pick: shop }];
    for (const id of FURNITURE_IDS) {
      if (all[id] === undefined) continue;
      rows.push({
        label: furnitureOf(id).word, sub: word(id), icon: picture(id), end: all[id] ? "Put away" : "Put out",
        pick: () => { if (all[id]) { set(game, id, null); furnish(); open(); } else carry(id); },
      });
    }
    game.menu("はこ", rows, "Your furniture.");
  }

  function shop() {
    const can = known(game);
    game.menu("つくります", FURNITURE_IDS.filter((id) => items(game)[id] === undefined).map((id) => {
      const f = furnitureOf(id), fresh = [...new Set(f.word)].filter((l) => !can.has(l)).length;
      return { label: f.word, sub: `${word(id)}${fresh ? ` / ${fresh} new to write` : ""}`, icon: picture(id), end: `¥${f.price}`, disabled: game.save.yen < f.price,
        pick: () => learnLetters(game, f.word, [...f.word], () => spell(id, 0)) };
    }), "Write its word to make it.");
  }

  function spell(id: FurnitureId, at: number, tiles = tilesFor(id, known(game))) {
    const f = furnitureOf(id), letters = [...f.word];
    if (at === letters.length) {
      if (!game.pay(f.price)) return shop();
      game.chime("coin");
      set(game, id, null);
      return carry(id);
    }
    game.menu(`Spell: ${f.meaning}`, tiles.map((tile) => ({ label: tile, pick: () => {
      if (tile !== letters[at]) { game.chime("bad"); return game.toast("ちがいます。 (Not that one.)"); }
      game.chime("pickup");
      spell(id, at + 1, tiles);
    } })), `${f.romaji}\n${letters.map((l, i) => (i < at ? l : "＿")).join(" ")}`);
  }

  function carry(id: FurnitureId) {
    game.closeMenu();
    carrying = id;
    game.toast("Walk to its place, then press Put.");
  }

  function putDown() {
    const id = carrying;
    if (!id) return;
    const f = furnitureOf(id), me = game.me(), { w } = sizeOf(picture(id));
    const x = Math.round(Math.min(W - 6 - w / 2, Math.max(6 + w / 2, me.x)));
    const y = f.on === "wall" ? WALL - 10 : Math.round(f.on === "mat" ? me.y + 8 : me.y - 8);
    // The box and the doorway stay clear.
    if (f.on !== "wall" && f.on !== "mat" && ((x - w / 2 < 70 && y < 132) || (Math.abs(x - W / 2) < 20 + w / 2 && y > H - 46))) return game.toast("Not by the box or the door.");
    carrying = null;
    set(game, id, { x, y });
    game.chime("good");
    furnish();
    game.say("Tama's house", f.word, f.romaji, `The ${f.meaning} is in its place.`);
  }

  room.update = () => {
    if (!carrying) return;
    const me = game.me();
    room.spots = [spot(me.x, me.y, "Put", furnitureOf(carrying).word, putDown, { reach: 40, mark: me.y - 46 })];
  };
  room.draw = (g) => {
    if (!carrying) return;
    const img = picture(carrying), { w, h } = sizeOf(img), me = game.me();
    g.drawImage(img, Math.round(me.x - w / 2), Math.round(me.y - 18 - h), w, h);
  };
  furnish();
  return room;
};

export const rooms = { "tama-home": home };
