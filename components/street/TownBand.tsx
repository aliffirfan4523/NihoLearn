import "@/components/street/street.css";
import { Prop } from "@/components/street/Pixels";
import { ShopDrawing } from "@/components/street/ShopDrawing";
import { WalkingTama } from "@/components/street/Tama";
import { buildStreet } from "@/lib/street/progress";
import { HIRAGANA_SHOPS } from "@/lib/street/shops";
import type { ShopArtId } from "@/lib/street/pixels";
import { cloud, fuji, lantern, postbox, sun, torii, train, tree, vending, type TreeKind } from "@/lib/street/scenery";

/** Which corner of the town a page belongs to. */
export type Place = "gate" | "bookshop" | "mountain" | "station" | "corner" | "market";

const WIDTH = 216;
const HEIGHT = 48;
const GROUND = 42;
/** The middle stays in view on every screen; the landmark stands to its right. */
const MARK = 128;
const TREES: Record<Place, TreeKind[]> = {
  gate: ["blossom", "blossom", "wisteria"],
  bookshop: ["ginkgo", "maple", "ginkgo"],
  mountain: ["blossom", "wisteria", "maple"],
  station: ["maple", "ginkgo", "blossom"],
  corner: ["wisteria", "blossom", "wisteria"],
  market: ["maple", "maple", "ginkgo"],
};

const openShop = (id: ShopArtId) => {
  const shop = HIRAGANA_SHOPS.find((s) => s.id === id)!;
  const letters = shop.letters.map((character) => ({ character, written: true, strokes: null }));
  return buildStreet([{ type: "hiragana", letters }], [shop]).shops[0];
};

function Shop({ id, x }: { id: ShopArtId; x: number }) {
  return <g transform={`translate(${x} ${GROUND - 27})`} shapeRendering="auto"><ShopDrawing progress={openShop(id)} /></g>;
}

function Landmark({ place }: { place: Place }) {
  if (place === "gate") return <Prop picture={torii()} x={MARK} foot={GROUND} scale={0.8} />;
  if (place === "bookshop") return <Shop id="book" x={MARK + 4} />;
  if (place === "market") return <><Shop id="persimmon" x={MARK - 4} /><Prop picture={lantern()} x={MARK + 22} foot={GROUND - 12} scale={0.7} className="town-sway" /></>;
  if (place === "corner") return <><Prop picture={vending()} x={MARK + 2} foot={GROUND} scale={0.9} /><Prop picture={postbox()} x={MARK + 19} foot={GROUND} scale={0.85} /></>;
  if (place === "station") return <Shop id="clock" x={MARK + 4} />;
  return null;
}

/** A strip of the living town behind a page's title. */
export function TownBand({ place, className }: { place: Place; className?: string }) {
  const trees = TREES[place];
  return (
    <svg aria-hidden viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="xMidYMax slice" shapeRendering="crispEdges" className={className}>
      <rect width={WIDTH} height={HEIGHT} fill="var(--scene-sky-2)" />
      <rect y={16} width={WIDTH} height={HEIGHT} fill="var(--scene-sky-3)" />
      <rect y={29} width={WIDTH} height={HEIGHT} fill="var(--scene-sky-4)" />
      {[14, 27].map((y, i) => <path key={y} fill={`var(--scene-sky-${i + 2})`} d={Array.from({ length: 54 }, (_, k) => `M${k * 4} ${y + 2}h2v2h-2z`).join("")} />)}
      <path className="town-stars" fill="#FFF3DC" d={Array.from({ length: 22 }, (_, i) => `M${(i * 43 + 7) % WIDTH} ${(i * 7) % 26 + 1}h1v1h-1z`).join("")} />
      <Prop picture={sun()} x={place === "mountain" ? MARK + 4 : 60} foot={place === "mountain" ? 24 : 30} scale={0.6} />
      {(place === "mountain" || place === "gate") && <Prop picture={fuji()} x={place === "mountain" ? MARK - 32 : 40} foot={GROUND} scale={place === "mountain" ? 0.95 : 0.7} />}
      <g className="street-day">
        {[8, 62, 104, 158, 196].map((x, i) => <g key={x} className="street-cloud" style={{ animationDelay: `${-i * 4}s` }}><Prop picture={cloud()} x={x} foot={i % 2 ? 11 : 17} scale={0.7} /></g>)}
      </g>
      {place === "station" && (
        <>
          <g className="town-train" style={{ "--track": `${WIDTH + 90}px` } as React.CSSProperties}><Prop picture={train()} x={-84} foot={30} /></g>
          <path fill="var(--scene-far)" d={`M0 30h${WIDTH}v2h-${WIDTH}z`} />
        </>
      )}
      <path fill="var(--scene-hill)" d={Array.from({ length: 18 }, (_, i) => `M${i * 12} ${34 + (i % 3) * 2}h12v12h-12z`).join("")} />
      {Array.from({ length: 11 }, (_, i) => {
        const x = i * 21 - 8;
        const inFront = x > MARK - 14 && x < MARK + 30 && place !== "mountain";
        return inFront ? null : <Prop key={i} picture={tree(trees[i % 3])} x={x} foot={GROUND} scale={i % 2 ? 0.75 : 0.62} />;
      })}
      <Landmark place={place} />
      <rect y={GROUND} width={WIDTH} height={8} fill="var(--scene-road)" />
      <path fill="var(--scene-kerb)" d={`M0 ${GROUND}h${WIDTH}v1h-${WIDTH}z`} />
      <path fill="var(--scene-stones)" d={Array.from({ length: 24 }, (_, i) => `M${i * 9} ${GROUND + 2}h7v1.5h-7zM${i * 9 - 4} ${GROUND + 4.5}h7v1.5h-7z`).join("")} />
      <g transform={`translate(${MARK - 14} ${GROUND - 5.5})`}><WalkingTama /></g>
      <g className="street-day">
        {Array.from({ length: 14 }, (_, i) => (
          <rect key={i} className="street-petal" style={{ animationDelay: `${-i * 0.9}s` }} x={(i * 31 + 12) % WIDTH} y={-2} width={1.2} height={1.2} fill={i % 3 ? "#FFC2CF" : "#FFFFFF"} />
        ))}
      </g>
    </svg>
  );
}
