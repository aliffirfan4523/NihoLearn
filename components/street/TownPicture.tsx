import "@/components/street/street.css";
import { PixelLayers } from "@/components/street/PixelLayers";
import { Prop } from "@/components/street/Pixels";
import { ShopDrawing } from "@/components/street/ShopDrawing";
import { WalkingTama } from "@/components/street/Tama";
import { buildStreet } from "@/lib/street/progress";
import { HIRAGANA_SHOPS } from "@/lib/street/shops";
import { bigTama, cloud, fuji, lantern, sun, tamaPaw, torii, train, tree, type TreeKind } from "@/lib/street/scenery";

const WIDTH = 260;
const HEIGHT = 150;
const GROUND = 128;
const TREES: TreeKind[] = ["blossom", "maple", "wisteria", "ginkgo", "blossom"];
const across = (step: number, draw: (x: number, i: number) => string) => Array.from({ length: Math.ceil(WIDTH / step) + 1 }, (_, i) => draw(i * step, i)).join("");

/** The finished town, for visitors. Fills any shape of box: the middle and the ground always show. */
export function TownPicture({ className, tama = true }: { className?: string; tama?: boolean }) {
  const shops = buildStreet(HIRAGANA_SHOPS.map((shop) => ({ type: "hiragana", letters: shop.letters.map((character) => ({ character, written: true, strokes: null })) }))).shops.slice(0, 9);
  return (
    <svg aria-hidden viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="xMidYMax slice" shapeRendering="crispEdges" className={className}>
      {[0, 40, 66, 88].map((y, i) => <rect key={y} y={y} width={WIDTH} height={HEIGHT} fill={`var(--scene-sky-${i + 1})`} />)}
      {[38, 64, 86].map((y, i) => <path key={y} fill={`var(--scene-sky-${i + 2})`} d={across(4, (x) => `M${x} ${y - 2}h2v2h-2z`)} />)}
      <path className="town-stars" fill="#FFF3DC" d={across(9, (x, i) => `M${(x * 5 + 3) % WIDTH} ${(i * 13) % 56 + 3}h1v1h-1z`)} />
      <Prop picture={sun()} x={150} foot={72} scale={1.2} />
      <Prop picture={fuji()} x={74} foot={102} scale={1.2} />
      <g className="street-day">
        {[[12, 28], [66, 40], [112, 24], [168, 34], [214, 26]].map(([x, foot], i) => <g key={x} className="street-cloud" style={{ animationDelay: `${-i * 4}s` }}><Prop picture={cloud()} x={x} foot={foot} /></g>)}
      </g>
      <g className="town-train" style={{ "--track": `${WIDTH + 90}px` } as React.CSSProperties}><Prop picture={train()} x={-84} foot={99} /></g>
      <path fill="var(--scene-far)" d={`M0 99h${WIDTH}v3h-${WIDTH}z`} />
      <path fill="var(--scene-kerb)" d={across(18, (x) => `M${x + 6} 102h3v26h-3z`)} />
      <path fill="var(--scene-hill)" d={across(12, (x, i) => `M${x} ${114 + (i % 3) * 2}h12v16h-12z`)} />
      {Array.from({ length: 11 }, (_, i) => <Prop key={i} picture={tree(TREES[i % 5])} x={i * 26 - 12} foot={GROUND} scale={i % 2 ? 1.15 : 1} />)}
      {shops.map((s, i) => <g key={s.shop.id} transform={`translate(${9 + i * 27} ${GROUND - 27})`} shapeRendering="auto"><ShopDrawing progress={s} /></g>)}
      <rect y={GROUND} width={WIDTH} height={30} fill="var(--scene-road)" />
      <path fill="var(--scene-kerb)" d={`M0 ${GROUND}h${WIDTH}v1h-${WIDTH}z`} />
      <path fill="var(--scene-stones)" d={across(9, (x) => [3, 7, 11, 15, 19].map((y, k) => `M${x - (k % 2) * 4} ${GROUND + y}h7v2h-7z`).join(""))} />
      <Prop picture={torii()} x={-6} foot={GROUND + 4} scale={1.1} />
      <g transform={`translate(96 ${GROUND + 1})`}><WalkingTama /></g>
      {tama && (
        <g transform={`translate(150 ${GROUND - 20})`}>
          <g className="tama-bob"><PixelLayers layers={bigTama("wave").layers} /><g transform="translate(-4 13)"><g className="tama-wave"><PixelLayers layers={tamaPaw().layers} /></g></g></g>
        </g>
      )}
      {[92, 164].map((x) => <Prop key={x} picture={lantern()} x={x} foot={22} className="town-sway" />)}
      <g className="street-day">
        {Array.from({ length: 22 }, (_, i) => <rect key={i} className="street-petal" style={{ animationDelay: `${-i * 0.8}s`, animationDuration: `${9 + (i % 4) * 2}s` }} x={(i * 47 + 9) % WIDTH} y={60 + (i % 3) * 14} width={1.5} height={1.5} fill={i % 3 ? "#FFC2CF" : "#FFFFFF"} />)}
      </g>
    </svg>
  );
}
