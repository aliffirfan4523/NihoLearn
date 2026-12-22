import { Prop } from "@/components/street/Pixels";
import { SoilBlocks } from "@/components/street/walk/SoilBlocks";
import { crate } from "@/lib/street/room-art";
import { lantern } from "@/lib/street/scenery";
import { BLOCK, DEPTH, type LedgeKind } from "@/lib/street/street-map";
import type { PlaceId } from "@/lib/street/town";
import { building } from "@/lib/street/town-art";
import { groundAt, type Ground, type Ledge } from "@/lib/street/walk";

/** What the street and the town are both made of. */

const across = (count: number, draw: (i: number) => string) => Array.from({ length: Math.ceil(count) }, (_, i) => draw(i)).join("");

/** A building with its name painted on. */
export function Structure({ id, x, foot, sign }: { id: PlaceId | "station"; x: number; foot: number; sign: string }) {
  const { picture, sign: board } = building(id);
  return (
    <g data-place={id} transform={`translate(${x - picture.width / 2} ${foot - picture.height})`}>
      <Prop picture={picture} x={0} foot={picture.height} />
      <text x={board.x + board.width / 2} y={board.y + board.height / 2} dy=".36em" textAnchor="middle" fill={board.ink} fontSize={Math.min(board.height * 0.96, (board.width / [...sign].length) * 0.96)} className="font-sans font-black" shapeRendering="auto">{sign}</text>
    </g>
  );
}

export function Ledges({ ledges }: { ledges: (Ledge & { kind: LedgeKind })[] }) {
  return ledges.map(({ kind, x, y, width }) => {
    if (kind === "crate") return <Prop key={x} picture={crate()} x={x} foot={y + 8} scale={0.89} />;
    if (kind === "roof") return null;
    return (
      <g key={x}>
        <path fill="var(--edge)" d={`M${x} ${y}h${width}v3h-${width}z`} />
        <path fill="#C08A5A" d={`M${x + 0.7} ${y + 0.7}h${width - 1.4}v1.6h-${width - 1.4}z`} />
        <Prop picture={lantern()} x={x + width / 2 - 3.5} foot={y + 13} scale={0.5} className="town-sway" />
      </g>
    );
  });
}

/** Blocks of earth under a pink fallen-petal top, cut open like the side of a hill. */
export function Soil({ ground }: { ground: Ground }) {
  const { width, steps } = ground;
  const surface = steps.map(({ from, y }, i) => ({ from, y, to: steps[i + 1]?.from ?? width }));
  return (
    <>
      <path fill="var(--soil)" d={surface.map(({ from, to, y }) => `M${from} ${y}H${to}V${DEPTH}H${from}z`).join("")} />
      <SoilBlocks width={width} height={DEPTH} surface={(x) => groundAt(ground, x) + BLOCK} />
      <path fill="var(--turf)" d={surface.map(({ from, to, y }) => `M${from} ${y}H${to}v2H${from}z` + across((to - from) / 6, (i) => (from + i * 6 + 2 <= to ? `M${from + i * 6} ${y + 2}h2v${1 + (i % 2)}h-2z` : ""))).join("")} />
      <path fill="var(--turf-2)" d={surface.map(({ from, to, y }) => across((to - from) / 9, (i) => (from + i * 9 + 5 <= to ? `M${from + i * 9 + 3} ${y + 1}h2v1h-2z` : ""))).join("")} />
      <path fill="var(--edge)" d={surface.map(({ from, to, y }, i) => {
        const next = surface[i + 1];
        const wall = next ? `M${to - 0.35} ${Math.min(y, next.y)}h.7V${Math.max(y, next.y) + 0.7}h-.7z` : "";
        return `M${from} ${y}H${to}v.7H${from}z${wall}`;
      }).join("")} />
    </>
  );
}
