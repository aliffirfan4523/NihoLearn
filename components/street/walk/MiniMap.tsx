import type { RefObject } from "react";
import type { WalkHouse } from "@/components/street/walk/houses";
import type { AreaId } from "@/lib/street/shops";
import { GATE_X, MAPS, STALL_X, STREET, TAMA_X } from "@/lib/street/street-map";
import { isTown, TOWNS, type PlaceId, type TownMap } from "@/lib/street/town";
import { groundAt } from "@/lib/street/walk";

/** One pixel of the map, in scene units. */
const P = 4;
const TOP = -44;
const BOTTOM = 96;
const snap = (n: number) => Math.round(n / P) * P;

/** The most of a place that the map shows at once. In a longer one it moves along with Tama. */
export const MAP_WIDTH = 700;
export const mapLeft = (width: number, x: number) => Math.max(0, Math.min(width - MAP_WIDTH, snap(x - MAP_WIDTH / 2)));

const FACE = [
  ".c.......c.",
  "coc.....cdc",
  "coocccccddc",
  "coowwwwwddc",
  "cwwwwwwwwwc",
  "cwewwwwwewc",
  "cwwwwpwwwwc",
  ".cwwwwwwwc.",
  "..ccccccc..",
];
const FACE_COLOURS = { c: "#4B2A20", o: "#FF7F5C", d: "#8A5A44", w: "#FFFFFF", p: "#F291A8", e: "#4B2A20" };
const squares = (key: string) => FACE.flatMap((row, y) => [...row].map((c, x) => (c === key ? `M${(x - 5.5) * P} ${(y - 19) * P}h${P}v${P}h-${P}z` : ""))).join("");
const SHAPES = Object.fromEntries(Object.keys(FACE_COLOURS).map((key) => [key, squares(key)])) as Record<keyof typeof FACE_COLOURS, string>;

const WALLS = { open: ["#FFF3DC", "#FFB938", "#C97F1E"], next: ["#FFF3DC", "#FF7F5C", "#D9553A"], later: ["#EFE6FF", "#A98BEB", "#A98BEB"] };

/** The station at either end of the line. */
function Station({ x, y }: { x: number; y: number }) {
  return (
    <>
      <path fill="#FFF3DC" d={`M${x - 20} ${y - 20}h40v20h-40z`} />
      <path fill="#FF7F5C" d={`M${x - 24} ${y - 28}h48v8h-48zM${x - 12} ${y - 32}h24v4h-24z`} />
      <path fill="#7657B8" d={`M${x - 8} ${y - 16}h16v16h-16z`} />
    </>
  );
}

/** Roof, wall and height of each place in the town. */
const PLACE_LOOKS: Record<PlaceId, [string, string, number, number]> = {
  clothes: ["#F291A8", "#FFFFFF", 24, 24], konbini: ["#A98BEB", "#FFFFFF", 36, 20], school: ["#C08A5A", "#FFF3DC", 48, 32],
  library: ["#FFF3DC", "#C9765A", 44, 24], post: ["#D63A4F", "#FFFFFF", 32, 24], hospital: ["#DCCEFC", "#FFFFFF", 48, 32], bakery: ["#7A4B3A", "#FFE6C4", 24, 24],
  aquarium: ["#4F7BD9", "#9DB9F2", 44, 28], souvenir: ["#7657B8", "#D9A875", 28, 20], shrine: ["#857A80", "#FFF3DC", 40, 24], onsen: ["#857A80", "#FFF3DC", 40, 24], beach: ["#F3D49A", "#CDEBFA", 32, 16],
  supermarket: ["#FF7F5C", "#FFF3DC", 44, 24], police: ["#4F7BD9", "#FFFFFF", 20, 20], ramen: ["#D63A4F", "#C08A5A", 24, 20],
};

function TownPlaces({ town: { ground, stationX, places, sights } }: { town: TownMap }) {
  return (
    <>
      <Station x={snap(stationX)} y={groundAt(ground, stationX)} />
      {sights.map(({ art, x }) => <path key={art} fill="#7657B8" d={`M${snap(x) - 4} ${groundAt(ground, x) - 12}h8v12h-8z`} />)}
      {places.map(({ id, x }) => {
        const [roof, wall, width, height] = PLACE_LOOKS[id];
        const [left, foot] = [snap(x - width / 2), groundAt(ground, x)];
        return (
          <g key={id}>
            <path fill={wall} d={`M${left} ${foot - height}h${width}v${height}h-${width}z`} />
            <path fill={roof} d={`M${left - 4} ${foot - height - 4}h${width + 8}v8h-${width + 8}z`} />
          </g>
        );
      })}
    </>
  );
}

/** The whole street or town, small, always by day: gold roofs are open, the coral one is next. Decorative; the list of houses says the same. */
export function MiniMap({ area, houses, inside, colours, tama, goal, walkTo }: {
  area: AreaId;
  houses: WalkHouse[];
  /** Where Tama is while she is in a house. */
  inside: number | null;
  /** The face of the cat on the map. Left out, it is Tama's. */
  colours?: typeof FACE_COLOURS | null;
  tama: RefObject<SVGGElement | null>;
  /** Where the job leads next. */
  goal: number | null;
  walkTo: (x: number) => void;
}) {
  const town = isTown(area) ? TOWNS[area] : null;
  const map = isTown(area) ? null : MAPS[area];
  const ground = map?.ground ?? town!.ground;
  const { width: W, steps } = ground;
  const seen = Math.min(W, MAP_WIDTH);
  const beach = area === "seaside";
  const next = houses.find((h) => h.street === area && !h.open)?.id;
  const gate = groundAt(STREET, GATE_X);
  const stall = groundAt(STREET, STALL_X);
  return (
    <svg
      aria-hidden
      data-map
      viewBox={`${mapLeft(W, inside ?? 0)} ${TOP} ${seen} ${BOTTOM - TOP}`}
      shapeRendering="crispEdges"
      className={`px block w-[158px] bg-[#CDEBFA] lg:w-[316px] ${inside === null ? "cursor-pointer" : ""}`}
      onClick={(event) => {
        if (inside !== null) return;
        // offsetX is in the map's own pixels, also when the picture is drawn turned.
        walkTo(event.currentTarget.viewBox.baseVal.x + (event.nativeEvent.offsetX / event.currentTarget.clientWidth) * seen);
      }}
    >
      <g className="pointer-events-none">
        <path fill="#FFFFFF" d="M88 -20h48v8h-48zM100 -28h24v8h-24zM340 -28h56v8h-56zM356 -36h24v8h-24zM540 -16h48v8h-48zM552 -24h20v8h-20zM780 -20h48v8h-48zM792 -28h24v8h-24zM1000 -16h56v8h-56zM1016 -24h24v8h-24zM1220 -20h48v8h-48zM1232 -28h24v8h-24z" />
        {beach && <path fill="#4F7BD9" d={`M0 40h${W}v40H0z`} />}
        <path fill={beach ? "#D9A875" : "#C08A5A"} d={steps.map(({ from, y }, i) => `M${from} ${y}H${steps[i + 1]?.from ?? W}V${BOTTOM}H${from}z`).join("")} />
        <path fill={beach ? "#FFE9B8" : "#FFC2CF"} d={steps.map(({ from, y }, i) => `M${from} ${y}H${steps[i + 1]?.from ?? W}v8H${from}z`).join("")} />
        {!map ? <TownPlaces town={town!} /> : <>
        {area === "street" && <>
          <path fill="#D63A4F" d={`M${GATE_X - 24} ${gate - 36}h48v8h-48zM${GATE_X - 16} ${gate - 24}h32v4h-32zM${GATE_X - 16} ${gate - 28}h8v28h-8zM${GATE_X + 8} ${gate - 28}h8v28h-8z`} />
          <path fill="#FFFFFF" d={`M${snap(TAMA_X) - 12} ${gate - 24}h24v24h-24z`} />
          <path fill="#FF7F5C" d={`M${snap(TAMA_X) - 16} ${gate - 28}h16v8h-16zM${snap(TAMA_X) - 16} ${gate - 36}h8v8h-8z`} />
          <path fill="#4B2A20" d={`M${snap(TAMA_X)} ${gate - 28}h16v8h-16zM${snap(TAMA_X) + 8} ${gate - 36}h8v8h-8zM${snap(TAMA_X) - 4} ${gate - 12}h8v12h-8z`} />
        </>}
        {map.houses.map((house) => {
          const { id, y } = house;
          const x = snap(house.x);
          const [wall, roof, door] = WALLS[houses.find((h) => h.id === id)!.open ? "open" : id === next ? "next" : "later"];
          return (
            <g key={id}>
              <path fill={wall} d={`M${x - 16} ${y - 20}h32v20h-32z`} />
              <path fill={roof} d={`M${x - 8} ${y - 36}h16v4h4v4h8v8h-40v-8h8v-4h4z`} />
              <path fill={door} d={`M${x - 4} ${y - 12}h8v12h-8z`} />
            </g>
          );
        })}
        {area === "street" && <>
        <path fill="#FFFFFF" d={`M${snap(STALL_X) - 20} ${stall - 28}h40v28h-40z`} />
        <path fill="#FF7F5C" d={[-20, -4, 12].map((x) => `M${snap(STALL_X) + x} ${stall - 28}h8v12h-8z`).join("")} />
        </>}
        {map.boardX && <path fill="#7657B8" d={`M${snap(map.boardX) - 16} ${groundAt(ground, map.boardX) - 24}h32v16h-32zM${snap(map.boardX) - 4} ${groundAt(ground, map.boardX) - 8}h8v8h-8z`} />}
        <Station x={snap(map.stationX)} y={groundAt(ground, map.stationX)} />
        </>}
        {goal !== null && <g data-goal={snap(goal)} transform={`translate(${snap(goal)} 0)`}><path className="walk-mark" fill="#7657B8" d="M-12 -44h24v12h-4v4h-4v4h-8v-4h-4v-4h-4z" /></g>}
        <g ref={inside === null ? tama : undefined} transform={inside === null ? undefined : `translate(${snap(inside)} ${groundAt(ground, inside)})`}>
          {Object.entries(SHAPES).map(([key, d]) => <path key={key} fill={(colours ?? FACE_COLOURS)[key as keyof typeof FACE_COLOURS]} d={d} />)}
        </g>
      </g>
    </svg>
  );
}
