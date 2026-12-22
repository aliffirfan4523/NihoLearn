import "@/components/street/street.css";
import { Prop } from "@/components/street/Pixels";
import { ShopDrawing } from "@/components/street/ShopDrawing";
import { Ledges, Soil, Structure } from "@/components/street/walk/pieces";
import { UNBUILT_EDGE } from "@/lib/street/pixels";
import type { ShopProgress } from "@/lib/street/progress";
import { gamesStall } from "@/lib/street/room-art";
import { cloud, fuji, postbox, sun, torii, train, tree, vending, type TreeKind } from "@/lib/street/scenery";
import { DEPTH, BASE, GATE_X, HOUSES, STALL_X, STATION_X, STREET, TAMA_X, VIEW } from "@/lib/street/street-map";
import { tamaHouse } from "@/lib/street/tama-house-art";
import { groundAt, type Ground } from "@/lib/street/walk";

const TREES: TreeKind[] = ["blossom", "ginkgo", "blossom", "maple", "wisteria"];
const { width: W, ledges } = STREET;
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
    <svg aria-hidden viewBox={`0 0 ${W} ${DEPTH}`} style={{ ...frame, overflow: "visible", width: `calc(var(--u) * ${W})` }}>
      <g className="street-day">
        {Array.from({ length: Math.ceil(W / 64) }, (_, i) => (
          <g key={i} className="street-cloud" style={{ animationDelay: `${-i * 5}s` }}><Prop picture={cloud()} x={6 + i * 64} foot={i % 2 ? 14 : 25} /></g>
        ))}
      </g>
      <g className="town-train" style={{ "--track": `${W * 0.7}px` } as React.CSSProperties}><Prop picture={train()} x={-84} foot={58} /></g>
      <g transform="translate(-36 0)">
        <path fill="var(--scene-kerb)" d="M0 57h36v1h-36zM6 61h3v31h-3zM24 61h3v31h-3z" />
        <path fill="var(--scene-far)" d="M0 58h36v3h-36z" />
        <path fill="var(--scene-hill)" d="M0 64h12v78h-12zM12 62h12v80h-12zM24 66h12v76h-12z" />
      </g>
      <path fill="var(--scene-kerb)" d={`M0 57h${W}v1h-${W}z` + across(W / 18, (i) => `M${6 + i * 18} 61h3v31h-3z`)} />
      <path fill="var(--scene-far)" d={`M0 58h${W}v3h-${W}z`} />
      <path fill="var(--scene-hill)" d={across(W / 12, (i) => `M${i * 12} ${62 + ((i * 5) % 4) * 2}h12v80h-12z`)} />
      {Array.from({ length: Math.ceil(W / 30) }, (_, i) => <Prop key={i} picture={tree(TREES[(i * 2) % 5])} x={i * 30 - 4} foot={70} scale={0.72} />)}
    </svg>
  );
}

/** The strip of ground left of the street that a phone player sees, so that the joystick stands on it and not on Tama's door. */
const BEFORE = 60;
const before: Ground = { width: BEFORE, steps: [{ from: 0, y: BASE }], ledges: [] };

/** The ground, the ten houses and everything Tama can stand on. */
export function StreetWorld({ shops }: { shops: ShopProgress[] }) {
  const floor = (x: number) => groundAt(STREET, x);
  return (
    <svg aria-hidden viewBox={`0 0 ${W} ${DEPTH}`} style={{ ...frame, overflow: "visible", width: `calc(var(--u) * ${W})` }}>
      {HOUSES.map(({ x }, i) => <Prop key={x} picture={tree(TREES[i % 5])} x={x + 12} foot={floor(x + 19)} scale={i % 2 ? 1.1 : 0.95} />)}
      <Prop picture={tree("blossom")} x={-8} foot={floor(0)} scale={1.1} />
      <Prop picture={tree("ginkgo")} x={16} foot={floor(20)} scale={0.9} />
      <Prop picture={tree("wisteria")} x={W - 36} foot={floor(W)} scale={0.9} />
      <Prop picture={tree("maple")} x={W - 20} foot={floor(W)} scale={1.1} />
      <Prop picture={tree("maple")} x={-48} foot={BASE} scale={1.1} />
      <g data-tama-house transform={`translate(${TAMA_X - 15} ${BASE - 31})`}>
        <Prop picture={tamaHouse()} x={0} foot={31} />
        <text x={15} y={15} dy=".36em" textAnchor="middle" fill="#2A1C18" fontSize={4.4} className="font-sans font-black" shapeRendering="auto">たま</text>
      </g>
      <Prop picture={torii()} x={GATE_X - 17} foot={floor(GATE_X)} scale={0.85} />
      {HOUSES.map(({ id, x, y }) => {
        const progress = shops.find((s) => s.shop.id === id)!;
        return <g key={id} transform={`translate(${x - 12} ${y - 27})`} shapeRendering="auto"><g data-shop={id}><ShopDrawing progress={progress} />{progress.written === 0 && <path fill={UNBUILT_EDGE} d="M8 27v-7h8v7h-1v-6h-2.6v6h-.8v-6h-2.6v6z" />}</g></g>;
      })}
      <Prop picture={gamesStall()} x={STALL_X - 15} foot={floor(STALL_X)} />
      <Structure id="station" x={STATION_X} foot={floor(STATION_X)} sign="えき" />
      <Ledges ledges={ledges} />
      {HOUSES.flatMap(({ x }, i) => (i % 4 === 2 ? [<Prop key={x} picture={vending()} x={x + 14} foot={floor(x + 19)} scale={0.75} />] : i % 4 === 0 ? [<Prop key={x} picture={postbox()} x={x + 14} foot={floor(x + 19)} scale={0.75} />] : []))}
      <Soil ground={STREET} />
      <g transform={`translate(${-BEFORE} 0)`}><Soil ground={before} /></g>
    </svg>
  );
}
