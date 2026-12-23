import "@/components/street/street.css";
import { Prop } from "@/components/street/Pixels";
import { ShopDrawing } from "@/components/street/ShopDrawing";
import { Ledges, Soil, Structure } from "@/components/street/walk/pieces";
import { UNBUILT_EDGE } from "@/lib/street/pixels";
import type { ShopProgress } from "@/lib/street/progress";
import { gamesStall, letterBoard } from "@/lib/street/room-art";
import { cloud, fuji, postbox, sun, torii, train, tree, vending, type TreeKind } from "@/lib/street/scenery";
import type { AreaId, StreetId } from "@/lib/street/shops";
import { BASE, DEPTH, GATE_X, HOUSES, MAPS, STALL_X, STATION_X, STREET, TAMA_X, VIEW } from "@/lib/street/street-map";
import { tamaHouse } from "@/lib/street/tama-house-art";
import { TOWNS } from "@/lib/street/town";
import { pagoda, powerPole, sail, stoneLantern, streetLamp } from "@/lib/street/town-art";
import { groundAt, type Ground } from "@/lib/street/walk";

const TREES: TreeKind[] = ["blossom", "ginkgo", "blossom", "maple", "wisteria"];
const { width: W, ledges } = STREET;
/** What lies behind reaches as far as the longest place needs. */
const FAR = Math.max(W, TOWNS.town.ground.width, MAPS.katakana.ground.width, MAPS.kanji.ground.width);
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
      <g className="sky-sun"><Prop picture={sun()} x={146} foot={40} /></g>
      <Prop picture={fuji()} x={72} foot={66} scale={1.1} />
    </svg>
  );
}

/** Tall buildings with some windows lit, all along the back. */
function City() {
  const blocks = Array.from({ length: Math.ceil(FAR / 17) }, (_, i) => ({ x: i * 17 - 3, width: 11 + ((i * 7) % 5), top: 34 + ((i * 11) % 6) * 3 }));
  return (
    <>
      <path fill="var(--scene-far)" d={blocks.map(({ x, width, top }) => `M${x} ${top}h${width}V72h-${width}z`).join("")} />
      <path fill="var(--scene-hill)" d={blocks.map(({ x, width, top }) => `M${x + 5} ${top + 13}h${width}V72h-${width}z`).join("")} />
      <path fill="#FFD98A" d={blocks.flatMap(({ x, top }, i) => [0, 1, 2, 3].flatMap((row) => [0, 1].flatMap((column) => ((i + row * 2 + column) % 3 ? [] : [`M${x + 2 + column * 4} ${top + 3 + row * 4}h2v2h-2z`])))).join("")} />
    </>
  );
}

/** The open sea up to the horizon, with boats on it. It goes on behind the beach. */
function Sea() {
  return (
    <>
      <path fill="var(--scene-sea)" d={`M-36 50h${FAR + 36}v${DEPTH - 50}h-${FAR + 36}z`} />
      <path fill="var(--scene-sea-2)" d={`M-36 58h${FAR + 36}v${DEPTH - 58}h-${FAR + 36}z`} />
      <path fill="var(--scene-far)" d={[40, 260, 470, 690, 900, 1110].map((x) => `M${x} 50h46v-3h-6v-3h-8v-3h-14v3h-8v3h-10z`).join("")} />
      <path className="sea-waves" fill="var(--scene-foam)" d={across(FAR / 14, (i) => `M${i * 14 - 6} ${53 + ((i * 7) % 5) * 4}h${3 + (i % 3) * 2}v.7h-${3 + (i % 3) * 2}z`)} />
      {[18, 118, 206, 330, 420, 560, 700, 840].map((x, i) => <g key={x} className="street-cloud" style={{ animationDelay: `${-i * 7}s` }}><Prop picture={sail()} x={x} foot={i % 2 ? 57 : 64} scale={i % 2 ? 0.5 : 0.8} /></g>)}
    </>
  );
}

/** Clouds, the train and what lies behind the street: they go by more slowly. */
export function StreetDistance({ behind = "street" }: { behind?: AreaId }) {
  return (
    <svg aria-hidden viewBox={`0 0 ${FAR} ${DEPTH}`} style={{ ...frame, overflow: "visible", width: `calc(var(--u) * ${FAR})` }}>
      <g className="street-day">
        {Array.from({ length: Math.ceil(FAR / 64) }, (_, i) => (
          <g key={i} className="street-cloud" style={{ animationDelay: `${-i * 5}s` }}><Prop picture={cloud()} x={6 + i * 64} foot={i % 2 ? 14 : 25} /></g>
        ))}
      </g>
      {behind === "seaside" ? <Sea /> : <>
      <g className="town-train" style={{ "--track": `${FAR * 0.7}px` } as React.CSSProperties}><Prop picture={train()} x={-84} foot={58} /></g>
      <g transform="translate(-36 0)">
        <path fill="var(--scene-kerb)" d="M0 57h36v1h-36zM6 61h3v31h-3zM24 61h3v31h-3z" />
        <path fill="var(--scene-far)" d="M0 58h36v3h-36z" />
        <path fill="var(--scene-hill)" d="M0 64h12v78h-12zM12 62h12v80h-12zM24 66h12v76h-12z" />
      </g>
      <path fill="var(--scene-kerb)" d={`M0 57h${FAR}v1h-${FAR}z` + across(FAR / 18, (i) => `M${6 + i * 18} 61h3v31h-3z`)} />
      <path fill="var(--scene-far)" d={`M0 58h${FAR}v3h-${FAR}z`} />
      <path fill="var(--scene-hill)" d={across(FAR / 12, (i) => `M${i * 12} ${62 + ((i * 5) % 4) * 2}h12v80h-12z`)} />
      {behind === "katakana" && <City />}
      {behind === "kanji" && [70, 215, 360, 520, 680].map((x) => <Prop key={x} picture={pagoda()} x={x} foot={70} />)}
      {behind !== "katakana" && Array.from({ length: Math.ceil(FAR / 30) }, (_, i) => <Prop key={i} picture={tree(TREES[(i * 2) % 5])} x={i * 30 - 4} foot={70} scale={0.72} />)}
      </>}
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
      <Houses street="street" shops={shops} />
      <Prop picture={gamesStall()} x={STALL_X - 15} foot={floor(STALL_X)} />
      <Structure id="station" x={STATION_X} foot={floor(STATION_X)} sign="えき" />
      <Ledges ledges={ledges} />
      <Machines street="street" />
      <Soil ground={STREET} />
      <g transform={`translate(${-BEFORE} 0)`}><Soil ground={before} /></g>
    </svg>
  );
}

/** The houses of one street, coloured as far as they are built. */
function Houses({ street, shops }: { street: StreetId; shops: ShopProgress[] }) {
  return MAPS[street].houses.map(({ id, x, y }) => {
    const progress = shops.find((s) => s.shop.id === id)!;
    return <g key={id} transform={`translate(${x - 12} ${y - 27})`} shapeRendering="auto"><g data-shop={id}><ShopDrawing progress={progress} />{progress.written === 0 && <path fill={UNBUILT_EDGE} d="M8 27v-7h8v7h-1v-6h-2.6v6h-.8v-6h-2.6v6z" />}</g></g>;
  });
}

function Machines({ street }: { street: StreetId }) {
  const { houses, ground } = MAPS[street];
  return houses.flatMap(({ x }, i) => (i % 2 ? [] : [<Prop key={x} picture={i % 4 ? vending() : postbox()} x={x + 14} foot={groundAt(ground, x + 19)} scale={0.75} />]));
}

/** A street further down the line: its station, the letter board and its houses. */
export function FarStreetWorld({ street, shops }: { street: Exclude<StreetId, "street">; shops: ShopProgress[] }) {
  const { houses, ground, stationX, boardX } = MAPS[street];
  const { width } = ground;
  const floor = (x: number) => groundAt(ground, Math.max(0, Math.min(width, x)));
  const kinds: TreeKind[] = street === "kanji" ? ["maple", "blossom", "wisteria"] : ["ginkgo", "blossom"];
  // Lamps and lanterns stand in the gaps that have no machine.
  const gaps = houses.filter((_, i) => i % 2 === 1).map(({ x }) => x + 17);
  return (
    <svg aria-hidden viewBox={`0 0 ${width} ${DEPTH}`} style={{ ...frame, width: `calc(var(--u) * ${width})` }}>
      {houses.map(({ x }, i) => <Prop key={x} picture={tree(kinds[i % kinds.length])} x={x + 12} foot={floor(x + 19)} scale={i % 2 ? 0.8 : 0.95} />)}
      {[-6, 22, width - 34, width - 18].map((x, i) => <Prop key={x} picture={tree(kinds[i % kinds.length])} x={x} foot={floor(x + 12)} scale={i % 2 ? 0.9 : 1.1} />)}
      {street === "katakana" && houses.filter((_, i) => i % 3 === 2).map(({ x }) => <Prop key={x} picture={powerPole()} x={x + 13} foot={floor(x + 22)} />)}
      <Structure id="station" x={stationX} foot={floor(stationX)} sign="えき" />
      <Prop picture={letterBoard()} x={boardX! - 15} foot={floor(boardX!)} />
      <Houses street={street} shops={shops} />
      {gaps.map((x) => <Prop key={x} picture={street === "kanji" ? stoneLantern() : streetLamp()} x={x - 5} foot={floor(x)} />)}
      <Ledges ledges={ground.ledges} />
      <Machines street={street} />
      <Soil ground={ground} />
    </svg>
  );
}
