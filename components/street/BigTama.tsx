import "@/components/street/street.css";
import { PixelLayers } from "@/components/street/PixelLayers";
import { bigTama, tamaPaw, type BigTamaPose } from "@/lib/street/scenery";
import { cn } from "@/lib/utils";

/** Tama close up. Decorative: say what matters in text. */
export function BigTama({ pose = "wave", className }: { pose?: BigTamaPose; className?: string }) {
  return (
    <svg aria-hidden viewBox="-6 0 42 38" shapeRendering="crispEdges" className={cn("block", className)}>
      <g className={pose === "sleep" ? "tama-breathe" : "tama-bob"}>
        <PixelLayers layers={bigTama(pose).layers} />
        {(pose === "look" || pose === "wave" || pose === "sad") && <path className="tama-blink" fill="#FFFFFF" d="M9 12h3v3h-3zM22 12h3v3h-3z" />}
        {pose === "wave" && (
          <g transform="translate(-4 13)"><g className="tama-wave"><PixelLayers layers={tamaPaw().layers} /></g></g>
        )}
      </g>
    </svg>
  );
}
