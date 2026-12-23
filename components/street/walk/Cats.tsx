import { Prop } from "@/components/street/Pixels";
import { catStep } from "@/lib/street/cat-art";
import { CATS, type CatId } from "@/lib/street/cats";
import { DEPTH } from "@/lib/street/street-map";
import type { AreaId } from "@/lib/street/shops";
import { groundAt, type Ground } from "@/lib/street/walk";

/** The other cats standing about, at the size Tama walks at. A gold mark hangs over none of them: they ask for nothing. */
export function Cats({ area, as, ground }: { area: AreaId; as: CatId | null; ground: Ground }) {
  return (
    <svg aria-hidden viewBox={`0 0 ${ground.width} ${DEPTH}`} shapeRendering="crispEdges" className="absolute top-0 left-0 block h-full" style={{ width: `calc(var(--u) * ${ground.width})` }}>
      {CATS.filter((cat) => cat.area === area && cat.id !== as).map(({ id, x, facing }, i) => {
        const picture = catStep(id, "stand");
        return (
          <g key={id} data-stray={id} transform={facing === 1 ? undefined : `translate(${2 * x} 0) scale(-1 1)`}>
            <g className="walk-person" style={{ animationDelay: `${-i * 0.9}s` }}><Prop picture={picture} x={x - (picture.width * 0.86) / 2} foot={groundAt(ground, x) + 0.6} scale={0.86} /></g>
          </g>
        );
      })}
    </svg>
  );
}
