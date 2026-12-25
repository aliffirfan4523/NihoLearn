// The country is cut into regions, flown between, and each region into zones walked between.
export interface Region { id: string; name: string; ja: string; x: number; wide: number }
export const HIGH = 1320;
/** The first region is the big one; each of the others is two columns of 600. Names are made up. */
export const REGIONS: Region[] = [
  { id: "capital", name: "Hanami City", ja: "はなみ し", x: 0, wide: 3800 },
  { id: "snow", name: "Snow Country", ja: "ゆきぐに", x: 3800, wide: 1200 },
  { id: "old", name: "Old Capital", ja: "いにしえ の みやこ", x: 5000, wide: 1200 },
  { id: "isles", name: "Coral Isles", ja: "さんご の しま", x: 6200, wide: 1200 },
  { id: "lake", name: "Lake Country", ja: "みずうみ の くに", x: 7400, wide: 600 },
];
export const WIDE = 8000;
export const regionAt = (x: number) => Math.max(0, REGIONS.findIndex((r) => x >= r.x && x < r.x + r.wide));

export interface Zone { name: string; box: [number, number, number, number] }
export const ZONES: Zone[] = [
  { name: "Old Town and Park", box: [0, 0, 2000, 486] },
  { name: "Main Streets", box: [0, 486, 2000, 880] },
  { name: "Market and Seaside", box: [0, 880, 2000, HIGH] },
  { name: "Kitten and Bell Town", box: [2000, 0, 2600, HIGH] },
  { name: "Canal and Hot Springs", box: [2600, 0, 3200, HIGH] },
  { name: "Gate Hill and Cat Bay", box: [3200, 0, 3800, HIGH] },
  // Two columns make two zones; a narrow region is one.
  ...REGIONS.slice(1).flatMap((r) => (r.wide > 600 ? [
    { name: `${r.name} West`, box: [r.x, 0, r.x + 600, HIGH] as Zone["box"] },
    { name: `${r.name} East`, box: [r.x + 600, 0, r.x + 1200, HIGH] as Zone["box"] },
  ] : [{ name: r.name, box: [r.x, 0, r.x + r.wide, HIGH] as Zone["box"] }])),
];
export const zoneAt = (x: number, y: number) => Math.max(0, ZONES.findIndex((z) => x >= z.box[0] && x < z.box[2] && y >= z.box[1] && y < z.box[3]));

/** The ways out, each marked just inside its zone. `dir` points towards the next zone. */
export const EXITS: { x: number; y: number; dir: "left" | "right" | "up" | "down"; to: number }[] = [
  ...[247, 1008].flatMap((y) => [2000, 2600, 3200, ...REGIONS.slice(1).filter((r) => r.wide > 600).map((r) => r.x + 600)].flatMap((x) => [
    { x: x - 22, y, dir: "right" as const, to: zoneAt(x, y) },
    { x: x + 22, y, dir: "left" as const, to: zoneAt(x - 1, y) },
  ])),
  ...[[420, 486], [1140, 486], [1622, 486], [420, 880], [1080, 880], [1622, 880]].flatMap(([x, y]) => [
    { x, y: y - 14, dir: "down" as const, to: zoneAt(x, y) },
    { x, y: y + 22, dir: "up" as const, to: zoneAt(x, y - 1) },
  ]),
];
