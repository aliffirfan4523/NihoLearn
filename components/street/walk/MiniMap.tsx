import type { RefObject } from "react";
import type { WalkHouse } from "@/components/street/walk/houses";
import { GATE_X, HOUSES, STALL_X, STREET } from "@/lib/street/street-map";
import { groundAt } from "@/lib/street/walk";

/** One pixel of the map, in scene units. */
const P = 4;
const TOP = -44;
const BOTTOM = 96;
const { width: W, steps } = STREET;
const snap = (n: number) => Math.round(n / P) * P;

const FACE = [
  ".c.......c.",
  "coc.....cdc",
  "coocccccddc",
  "coowwwwwddc",
  "cwwwwwwwwwc",
  "cwcwwwwwcwc",
  "cwwwwpwwwwc",
  ".cwwwwwwwc.",
  "..ccccccc..",
];
const FACE_COLOURS = { c: "#4B2A20", o: "#FF7F5C", d: "#8A5A44", w: "#FFFFFF", p: "#F291A8" };
const face = Object.entries(FACE_COLOURS).map(([key, fill]) => ({
  fill,
  d: FACE.flatMap((row, y) => [...row].map((c, x) => (c === key ? `M${(x - 5.5) * P} ${(y - 19) * P}h${P}v${P}h-${P}z` : ""))).join(""),
}));

const WALLS = { open: ["#FFF3DC", "#FFB938", "#C97F1E"], next: ["#FFF3DC", "#FF7F5C", "#D9553A"], later: ["#EFE6FF", "#A98BEB", "#A98BEB"] };

/** The whole street, small, always by day: gold roofs are open, the coral one is next. Decorative; the list of houses says the same. */
export function MiniMap({ houses, inside, tama, goal, walkTo }: {
  houses: WalkHouse[];
  /** Where Tama is while she is in a house. */
  inside: number | null;
  tama: RefObject<SVGGElement | null>;
  /** Where the job leads next. */
  goal: number | null;
  walkTo: (x: number) => void;
}) {
  const next = houses.find((h) => !h.open)?.id;
  const gate = groundAt(STREET, GATE_X);
  const stall = groundAt(STREET, STALL_X);
  return (
    <svg
      aria-hidden
      data-map
      viewBox={`0 ${TOP} ${W} ${BOTTOM - TOP}`}
      shapeRendering="crispEdges"
      className={`px block w-[158px] bg-[#CDEBFA] lg:w-[316px] ${inside === null ? "cursor-pointer" : ""}`}
      onClick={(event) => {
        if (inside !== null) return;
        // offsetX is in the map's own pixels, also when the picture is drawn turned.
        walkTo((event.nativeEvent.offsetX / event.currentTarget.clientWidth) * W);
      }}
    >
      <g className="pointer-events-none">
        <path fill="#FFFFFF" d="M88 -20h48v8h-48zM100 -28h24v8h-24zM340 -28h56v8h-56zM356 -36h24v8h-24zM540 -16h48v8h-48zM552 -24h20v8h-20z" />
        <path fill="#C08A5A" d={steps.map(({ from, y }, i) => `M${from} ${y}H${steps[i + 1]?.from ?? W}V${BOTTOM}H${from}z`).join("")} />
        <path fill="#FFC2CF" d={steps.map(({ from, y }, i) => `M${from} ${y}H${steps[i + 1]?.from ?? W}v8H${from}z`).join("")} />
        <path fill="#D63A4F" d={`M${GATE_X - 24} ${gate - 36}h48v8h-48zM${GATE_X - 16} ${gate - 24}h32v4h-32zM${GATE_X - 16} ${gate - 28}h8v28h-8zM${GATE_X + 8} ${gate - 28}h8v28h-8z`} />
        {HOUSES.map((house) => {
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
        <path fill="#FFFFFF" d={`M${snap(STALL_X) - 20} ${stall - 28}h40v28h-40z`} />
        <path fill="#FF7F5C" d={[-20, -4, 12].map((x) => `M${snap(STALL_X) + x} ${stall - 28}h8v12h-8z`).join("")} />
        {goal !== null && <path data-goal className="walk-mark" fill="#7657B8" d={`M${snap(goal) - 12} -44h24v12h-4v4h-4v4h-8v-4h-4v-4h-4z`} />}
        <g ref={inside === null ? tama : undefined} transform={inside === null ? undefined : `translate(${snap(inside)} ${groundAt(STREET, inside)})`}>
          {face.map(({ fill, d }) => <path key={fill} fill={fill} d={d} />)}
        </g>
      </g>
    </svg>
  );
}
