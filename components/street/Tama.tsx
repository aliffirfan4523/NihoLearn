import "@/components/street/street.css";
import { PixelLayers } from "@/components/street/PixelLayers";
import { tamaLayers } from "@/lib/street/pixels";

/** Tama walking, for use inside a street drawing. */
export function WalkingTama() {
  return (
    <g className="street-cat">
      <PixelLayers layers={tamaLayers("walk")} />
      <path className="street-legs" fill="#43332D" d="M5 8h1v2h-1zM10 8h1v2h-1z" />
      <path className="street-legs street-legs-late" fill="#43332D" d="M7 8h1v2h-1zM12 8h1v2h-1z" />
    </g>
  );
}
