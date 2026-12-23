import type { ReactNode } from "react";
import "@/components/street/street.css";
import { Prop } from "@/components/street/Pixels";
import { ShopDrawing } from "@/components/street/ShopDrawing";
import { WalkingTama } from "@/components/street/Tama";
import { shopStatus, type ShopProgress } from "@/lib/street/progress";
import { lantern, postbox, tree, vending, type TreeKind } from "@/lib/street/scenery";

export const GROUND = 38;
const HEIGHT = 46;
const SHOP = 27;
const TREES: TreeKind[][] = [["blossom", "wisteria"], ["maple", "ginkgo"], ["wisteria", "blossom"], ["ginkgo", "maple"]];

/** One more row of the street, lower down the hill. */
export function StreetTerrace({ shops, width, at, cat = false, label, children }: { shops: ShopProgress[]; width: number; /** Which row this is, for its trees. */ at: number; cat?: boolean; /** With `children`: what they show, when no shop stands here. */ label?: string; children?: ReactNode }) {
  const start = (width - shops.length * SHOP) / 2;
  const trees = TREES[at % TREES.length];
  const across = (step: number, draw: (x: number, i: number) => string) => Array.from({ length: Math.ceil(width / step) + 1 }, (_, i) => draw(i * step, i)).join("");
  return (
    <svg role="img" aria-label={label ?? `Shops: ${shops.map((s) => `${s.shop.sign}, ${shopStatus(s)}`).join("; ")}`} viewBox={`0 0 ${width} ${HEIGHT}`} shapeRendering="crispEdges" className="block w-full">
      <path fill="var(--scene-hill)" fillOpacity=".5" d={across(12, (x, i) => `M${x} ${26 + (i % 3) * 2}h12v14h-12z`)} />
      {Array.from({ length: Math.ceil(width / 24) + 1 }, (_, i) => <Prop key={i} picture={tree(trees[i % 2])} x={i * 24 - 12} foot={GROUND} scale={i % 2 ? 1.05 : 0.9} />)}
      {/* A rope of lanterns over the shops. */}
      <path fill="var(--edge)" d={across(4, (x, i) => `M${x} ${[2, 3, 4, 4, 3][i % 5]}h4v1h-4z`)} />
      {Array.from({ length: Math.ceil(width / 20) }, (_, i) => <Prop key={i} picture={lantern()} x={5 + i * 20} foot={13} scale={0.45} className="town-sway" />)}
      {shops.map((s, i) => (
        <g key={s.shop.id} transform={`translate(${start + 1.5 + i * SHOP} ${GROUND - 27})`} shapeRendering="auto">
          <g data-shop={s.shop.id}><ShopDrawing progress={s} /></g>
        </g>
      ))}
      {start > 9 && !children && <Prop picture={at % 2 ? postbox() : vending()} x={1} foot={GROUND} scale={0.6} />}
      <path fill="var(--scene-road)" d={`M0 ${GROUND}h${width}v8h-${width}z`} />
      <path fill="var(--scene-kerb)" d={`M0 ${GROUND}h${width}v1h-${width}z`} />
      <path fill="var(--scene-stones)" d={across(9, (x) => `M${x} ${GROUND + 2}h7v2h-7zM${x - 4} ${GROUND + 5}h7v2h-7z`)} />
      {children}
      {cat && <g transform={`translate(${width * 0.4} ${GROUND - 3})`}><WalkingTama /></g>}
    </svg>
  );
}
