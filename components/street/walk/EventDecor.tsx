import { Prop } from "@/components/street/Pixels";
import { eventArt, eventFlag } from "@/lib/street/event-art";
import type { YearEvent } from "@/lib/street/events";
import type { AreaId } from "@/lib/street/shops";
import { DEPTH, MAPS } from "@/lib/street/street-map";
import { eventStandX, STAND_ART } from "@/lib/street/event-places";
import { isTown, TOWNS } from "@/lib/street/town";
import { groundAt, type Ground } from "@/lib/street/walk";

/** Where the flags stand, clear of the doors. */
const flagsOf = (area: AreaId) => {
  if (isTown(area)) return area === "town" ? [112, 300, 470, 690, 900, 975] : [105, 250, 455, 640];
  return MAPS[area].houses.filter((_, i) => i % 2 === 0).map(({ x }) => x + 23);
};

/** The street dressed up for what is on. It is drawn behind the people. */
export function EventDecor({ event, area }: { event: YearEvent; area: AreaId }) {
  const ground: Ground = isTown(area) ? TOWNS[area].ground : MAPS[area].ground;
  const stand = eventStandX(area);
  return (
    <svg aria-hidden data-event={event.id} viewBox={`0 0 ${ground.width} ${DEPTH}`} shapeRendering="crispEdges" className="absolute top-0 left-0 block h-full" style={{ width: `calc(var(--u) * ${ground.width})` }}>
      {flagsOf(area).map((x) => <Prop key={x} picture={eventFlag(event.id)} x={x - 1.5} foot={groundAt(ground, x) + 0.5} scale={0.85} />)}
      {stand !== null && <Prop picture={eventArt(event.id)} x={stand + STAND_ART - 11} foot={groundAt(ground, stand) + 0.5} />}
    </svg>
  );
}
