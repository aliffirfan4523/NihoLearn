import type { RefObject } from "react";
import type { WalkHouse } from "@/components/street/walk/houses";
import { GATE_X, HOUSES, STALL_X, STREET } from "@/lib/street/street-map";
import { groundAt } from "@/lib/street/walk";

const TOP = -40;
const BOTTOM = 106;
const { width: W, steps } = STREET;

/** The whole street, small: coloured houses are open, the coral one is next. Decorative; the list under the street says the same. */
export function MiniMap({ houses, inside, tama, walkTo }: {
  houses: WalkHouse[];
  /** Where Tama is while she is in a house. */
  inside: number | null;
  tama: RefObject<SVGGElement | null>;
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
      className={`px block w-[150px] bg-[var(--scene-sky-3)] lg:w-[260px] ${inside === null ? "cursor-pointer" : ""}`}
      onClick={(event) => {
        if (inside !== null) return;
        // offsetX is in the map's own pixels, also when the picture is drawn turned.
        walkTo((event.nativeEvent.offsetX / event.currentTarget.clientWidth) * W);
      }}
    >
      <g className="pointer-events-none">
        <path fill="var(--soil)" d={steps.map(({ from, y }, i) => `M${from} ${y}H${steps[i + 1]?.from ?? W}V${BOTTOM}H${from}z`).join("")} />
        <path fill="var(--turf)" d={steps.map(({ from, y }, i) => `M${from} ${y}H${steps[i + 1]?.from ?? W}v4H${from}z`).join("")} />
        <path fill="#D63A4F" d={`M${GATE_X - 16} ${gate - 26}h32v7h-5v19h-6v-19h-10v19h-6v-19h-5z`} />
        {HOUSES.map(({ id, x, y }) => {
          const open = houses.find((h) => h.id === id)!.open;
          return (
            <g key={id}>
              <path fill="var(--edge)" d={`M${x - 15} ${y - 17}h4v-6h6v-5h10v5h6v6h4v17h-30z`} />
              <path fill={open ? "#FFF3DC" : id === next ? "var(--start)" : "var(--street-unbuilt)"} d={`M${x - 10} ${y - 14}h20v14h-20z`} />
              {open && <path fill="#FFB938" d={`M${x - 10} ${y - 20}h20v6h-20z`} />}
            </g>
          );
        })}
        <path fill="var(--edge)" d={`M${STALL_X - 17} ${stall - 28}h34v28h-34z`} />
        <path fill="#A98BEB" d={`M${STALL_X - 12} ${stall - 23}h24v23h-24z`} />
        <g ref={inside === null ? tama : undefined} transform={inside === null ? undefined : `translate(${inside} ${groundAt(STREET, inside)})`}>
          <path fill="var(--edge)" d="M-24 -92h48v36h-9v9h-8v9h-14v-9h-8v-9h-9z" />
          <path fill="var(--gold)" d="M-15 -83h30v18h-30z" />
        </g>
      </g>
    </svg>
  );
}
