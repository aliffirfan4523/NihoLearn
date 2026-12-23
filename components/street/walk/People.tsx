import { Prop } from "@/components/street/Pixels";
import { jobMark, PERSON_HEIGHT, PERSON_WIDTH, personArt, type LookId } from "@/lib/street/people-art";
import { DEPTH } from "@/lib/street/street-map";
import { groundAt, type Ground } from "@/lib/street/walk";

/** Schoolchildren are smaller. */
export const sizeOf = (id: LookId) => (id === "ken" ? 0.82 : id === "mei" ? 0.76 : 1);

/** Everyone outside, drawn over the street. A gold mark hangs over whoever has something for Tama to do. */
export function People({ people, ground, marked }: { people: { id: LookId; x: number }[]; ground: Ground; marked: LookId[] }) {
  return (
    <svg aria-hidden viewBox={`0 0 ${ground.width} ${DEPTH}`} shapeRendering="crispEdges" className="absolute top-0 left-0 block h-full" style={{ width: `calc(var(--u) * ${ground.width})` }}>
      {people.map(({ id, x }, i) => {
        const foot = groundAt(ground, x);
        const size = sizeOf(id);
        return (
          <g key={id} data-person={id} data-marked={marked.includes(id) || undefined}>
            <g className="walk-person" style={{ animationDelay: `${-i * 0.7}s` }}><Prop picture={personArt(id)} x={x - (PERSON_WIDTH * size) / 2} foot={foot + 0.7} scale={size} /></g>
            {marked.includes(id) && <g className="walk-mark"><Prop picture={jobMark()} x={x - 3.6} foot={foot - PERSON_HEIGHT * size - 1.5} scale={0.8} /></g>}
          </g>
        );
      })}
    </svg>
  );
}
