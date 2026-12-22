import { Prop } from "@/components/street/Pixels";
import { RoomShell } from "@/components/street/walk/Room";
import { BOARD_TOP, FLOOR } from "@/lib/street/rooms";
import { FURNITURE_X, layout, TAMA_WIDTH, type Home } from "@/lib/street/tama-house";
import { furnitureArt, furnitureBox } from "@/lib/street/tama-house-art";

/** Inside Tama's own house: her name on the wall, the box of furniture, and everything that has a place. */
export function TamaHouseRoom({ home }: { home: Home }) {
  return (
    <RoomShell walls={["#FFF3DC", "#F2B9A4"]} width={TAMA_WIDTH}>
      <rect x={FURNITURE_X - 17} y={BOARD_TOP} width={34} height={9.6} fill="#2A1C18" />
      <rect x={FURNITURE_X - 16} y={BOARD_TOP + 1} width={32} height={7.6} fill="#FFB938" />
      <text x={FURNITURE_X} y={BOARD_TOP + 4.8} dy=".36em" textAnchor="middle" fontSize={5} fill="#2A1C18" className="font-sans font-black" shapeRendering="auto">たまの いえ</text>
      <Prop picture={furnitureBox()} x={FURNITURE_X - 11} foot={FLOOR} />
      {layout(home).map(({ id, x, foot }) => {
        const art = furnitureArt(id);
        return <g key={id} data-furniture={id}><Prop picture={art} x={x - art.width / 2} foot={foot} /></g>;
      })}
    </RoomShell>
  );
}
