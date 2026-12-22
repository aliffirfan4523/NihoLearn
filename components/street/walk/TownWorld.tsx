import "@/components/street/street.css";
import { Prop } from "@/components/street/Pixels";
import { Ledges, Soil, Structure } from "@/components/street/walk/pieces";
import { postbox, tree, vending, type TreeKind } from "@/lib/street/scenery";
import { DEPTH } from "@/lib/street/street-map";
import { CAR_X, PLACES, TOWN, TOWN_STATION_X } from "@/lib/street/town";
import { bossCar, powerPole, trafficLight } from "@/lib/street/town-art";
import { groundAt } from "@/lib/street/walk";

const { width: W } = TOWN;
const POLES = [22, 112, 224, 300, 386, 484, 584];
const TREES: [TreeKind, number][] = [["blossom", -6], ["ginkgo", 28], ["wisteria", 148], ["blossom", 228], ["maple", 292], ["ginkgo", 372], ["blossom", 478], ["maple", 556], ["wisteria", 590]];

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
      <Structure id="station" x={TOWN_STATION_X} foot={floor(TOWN_STATION_X)} sign="えき" />
      {PLACES.map(({ id, x, sign }) => <Structure key={id} id={id} x={x} foot={floor(x)} sign={sign} />)}
      <Prop picture={vending()} x={376} foot={floor(380)} scale={0.75} />
      <Prop picture={postbox()} x={422} foot={floor(426)} scale={0.75} />
      <Prop picture={trafficLight()} x={288} foot={floor(290)} scale={0.9} />
      <Prop picture={bossCar()} x={CAR_X - 22} foot={floor(CAR_X) + 0.7} />
      <Ledges ledges={TOWN.ledges} />
      <Soil ground={TOWN} />
    </svg>
  );
}
