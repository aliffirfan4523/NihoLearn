import "@/components/street/street.css";
import { Prop } from "@/components/street/Pixels";
import { ShopDrawing } from "@/components/street/ShopDrawing";
import { SoilBlocks } from "@/components/street/walk/SoilBlocks";
import { UNBUILT_EDGE } from "@/lib/street/pixels";
import type { ShopProgress } from "@/lib/street/progress";
import { crate, gamesStall } from "@/lib/street/room-art";
import { cloud, fuji, lantern, postbox, sun, torii, train, tree, vending, type TreeKind } from "@/lib/street/scenery";
import { BLOCK, DEPTH, GATE_X, HOUSES, STALL_X, STREET, VIEW } from "@/lib/street/street-map";
import { groundAt } from "@/lib/street/walk";

const TREES: TreeKind[] = ["blossom", "ginkgo", "blossom", "maple", "wisteria"];
const { width: W, steps, ledges } = STREET;
const across = (count: number, draw: (i: number) => string) => Array.from({ length: Math.ceil(count) }, (_, i) => draw(i)).join("");
const frame = { height: "100%", display: "block", shapeRendering: "crispEdges" } as const;

/** Sky, sun and mountain. It stays put while the street goes by. */
export function StreetSky() {
  const wide = 260;
  return (
    <svg aria-hidden viewBox={`0 0 ${wide} ${VIEW}`} preserveAspectRatio="xMidYMid slice" style={{ ...frame, width: "100%" }}>
      <rect width={wide} height={VIEW} fill="var(--scene-sky-1)" />
      <rect y={18} width={wide} height={VIEW} fill="var(--scene-sky-2)" />
      <rect y={36} width={wide} height={VIEW} fill="var(--scene-sky-3)" />
      <rect y={52} width={wide} height={VIEW} fill="var(--scene-sky-4)" />
      {[[16, 1], [34, 2], [50, 3]].map(([y, i]) => <path key={y} fill={`var(--scene-sky-${i + 1})`} d={across(wide / 4, (k) => `M${k * 4} ${y}h2v2h-2z`)} />)}
      <path className="town-stars" fill="#FFF3DC" d={across(wide / 9, (i) => `M${(i * 37 + 5) % wide} ${(i * 11) % 40 + 2}h1v1h-1z`)} />
      <Prop picture={sun()} x={146} foot={40} />
      <Prop picture={fuji()} x={72} foot={66} scale={1.1} />
    </svg>
  );
}

/** Clouds, the train and the woods: they go by more slowly than the street. */
export function StreetDistance() {
  return (
    <svg aria-hidden viewBox={`0 0 ${W} ${DEPTH}`} style={{ ...frame, width: `calc(var(--u) * ${W})` }}>
      <g className="street-day">
        {Array.from({ length: Math.ceil(W / 64) }, (_, i) => (
          <g key={i} className="street-cloud" style={{ animationDelay: `${-i * 5}s` }}><Prop picture={cloud()} x={6 + i * 64} foot={i % 2 ? 14 : 25} /></g>
        ))}
      </g>
      <g className="town-train" style={{ "--track": `${W * 0.7}px` } as React.CSSProperties}><Prop picture={train()} x={-84} foot={58} /></g>
      <path fill="var(--scene-kerb)" d={`M0 57h${W}v1h-${W}z` + across(W / 18, (i) => `M${6 + i * 18} 61h3v31h-3z`)} />
      <path fill="var(--scene-far)" d={`M0 58h${W}v3h-${W}z`} />
      <path fill="var(--scene-hill)" d={across(W / 12, (i) => `M${i * 12} ${62 + ((i * 5) % 4) * 2}h12v80h-12z`)} />
      {Array.from({ length: Math.ceil(W / 30) }, (_, i) => <Prop key={i} picture={tree(TREES[(i * 2) % 5])} x={i * 30 - 4} foot={70} scale={0.72} />)}
    </svg>
  );
}

/** The ground, the ten houses and everything Tama can stand on. */
export function StreetWorld({ shops }: { shops: ShopProgress[] }) {
  const floor = (x: number) => groundAt(STREET, x);
  return (
    <svg aria-hidden viewBox={`0 0 ${W} ${DEPTH}`} style={{ ...frame, width: `calc(var(--u) * ${W})` }}>
      {HOUSES.map(({ x }, i) => <Prop key={x} picture={tree(TREES[i % 5])} x={x + 12} foot={floor(x + 19)} scale={i % 2 ? 1.1 : 0.95} />)}
      <Prop picture={tree("blossom")} x={-8} foot={floor(0)} scale={1.1} />
      <Prop picture={tree("ginkgo")} x={16} foot={floor(20)} scale={0.9} />
      <Prop picture={tree("wisteria")} x={W - 46} foot={floor(W)} scale={0.9} />
      <Prop picture={tree("maple")} x={W - 24} foot={floor(W)} scale={1.1} />
      <Prop picture={torii()} x={GATE_X - 17} foot={floor(GATE_X)} scale={0.85} />
      {HOUSES.map(({ id, x, y }) => {
        const progress = shops.find((s) => s.shop.id === id)!;
        return <g key={id} transform={`translate(${x - 12} ${y - 27})`} shapeRendering="auto"><g data-shop={id}><ShopDrawing progress={progress} />{progress.written === 0 && <path fill={UNBUILT_EDGE} d="M8 27v-7h8v7h-1v-6h-2.6v6h-.8v-6h-2.6v6z" />}</g></g>;
      })}
      <Prop picture={gamesStall()} x={STALL_X - 15} foot={floor(STALL_X)} />
      {ledges.map(({ kind, x, y, width }) => {
        if (kind === "crate") return <Prop key={x} picture={crate()} x={x} foot={y + 8} scale={0.89} />;
        if (kind === "roof") return null;
        return (
          <g key={x}>
            <path fill="var(--edge)" d={`M${x} ${y}h${width}v3h-${width}z`} />
            <path fill="#C08A5A" d={`M${x + 0.7} ${y + 0.7}h${width - 1.4}v1.6h-${width - 1.4}z`} />
            <Prop picture={lantern()} x={x + width / 2 - 3.5} foot={y + 13} scale={0.5} className="town-sway" />
          </g>
        );
      })}
      {HOUSES.flatMap(({ x }, i) => (i % 4 === 2 ? [<Prop key={x} picture={vending()} x={x + 14} foot={floor(x + 19)} scale={0.75} />] : i % 4 === 0 ? [<Prop key={x} picture={postbox()} x={x + 14} foot={floor(x + 19)} scale={0.75} />] : []))}
      <Soil />
    </svg>
  );
}

/** Blocks of earth under a pink fallen-petal top, cut open like the side of a hill. */
function Soil() {
  const surface = steps.map(({ from, y }, i) => ({ from, y, to: steps[i + 1]?.from ?? W }));
  return (
    <>
      <path fill="var(--soil)" d={surface.map(({ from, to, y }) => `M${from} ${y}H${to}V${DEPTH}H${from}z`).join("")} />
      <SoilBlocks width={W} height={DEPTH} surface={(x) => groundAt(STREET, x) + BLOCK} />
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
