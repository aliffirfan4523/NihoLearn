import { Prop } from "@/components/street/Pixels";
import { jobMark, PERSON_HEIGHT, PERSON_WIDTH, personArt } from "@/lib/street/people-art";
import { PEOPLE, type PersonId } from "@/lib/street/people";
import { DEPTH, STREET } from "@/lib/street/street-map";
import { groundAt } from "@/lib/street/walk";

export const PERSON_SCALE = 1;

/** Everyone on the street, drawn over it. A gold mark hangs over whoever has something for Tama to do. */
export function People({ marked }: { marked: PersonId[] }) {
  return (
    <svg aria-hidden viewBox={`0 0 ${STREET.width} ${DEPTH}`} shapeRendering="crispEdges" className="absolute top-0 left-0 block h-full" style={{ width: `calc(var(--u) * ${STREET.width})` }}>
      {PEOPLE.map(({ id, x }, i) => {
        const foot = groundAt(STREET, x);
        return (
          <g key={id} data-person={id} data-marked={marked.includes(id) || undefined}>
            <g className="walk-person" style={{ animationDelay: `${-i * 0.7}s` }}><Prop picture={personArt(id)} x={x - (PERSON_WIDTH * PERSON_SCALE) / 2} foot={foot + 0.7} scale={PERSON_SCALE} /></g>
            {marked.includes(id) && <g className="walk-mark"><Prop picture={jobMark()} x={x - 3.6} foot={foot - PERSON_HEIGHT * PERSON_SCALE - 1.5} scale={0.8} /></g>}
          </g>
        );
      })}
    </svg>
  );
}
