import type { PixelLayer } from "@/lib/street/pixels";

export function PixelLayers({ layers }: { layers: PixelLayer[] }) {
  return layers.map((layer) => <path key={layer.fill} fill={layer.fill} d={layer.d} />);
}
