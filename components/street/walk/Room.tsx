import type { ReactNode } from "react";
import { Prop } from "@/components/street/Pixels";
import type { WalkHouse } from "@/components/street/walk/houses";
import { SoilBlocks } from "@/components/street/walk/SoilBlocks";
import { roomDoor, roomTable, storyStand, thingArt } from "@/lib/street/room-art";
import { BOARD_TOP, BOARD_X, BOOK_X, DOOR_X, FLOOR, HOST_X, ROOM, ROOM_DEPTH, ROOM_THINGS, thingFoot, THINGS_X } from "@/lib/street/rooms";
import { hostIdOf, hostOf } from "@/lib/street/neighbours";
import { counter, personArt } from "@/lib/street/people-art";
import type { ShopArtId } from "@/lib/street/pixels";
import { lantern } from "@/lib/street/scenery";

const TOP = 4;
const EDGE = 3;

/** Wall and its lower boards, by house. Warm rooms by day; night is laid over them. */
const WALLS: Record<ShopArtId, [string, string]> = {
  house: ["#FFF3DC", "#E9C99F"], persimmon: ["#FFE0C2", "#E3A66F"], sushi: ["#F1E4FF", "#B79AE8"], clock: ["#E4ECFA", "#A9B8DC"], butcher: ["#FFE3E6", "#E5A3B0"],
  flower: ["#FFF0E0", "#F2B9A4"], riceCake: ["#F8E6CF", "#CFA277"], bath: ["#E6F0FA", "#9FBBE0"], bird: ["#FFE6D8", "#EFA98C"], book: ["#EAE0FA", "#A98BEB"],
  wear: ["#FFE9EC", "#F2A7B8"], cake: ["#FFF3DC", "#FFC2CF"], iceCream: ["#EAF1FF", "#9DB9F2"], steak: ["#F3D9C6", "#B5603F"], tennis: ["#F4EAFF", "#B79AE8"],
  coffee: ["#F3E2CC", "#A9805F"], phone: ["#FFFFFF", "#A9B8DC"], tyre: ["#EFE8E9", "#B8ADB0"], hotel: ["#FBEFF5", "#C9A4D8"], tower: ["#FFFFFF", "#E58A95"],
  dumplings: ["#FFE9C4", "#D9A875"], mountain: ["#F2DDBD", "#B98A5C"], pottery: ["#F6E3D6", "#D08F6E"], moon: ["#E4DAF6", "#8E74C9"], photo: ["#FFF3DC", "#C9A27C"],
  school: ["#FBE8CB", "#C08A5A"], trains: ["#EBDAD2", "#B5735A"], bank: ["#F1ECEE", "#B8ADB0"], castle: ["#FFF8E6", "#E0B04E"],
  locksmith: ["#FFF3DC", "#C9A27C"], toys: ["#FFE6EC", "#F2B0C0"], windows: ["#E4ECFA", "#A9B8DC"], bags: ["#F3E2CC", "#A9805F"], pudding: ["#FFF0D6", "#E0A868"],
  guitar: ["#FFE6D8", "#EFA98C"], radio: ["#EAF1FF", "#9DB9F2"], doors: ["#F4EAFF", "#B79AE8"], bananas: ["#FFF7D6", "#E0B04E"], bakery2: ["#FFE9D2", "#C98F62"],
  sevens: ["#FFE9C4", "#D9A875"], tens: ["#FBE8CB", "#C08A5A"], family: ["#FFF3DC", "#E9C99F"], hours: ["#FFFFFF", "#C9D6F2"], sizes: ["#F2DDBD", "#B98A5C"], middle: ["#E4DAF6", "#8E74C9"], sides: ["#FFF0E0", "#F2B9A4"], words: ["#EAF1FF", "#9DB9F2"],
};

/** Earth, walls, floor, lanterns and the door of any room. */
export function RoomShell({ walls: [wall, boards], width: W = ROOM.width, children }: { walls: [string, string]; width?: number; children: ReactNode }) {
  const inside = W - EDGE * 2;
  return (
    <svg aria-hidden viewBox={`0 0 ${W} ${ROOM_DEPTH}`} shapeRendering="crispEdges" style={{ overflow: "visible", height: "100%", width: `calc(var(--u) * ${W})`, display: "block" }}>
      <SoilBlocks from={-160} width={W + 160} height={ROOM_DEPTH} surface={() => -40} />
      <rect y={TOP - 3} width={W} height={FLOOR - TOP + 9} fill="var(--edge)" />
      <rect x={EDGE} y={TOP} width={inside} height={FLOOR - TOP} fill={wall} />
      <path fill={boards} d={`M${EDGE} ${FLOOR - 13}h${inside}v13h-${inside}z`} />
      <path fill="#2A1C18" fillOpacity=".16" d={Array.from({ length: Math.ceil(inside / 8) }, (_, i) => `M${EDGE + 7 + i * 8} ${FLOOR - 12}h1v12h-1z`).join("") + `M${EDGE} ${FLOOR - 13}h${inside}v1h-${inside}z`} />
      <rect className="room-night" x={EDGE} y={TOP} width={inside} height={FLOOR - TOP} fill="#1E1440" />
      <path fill="#7A4B3A" d={`M${EDGE} ${TOP}h${inside}v2h-${inside}z` + Array.from({ length: Math.floor(inside / 32) + 1 }, (_, i) => `M${EDGE + 1 + (i * (inside - 5.2)) / Math.floor(inside / 32)} ${TOP}h3v5h-3z`).join("")} />
      <rect x={EDGE} y={FLOOR} width={inside} height={4} fill="#C08A5A" />
      <path fill="#7A4B3A" d={`M${EDGE} ${FLOOR + 3}h${inside}v1h-${inside}z` + Array.from({ length: Math.floor(inside / 12) }, (_, i) => `M${EDGE + 9 + i * 12} ${FLOOR}h1v4h-1z`).join("")} />
      <Prop picture={lantern()} x={64} foot={TOP + 13} scale={0.55} className="town-sway" />
      <Prop picture={lantern()} x={114} foot={TOP + 13} scale={0.55} className="town-sway" />
      <Prop picture={roomDoor()} x={DOOR_X - 8.5} foot={FLOOR} />

      {children}
    </svg>
  );
}

/** Inside one house: door, letter board, three things, whoever is home and, when the house is open, its story. */
export function Room({ house, away }: { house: WalkHouse; /** The thing Tama is carrying. */ away: string | null }) {
  const letterWidth = Math.min(6.4, 32 / house.letters.length);
  const boardLeft = BOARD_X - (letterWidth * house.letters.length) / 2;
  return (
    <RoomShell walls={WALLS[house.id]}>
      {/* The row's letters. The ones written from memory are inked in. */}
      <rect x={boardLeft - 2.6} y={BOARD_TOP} width={letterWidth * house.letters.length + 5.2} height={letterWidth + 5.2} fill="#2A1C18" />
      <rect x={boardLeft - 1.6} y={BOARD_TOP + 1} width={letterWidth * house.letters.length + 3.2} height={letterWidth + 3.2} fill="#FFFFFF" />
      {house.letters.map(({ character, written, paths }, i) => (
        <g key={character} shapeRendering="auto" transform={`translate(${boardLeft + i * letterWidth} ${BOARD_TOP + 2.6}) scale(${letterWidth / 109})`} fill="none" stroke={written ? "#2A1C18" : "#CDB9F5"} strokeWidth={(written ? 9 : 7) * (house.street === "kanji" ? 0.75 : 1)} strokeLinecap="round" strokeLinejoin="round">
          {paths.map((d) => <path key={d} d={d} />)}
        </g>
      ))}

      {ROOM_THINGS[house.id].map((thing, i) => {
        const art = thingArt(thing.art, house.known.includes(thing.word));
        return (
          <g key={thing.word}>
            {thing.on === "table" && <Prop picture={roomTable()} x={THINGS_X[i] - 11} foot={FLOOR} />}
            {away !== thing.word && <Prop picture={art} x={THINGS_X[i] - art.width / 2} foot={thingFoot(thing)} />}
          </g>
        );
      })}
      {house.storyHref && <Prop picture={storyStand()} x={BOOK_X - 9} foot={FLOOR} />}
      <g className="walk-person"><Prop picture={personArt(`host-${hostIdOf(house.id)}`)} x={HOST_X - 7.5} foot={FLOOR + 0.7} scale={1.06} /></g>
      {hostOf(house.id).game === "till" && <Prop picture={counter()} x={HOST_X - 15} foot={FLOOR} scale={0.94} />}
    </RoomShell>
  );
}
