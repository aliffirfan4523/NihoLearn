import { Prop } from "@/components/street/Pixels";
import { sizeOf } from "@/components/street/walk/People";
import { RoomShell } from "@/components/street/walk/Room";
import { counter, personArt } from "@/lib/street/people-art";
import { roomTable } from "@/lib/street/room-art";
import { BOARD_TOP, BOARD_X, BOOK_X, FLOOR, HOST_X, TABLE_TOP, thingFoot, THINGS_X } from "@/lib/street/rooms";
import type { Place } from "@/lib/street/town";
import { fixtureArt, goodArt, shelf } from "@/lib/street/town-art";

/** Inside a place in the town: its name on the wall, things to buy or to learn, and whoever works there. */
export function PlaceRoom({ place: { sign, walls, goods, fixtures, host, visitor } }: { place: Place }) {
  const width = [...sign].length * 6 + 5;
  return (
    <RoomShell walls={walls}>
      <rect x={BOARD_X - width / 2} y={BOARD_TOP} width={width} height={11.6} fill="#2A1C18" />
      <rect x={BOARD_X - width / 2 + 1} y={BOARD_TOP + 1} width={width - 2} height={9.6} fill="#FFFFFF" />
      <text x={BOARD_X} y={BOARD_TOP + 5.8} dy=".36em" textAnchor="middle" fontSize={6} fill="#2A1C18" className="font-sans font-black" shapeRendering="auto">{sign}</text>
      {goods?.map((id, i) => {
        const art = goodArt(id);
        return (
          <g key={id} data-good={id}>
            <Prop picture={shelf()} x={THINGS_X[i] - 11} foot={FLOOR} scale={0.92} />
            <Prop picture={art} x={THINGS_X[i] - art.width / 2} foot={FLOOR - 11} />
          </g>
        );
      })}
      {fixtures?.map(({ art: id, on }, i) => {
        const art = fixtureArt(id);
        return (
          <g key={id}>
            {on === "table" && <Prop picture={roomTable()} x={THINGS_X[i] - 11} foot={FLOOR} />}
            <Prop picture={art} x={THINGS_X[i] - art.width / 2} foot={on === "table" ? TABLE_TOP : thingFoot({ on })} />
          </g>
        );
      })}
      {visitor && <g className="walk-person"><Prop picture={personArt(visitor)} x={BOOK_X - 7 * sizeOf(visitor)} foot={FLOOR + 0.7} scale={sizeOf(visitor)} /></g>}
      <g className="walk-person"><Prop picture={personArt(host)} x={HOST_X - 7.5} foot={FLOOR + 0.7} scale={1.06} /></g>
      {goods && <Prop picture={counter()} x={HOST_X - 15} foot={FLOOR} scale={0.94} />}
    </RoomShell>
  );
}
