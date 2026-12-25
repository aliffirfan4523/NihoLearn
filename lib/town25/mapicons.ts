// The map's logos: one small picture for each kind of place, white on a coloured badge.
type C = CanvasRenderingContext2D;
/** Drawn on a 16 by 16 square with its middle at (0, 0). `ink` is the badge's colour, for cut-outs. */
type Art = (c: C, ink: string) => void;

const box = (c: C, x: number, y: number, w: number, h: number) => c.fillRect(x, y, w, h);
const poly = (c: C, ...p: number[]) => { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); c.fill(); };
const disc = (c: C, x: number, y: number, r: number) => { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); };
const line = (c: C, w: number, ...p: number[]) => { c.lineWidth = w; c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); };
const cut = (c: C, ink: string, draw: () => void) => { const was = c.fillStyle; c.fillStyle = ink; draw(); c.fillStyle = was; };
const word = (c: C, text: string) => { c.font = "900 13px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(text, 0, 1); };

/** Badge colour, whether it is a place worth finding from far off, and its picture. */
const KINDS = {
  airport: ["#2E86DE", true, (c) => { c.save(); c.rotate(-Math.PI / 4); poly(c, 7.8, 0, 6, -1.3, 1.6, -1.3, -2.6, -7.6, -4.6, -7.6, -2.6, -1.3, -5, -1.3, -6.6, -3.6, -7.9, -3.6, -6.8, 0, -7.9, 3.6, -6.6, 3.6, -5, 1.3, -2.6, 1.3, -4.6, 7.6, -2.6, 7.6, 1.6, 1.3, 6, 1.3); c.restore(); }],
  station: ["#2FA35A", true, (c, ink) => { c.beginPath(); c.roundRect(-5, -7, 10, 11, 3); c.fill(); cut(c, ink, () => { box(c, -3.4, -4.8, 6.8, 4); disc(c, -2.6, 1.8, 1.1); disc(c, 2.6, 1.8, 1.1); }); line(c, 1.6, -3, 4, -5.4, 7); line(c, 1.6, 3, 4, 5.4, 7); }],
  shrine: ["#E0492F", true, (c) => { poly(c, -7.5, -6, 0, -4.8, 7.5, -6, 7, -3.4, -7, -3.4); box(c, -6, -1.4, 12, 1.8); box(c, -4.6, -3.4, 2, 10); box(c, 2.6, -3.4, 2, 10); }],
  temple: ["#B5542B", true, (c) => { box(c, -0.6, -8, 1.2, 3); for (const [y, w] of [[-5, 4], [-0.6, 5.6], [3.8, 7.2]]) poly(c, -w, y + 2, -w * 0.5, y, w * 0.5, y, w, y + 2); box(c, -2.6, -3, 5.2, 10); }],
  castle: ["#D4A017", true, (c, ink) => { poly(c, -7, 0, -4, -3, 4, -3, 7, 0); poly(c, -4.6, -3.4, 0, -7.6, 4.6, -3.4); box(c, -5.4, 0, 10.8, 3); poly(c, -6, 3, 6, 3, 7.4, 7, -7.4, 7); cut(c, ink, () => box(c, -1.4, 3.6, 2.8, 3.4)); }],
  tower: ["#E5484D", true, (c) => { poly(c, -0.9, -8, 0.9, -8, 2, -1, 5.6, 7.4, 3, 7.4, 0, 2.6, -3, 7.4, -5.6, 7.4, -2, -1); box(c, -3.4, -2.4, 6.8, 2); }],
  lighthouse: ["#2C9FB4", true, (c, ink) => { poly(c, -2, -3, 2, -3, 3.6, 7, -3.6, 7); box(c, -2.6, -6, 5.2, 3); poly(c, -3, -6, 0, -8, 3, -6); line(c, 1.2, -4, -5.4, -7.4, -6.8); line(c, 1.2, 4, -5.4, 7.4, -6.8); cut(c, ink, () => box(c, -2.8, 1, 5.6, 2)); }],
  boat: ["#1F77C4", false, (c) => { poly(c, -7.4, 1.4, 7.4, 1.4, 4.4, 6, -4.4, 6); box(c, -0.8, -7, 1.6, 8); poly(c, 1.4, -6.6, 6, -0.4, 1.4, -0.4); poly(c, -1.6, -4.6, -5, -0.4, -1.6, -0.4); }],
  onsen: ["#E8743B", true, (c) => { c.beginPath(); c.ellipse(0, 3.6, 6.6, 3.4, 0, -0.25, Math.PI + 0.25); c.lineWidth = 1.8; c.stroke(); for (const x of [-3.2, 0, 3.2]) { c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, -7); c.bezierCurveTo(x + 2.4, -4.6, x - 2.4, -2, x, 2.6); c.stroke(); } }],
  hospital: ["#D62F4B", true, (c) => { box(c, -2.2, -6.6, 4.4, 13.2); box(c, -6.6, -2.2, 13.2, 4.4); }],
  police: ["#27408B", true, (c) => { const p: number[] = []; for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5 - Math.PI / 2, r = i % 2 ? 3.2 : 7.4; p.push(Math.cos(a) * r, Math.sin(a) * r + 0.6); } poly(c, ...p); }],
  post: ["#D9362B", true, (c) => { box(c, -5.6, -6, 11.2, 2); box(c, -5.6, -2, 11.2, 2); box(c, -1.1, -2, 2.2, 9); }],
  bank: ["#1E7F6E", true, (c) => word(c, "¥")],
  school: ["#6C4FB8", true, (c) => { poly(c, -8, -2.6, 0, -6.6, 8, -2.6, 0, 1.4); poly(c, -4.4, 0.4, 0, 2.6, 4.4, 0.4, 4.4, 4.4, 0, 6.4, -4.4, 4.4); line(c, 1.1, 6.6, -2.2, 6.6, 4.4); }],
  library: ["#7A5C3E", true, (c) => { poly(c, -7.4, -5, -0.6, -3.2, -0.6, 6.4, -7.4, 4.6); poly(c, 7.4, -5, 0.6, -3.2, 0.6, 6.4, 7.4, 4.6); }],
  hotel: ["#8E5AC8", true, (c) => { box(c, -7, -5, 2, 11); box(c, -7, 1, 14, 3); box(c, 5, 1, 2, 5); disc(c, -2.4, -1.4, 2); c.beginPath(); c.roundRect(0, -2.4, 7, 3.4, [3, 3, 0, 0]); c.fill(); }],
  theatre: ["#C2397A", true, (c, ink) => { c.beginPath(); c.moveTo(-6, -6); c.lineTo(6, -6); c.quadraticCurveTo(6.6, 5, 0, 7); c.quadraticCurveTo(-6.6, 5, -6, -6); c.fill(); cut(c, ink, () => { disc(c, -2.6, -2.4, 1.4); disc(c, 2.6, -2.4, 1.4); c.beginPath(); c.arc(0, 1, 3.2, 0, Math.PI); c.fill(); }); }],
  fish: ["#1697A6", true, (c, ink) => { c.beginPath(); c.ellipse(-1.4, 0, 5.6, 4, 0, 0, Math.PI * 2); c.fill(); poly(c, 2.6, 0, 7.6, -4.4, 7.6, 4.4); cut(c, ink, () => disc(c, -4, -1, 1)); }],
  paw: ["#E07BA0", false, (c) => { c.beginPath(); c.ellipse(0, 3, 4.2, 3.4, 0, 0, Math.PI * 2); c.fill(); for (const [x, y] of [[-5.2, -1.2], [-2.2, -5], [2.2, -5], [5.2, -1.2]]) disc(c, x, y, 1.9); }],
  ramen: ["#C8472D", false, (c) => { c.beginPath(); c.arc(0, 0, 6.8, 0, Math.PI); c.fill(); box(c, -2.6, 6, 5.2, 1.6); line(c, 1.2, -1, -1, 6, -7.4); line(c, 1.2, 2, -1, 7.6, -5.6); box(c, -6.8, -1.6, 13.6, 1.2); }],
  food: ["#D9822B", false, (c) => { box(c, -5, -7, 1.2, 5); box(c, -3, -7, 1.2, 5); box(c, -1, -7, 1.2, 5); box(c, -5, -3, 5.2, 2); box(c, -3.4, -2, 2, 9); c.beginPath(); c.ellipse(4, -3, 2.6, 4.2, 0, 0, Math.PI * 2); c.fill(); box(c, 3, 0, 2, 7); }],
  cafe: ["#8B5E3C", false, (c) => { c.beginPath(); c.roundRect(-6, -1.6, 9.6, 7.6, [0, 0, 4, 4]); c.fill(); c.lineWidth = 1.5; c.beginPath(); c.arc(4, 1.6, 2.4, -1.5, 1.5); c.stroke(); line(c, 1.2, -3.6, -6.6, -2.6, -5, -3.6, -3.4); line(c, 1.2, 0.6, -6.6, 1.6, -5, 0.6, -3.4); }],
  sweets: ["#E0679A", false, (c) => { line(c, 1.3, -6, 7, 5, -5); disc(c, -2.6, 3.2, 2.8); disc(c, 0.8, -0.6, 2.8); disc(c, 4.2, -4.4, 2.8); }],
  market: ["#3A8F4B", false, (c) => { poly(c, -7, -1, 7, -1, 5, 6.6, -5, 6.6); c.lineWidth = 1.6; c.beginPath(); c.arc(0, -1, 4.2, Math.PI, 0); c.stroke(); }],
  shop: ["#C08A1E", false, (c) => { poly(c, -5.6, -2.6, 5.6, -2.6, 6.8, 7, -6.8, 7); c.lineWidth = 1.5; c.beginPath(); c.arc(0, -3, 3, Math.PI, 0); c.stroke(); }],
  craft: ["#A0527E", false, (c) => { line(c, 2.6, -5.6, 6.4, 2.4, -1.8); poly(c, -1, -5.4, 2.4, -7.4, 7.4, -2.4, 5.4, 1); }],
  snow: ["#4FA8D8", false, (c) => { for (let i = 0; i < 3; i++) { const a = (i * Math.PI) / 3, x = Math.cos(a) * 7, y = Math.sin(a) * 7; line(c, 1.7, -x, -y, x, y); } }],
  farm: ["#6E8B3D", false, (c, ink) => { poly(c, -7, -1, -4.6, -5, 0, -7.4, 4.6, -5, 7, -1, 7, 7, -7, 7); cut(c, ink, () => box(c, -2.4, 1.6, 4.8, 5.4)); }],
  culture: ["#9C3D54", false, (c, ink) => { c.beginPath(); c.moveTo(0, 6.4); c.arc(0, 6.4, 13, -Math.PI * 0.75, -Math.PI * 0.25); c.closePath(); c.fill(); c.strokeStyle = ink; for (const x of [-4.6, 0, 4.6]) line(c, 0.9, 0, 6.4, x * 1.5, -6); }],
  calendar: ["#5566C4", false, (c, ink) => { box(c, -6.4, -5, 12.8, 11.6); box(c, -4.4, -7.4, 1.8, 3); box(c, 2.6, -7.4, 1.8, 3); cut(c, ink, () => { box(c, -5, -1.6, 10, 1); box(c, -3.6, 1.4, 2.6, 2.6); }); }],
  home: ["#77708F", false, (c, ink) => { poly(c, -7.4, -0.6, 0, -7, 7.4, -0.6); box(c, -5.4, -0.8, 10.8, 7.4); cut(c, ink, () => box(c, -1.6, 2.2, 3.2, 4.4)); }],
} satisfies Record<string, [string, boolean, Art]>;
export type Kind = keyof typeof KINDS;

/** Which rooms are what. A room not listed is a shop. */
const ROOMS: Record<string, string> = {
  airport: "airport",
  shrine: "shrine east3-shrine east3-island",
  temple: "old1_hondo old1_shuin old1_shakyo east1_tower",
  castle: "castle old2-castle",
  tower: "tower sizes",
  lighthouse: "east3-light isle2-lighthouse",
  boat: "old2-boat east3-boat isle1-boat isle2-boat lake1-boats",
  onsen: "bath onsen east2-yuya east2-ashiyu snow2-yu",
  hospital: "hospital",
  police: "police",
  post: "post",
  bank: "bank",
  school: "school tens words",
  library: "library book",
  hotel: "hotel middle east2-ryokan snow2-lodge",
  theatre: "old2-theatre",
  fish: "aquarium isle2-aquarium",
  paw: "bird east1_cafe east3-deer east3-cats",
  ramen: "ramen snow1_ramen snow2-ramen sevens isle2-noodle lake1-hoto",
  food: "steak dumplings east2-takoyaki east2-crab east2-yakitori east2-oden snow1_oden snow1_don old2-kushi old2-tako old2-okono lake1-tofu",
  cafe: "coffee east1_coffee east1_chaya teahouse isle1-juice isle1-cafe old1_chashitsu old2-tea",
  sweets: "riceCake pudding cake iceCream bakery2 bakery east1_taiyaki east2-manju snow2-ice old1_wagashi isle2-dough isle2-ice",
  market: "persimmon butcher bananas supermarket konbini snow1_market isle2-market",
  craft: "pottery photo windows locksmith old1_kinden snow1_ice snow1_glass snow1_orgel east3-glass isle2-shells lake1-basket",
  snow: "snow1_sled snow2-rental snow2-lift mountain lake1-ropeway",
  farm: "snow2-barn east3-farm isle1-cart snow2-cheese lake1-grapes",
  culture: "moon hours old1_kimono old1_odori old2-costume isle1-sanshin",
  home: "house family tama-home isle1-house sides",
};
const KIND_OF = new Map<string, Kind>(Object.entries(ROOMS).flatMap(([kind, rooms]) => rooms.split(" ").map((r) => [r, kind as Kind])));

export function kindOf(door: { room?: string; title: string }): Kind | null {
  if (door.title === "Calendar") return "calendar";
  if (!door.room) return null;
  if (door.room.startsWith("station") || door.room === "trains") return "station";
  return KIND_OF.get(door.room) ?? "shop";
}
export const isLandmark = (kind: Kind) => KINDS[kind][1];

/** A badge `r` screen pixels round, centred on (x, y). */
export function logo(c: C, kind: Kind, x: number, y: number, r: number) {
  const [fill, landmark, art] = KINDS[kind] as [string, boolean, Art];
  c.save();
  c.translate(x, y);
  c.fillStyle = "#1B1230";
  c.beginPath(); c.arc(0, 0, r * 1.18, 0, Math.PI * 2); c.fill();
  c.fillStyle = fill;
  c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fill();
  if (landmark) { c.strokeStyle = "#FFE9A8"; c.lineWidth = r * 0.14; c.beginPath(); c.arc(0, 0, r * 0.94, 0, Math.PI * 2); c.stroke(); }
  c.scale(r / 10.5, r / 10.5);
  c.fillStyle = c.strokeStyle = "#fff";
  c.lineCap = c.lineJoin = "round";
  art(c, fill);
  c.restore();
}
