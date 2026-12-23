import "@/components/street/street.css";
import { Prop } from "@/components/street/Pixels";
import { Ledges, Soil, Structure } from "@/components/street/walk/pieces";
import { postbox, tree, vending, type TreeKind } from "@/lib/street/scenery";
import { DEPTH } from "@/lib/street/street-map";
import { CAR_X, TOWNS, type TownMap } from "@/lib/street/town";
import { bossCar, parasol, pine, powerPole, sightArt, stoneLantern, trafficLight } from "@/lib/street/town-art";
import { groundAt } from "@/lib/street/walk";

const TOWN = TOWNS.town.ground;
const { width: W } = TOWN;
const POLES = [22, 112, 224, 300, 386, 484, 584, 698, 846, 984, 1140, 1290];
const TREES: [TreeKind, number][] = [["blossom", -6], ["ginkgo", 28], ["wisteria", 148], ["blossom", 228], ["maple", 292], ["ginkgo", 372], ["blossom", 478], ["maple", 556], ["wisteria", 590], ["ginkgo", 664], ["blossom", 738], ["maple", 826], ["blossom", 890], ["ginkgo", 952], ["wisteria", 990], ["maple", 1075], ["ginkgo", 1145], ["wisteria", 1215], ["blossom", 1300], ["maple", 1360]];

/** The station, the places to go into and what stands between them. */
function Buildings({ town: { ground, stationX, places, sights } }: { town: TownMap }) {
  return (
    <>
      <Structure id="station" x={stationX} foot={groundAt(ground, stationX)} sign="えき" />
      {places.map(({ id, x, sign }) => <Structure key={id} id={id} x={x} foot={groundAt(ground, x)} sign={sign} />)}
      {sights.map(({ art, x }) => <g key={art} data-sight={art}><Prop picture={sightArt(art)} x={x - sightArt(art).width / 2} foot={groundAt(ground, x)} /></g>)}
    </>
  );
}

/** The town at the other end of the line. */
export function TownWorld() {
  const floor = (x: number) => groundAt(TOWN, x);
  return (
    <svg aria-hidden viewBox={`0 0 ${W} ${DEPTH}`} style={{ height: "100%", display: "block", shapeRendering: "crispEdges", width: `calc(var(--u) * ${W})` }}>
      {TREES.map(([kind, x]) => <Prop key={x} picture={tree(kind)} x={x} foot={floor(Math.max(0, x + 12))} scale={0.95} />)}
      {POLES.map((x) => <Prop key={x} picture={powerPole()} x={x - 10} foot={floor(x)} />)}
      {/* Wires hang a little between the poles. */}
      <path fill="none" stroke="#2A1C18" strokeWidth=".5" d={POLES.slice(1).flatMap((x, i) => [4.5, 8.5].map((down) => {
        const from = POLES[i];
        const [a, b] = [floor(from) - 54 + down, floor(x) - 54 + down];
        return `M${from} ${a}Q${(from + x) / 2} ${(a + b) / 2 + 6} ${x} ${b}`;
      })).join("")} />
      <Buildings town={TOWNS.town} />
      <Prop picture={vending()} x={376} foot={floor(380)} scale={0.75} />
      <Prop picture={postbox()} x={422} foot={floor(426)} scale={0.75} />
      <Prop picture={trafficLight()} x={288} foot={floor(290)} scale={0.9} />
      <Prop picture={bossCar()} x={CAR_X - 22} foot={floor(CAR_X) + 0.7} />
      <Ledges ledges={TOWN.ledges} />
      <Soil ground={TOWN} />
    </svg>
  );
}

/** The last stop: sand, a shrine on a small hill and the sea behind it all. */
export function SeasideWorld() {
  const { ground } = TOWNS.seaside;
  const floor = (x: number) => groundAt(ground, x);
  return (
    <svg aria-hidden className="sand" viewBox={`0 0 ${ground.width} ${DEPTH}`} style={{ height: "100%", display: "block", shapeRendering: "crispEdges", width: `calc(var(--u) * ${ground.width})` }}>
      {[8, 160, 232, 340, 436, 690, 910].map((x, i) => <Prop key={x} picture={pine()} x={x} foot={floor(x + 14)} scale={i % 2 ? 0.85 : 1} />)}
      <Buildings town={TOWNS.seaside} />
      {[291, 347].map((x) => <Prop key={x} picture={stoneLantern()} x={x - 5} foot={floor(x)} />)}
      <Prop picture={postbox()} x={232} foot={floor(236)} scale={0.75} />
      <Prop picture={vending()} x={182} foot={floor(188)} scale={0.75} />
      <Prop picture={parasol()} x={520} foot={floor(533)} />
      <Ledges ledges={ground.ledges} />
      <Soil ground={ground} />
    </svg>
  );
}
