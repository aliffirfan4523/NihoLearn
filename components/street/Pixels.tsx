import { PixelLayers } from "@/components/street/PixelLayers";
import type { Picture } from "@/lib/street/scenery";
import { cn } from "@/lib/utils";

/** A pixel picture on its own. Decorative: put its meaning in text beside it. */
export function Pixels({ picture, className, style }: { picture: Picture; className?: string; style?: React.CSSProperties }) {
  return (
    <svg aria-hidden viewBox={`0 0 ${picture.width} ${picture.height}`} shapeRendering="crispEdges" className={cn("block", className)} style={style}>
      <PixelLayers layers={picture.layers} />
    </svg>
  );
}

/** The same picture inside a larger scene, standing on (x, foot). */
export function Prop({ picture, x, foot, scale = 1, className }: { picture: Picture; x: number; foot: number; scale?: number; className?: string }) {
  return (
    <g transform={`translate(${x} ${foot - picture.height * scale}) scale(${scale})`}>
      <g className={className}><PixelLayers layers={picture.layers} /></g>
    </g>
  );
}
