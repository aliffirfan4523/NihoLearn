// The town is cut into zones. Only the zone Tama is in is on screen; walking off its edge goes to the next one.
export interface Zone { name: string; ja: string; box: [number, number, number, number] }
export const ZONES: Zone[] = [
  { name: "Old Town and Park", ja: "ふるい まち", box: [0, 0, 2000, 486] },
  { name: "Main Streets", ja: "おおどおり", box: [0, 486, 2000, 880] },
  { name: "Market and Seaside", ja: "いちば と うみ", box: [0, 880, 2000, 1320] },
  { name: "Kitten and Bell Town", ja: "こねこ と すずね", box: [2000, 0, 2600, 1320] },
  { name: "Canal and Hot Springs", ja: "かわ と おんせん", box: [2600, 0, 3200, 1320] },
  { name: "Gate Hill and Cat Bay", ja: "おか と はま", box: [3200, 0, 3800, 1320] },
];
export const zoneAt = (x: number, y: number) => Math.max(0, ZONES.findIndex((z) => x >= z.box[0] && x < z.box[2] && y >= z.box[1] && y < z.box[3]));

/** The ways out, each marked just inside its zone. `dir` points towards the next zone. */
export const EXITS: { x: number; y: number; dir: "left" | "right" | "up" | "down"; to: number }[] = [
  ...[247, 1008].flatMap((y) => [2000, 2600, 3200].flatMap((x) => {
    const west = zoneAt(x - 1, y), east = zoneAt(x, y);
    return [{ x: x - 22, y, dir: "right" as const, to: east }, { x: x + 22, y, dir: "left" as const, to: west }];
  })),
  ...[[420, 486], [1140, 486], [1622, 486], [420, 880], [1080, 880], [1622, 880]].flatMap(([x, y]) => [
    { x, y: y - 14, dir: "down" as const, to: zoneAt(x, y) },
    { x, y: y + 22, dir: "up" as const, to: zoneAt(x, y - 1) },
  ]),
];
