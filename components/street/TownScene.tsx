import "@/components/street/street.css";
import { Prop } from "@/components/street/Pixels";
import { ShopDrawing } from "@/components/street/ShopDrawing";
import { WalkingTama } from "@/components/street/Tama";
import { shopStatus, type ShopProgress } from "@/lib/street/progress";
import { cloud, fuji, lantern, postbox, sun, train, tree, vending, type TreeKind } from "@/lib/street/scenery";

const GROUND = 92;
const HEIGHT = 108;
const TREES: TreeKind[] = ["blossom", "ginkgo", "blossom", "maple", "wisteria"];
const repeat = (count: number, draw: (i: number) => string) => Array.from({ length: Math.ceil(count) }, (_, i) => draw(i)).join("");

/** The whole town: sky, mountain, train line and the learner's shops. */
export function TownScene({ shops, width, corner = true, className }: { shops: ShopProgress[]; width: number; /** Off where something else hangs in the top right corner. */ corner?: boolean; className?: string }) {
  const start = (width - shops.length * 27) / 2;
  const label = `Your street: ${shops.map((s) => `${s.shop.sign}, ${shopStatus(s)}`).join("; ")}`;
  return (
    <svg role="img" aria-label={label} viewBox={`0 0 ${width} ${HEIGHT}`} className={className} shapeRendering="crispEdges" style={{ display: "block", width: "100%" }}>
      <rect width={width} height={HEIGHT} fill="var(--scene-sky-1)" />
      <rect y={22} width={width} height={90} fill="var(--scene-sky-2)" />
      <rect y={42} width={width} height={70} fill="var(--scene-sky-3)" />
      <rect y={60} width={width} height={50} fill="var(--scene-sky-4)" />
      {[[20, 1], [40, 2], [58, 3]].map(([y, i]) => (
        <path key={y} fill={`var(--scene-sky-${i + 1})`} d={repeat(width / 4, (k) => `M${k * 4} ${y}h2v2h-2z`)} />
      ))}
      <path className="town-stars" fill="#FFF3DC" d={repeat(width / 13, (i) => `M${(i * 37 + 5) % width} ${(i * 11) % 38 + 2}h1v1h-1z`)} />
      <Prop picture={sun()} x={width * 0.7} foot={44} />
      <Prop picture={fuji()} x={width * 0.18 - 20} foot={66} />
      <g className="street-day">
        {Array.from({ length: Math.ceil(width / 70) }, (_, i) => (
          <g key={i} className="street-cloud" style={{ animationDelay: `${-i * 5}s` }}><Prop picture={cloud()} x={4 + i * 72} foot={i % 2 ? 14 : 24} /></g>
        ))}
      </g>
      {/* The train line runs behind the shops. */}
      <g className="town-train" style={{ "--track": `${width + 90}px` } as React.CSSProperties}><Prop picture={train()} x={-84} foot={63} /></g>
      <path fill="var(--scene-kerb)" d={`M0 62h${width}v1h-${width}z` + repeat(width / 18, (i) => `M${6 + i * 18} 66h3v26h-3z`)} />
      <path fill="var(--scene-far)" d={`M0 63h${width}v3h-${width}z`} />
      <path fill="var(--scene-hill)" d={repeat(width / 12, (i) => `M${i * 12} ${80 + (i % 3) * 2}h12v14h-12z`)} />
      {Array.from({ length: Math.ceil(width / 27) + 1 }, (_, i) => (
        <Prop key={i} picture={tree(TREES[i % 5])} x={start - 40 + i * 27 + (i % 2) * 2} foot={GROUND} scale={i % 2 ? 1.15 : 1} />
      ))}
      {shops.map((s, i) => (
        <g key={s.shop.id} transform={`translate(${start + 1.5 + i * 27} ${GROUND - 27})`} shapeRendering="auto"><g data-shop={s.shop.id}><ShopDrawing progress={s} /></g></g>
      ))}
      {start > 24 && <><Prop picture={vending()} x={start - 18} foot={GROUND} scale={0.8} /><Prop picture={postbox()} x={start + shops.length * 27 + 4} foot={GROUND} scale={0.8} /></>}
      <path fill="var(--scene-kerb)" d={`M0 ${GROUND}h${width}v1h-${width}z`} />
      <rect y={GROUND + 1} width={width} height={20} fill="var(--scene-road)" />
      <path fill="var(--scene-stones)" d={repeat(width / 9, (i) => `M${i * 9} ${GROUND + 2}h7v2h-7zM${i * 9 - 4} ${GROUND + 6}h7v2h-7zM${i * 9 - 1} ${GROUND + 10}h7v2h-7z`)} />
      <g transform={`translate(${start + shops.length * 20} ${GROUND + 2})`}><WalkingTama /></g>
      <Prop picture={lantern()} x={2} foot={18} className="town-sway" />
      {corner && <Prop picture={lantern()} x={width - 16} foot={18} className="town-sway" />}
      <g className="street-day">
        {Array.from({ length: Math.ceil(width / 13) }, (_, i) => (
          <rect key={i} className="street-petal" style={{ animationDelay: `${-i * 1.1}s`, animationDuration: `${9 + (i % 4) * 2}s` }} x={(i * 29 + 9) % width} y={-2} width={1.4} height={1.4} fill={i % 3 ? "#FFC2CF" : "#FFFFFF"} />
        ))}
      </g>
    </svg>
  );
}

/** Just the ground and some shops, for the foot of a page. */
export function TownFoot({ width = 130 }: { width?: number }) {
  return (
    <svg aria-hidden viewBox={`0 0 ${width} 34`} shapeRendering="crispEdges" style={{ display: "block", width: "100%" }}>
      <path fill="var(--scene-hill)" d={repeat(width / 12, (i) => `M${i * 12} ${20 + (i % 3) * 2}h12v14h-12z`)} />
      {Array.from({ length: Math.ceil(width / 22) }, (_, i) => <Prop key={i} picture={tree(TREES[i % 5])} x={i * 22 - 4} foot={30} scale={i % 2 ? 0.95 : 0.8} />)}
      <rect y={30} width={width} height={4} fill="var(--scene-road)" />
      <path fill="var(--scene-kerb)" d={`M0 30h${width}v1h-${width}z`} />
    </svg>
  );
}

