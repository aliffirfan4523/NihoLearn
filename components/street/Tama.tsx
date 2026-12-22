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

const TAMA_VIEW = {
  sit: { viewBox: "0 -1 14 11", label: "Tama the cat, waiting for you" },
  sleep: { viewBox: "0 -3 14 13", label: "Tama the cat, asleep" },
  yarn: { viewBox: "0 -2 20 14", label: "Tama the cat with a ball of yarn" },
};

/** The street cat, for cards and for empty and error states. Decorative unless `label` is needed. */
export function Tama({
  pose = "sit",
  className,
  decorative = false,
}: {
  pose?: keyof typeof TAMA_VIEW;
  className?: string;
  decorative?: boolean;
}) {
  const view = TAMA_VIEW[pose];
  const a11y = decorative ? { "aria-hidden": true } : { role: "img", "aria-label": view.label };
  return (
    <svg {...a11y} viewBox={view.viewBox} className={className} style={{ display: "block", width: "100%" }}>
      {pose === "sleep" ? (
        <>
          <g className="tama-breathe">
            <PixelLayers layers={tamaLayers("sleep")} />
          </g>
          <g fill="none" stroke="var(--muted)" strokeWidth="0.7">
            <path className="street-glow" d="M9 1.5h2l-2 2h2" />
            <path className="street-glow" style={{ animationDelay: "1s" }} d="M12 -1.5h1.6l-1.6 1.8h1.6" />
          </g>
        </>
      ) : (
        <PixelLayers layers={tamaLayers("sit")} />
      )}
      {pose === "yarn" && (
        <g className="tama-yarn">
          <path fill="#AE98DC" d="M15 6h3v1h1v3h-1v1h-3v-1h-1v-3h1z" />
          <path stroke="#7A62B0" strokeWidth="0.6" d="M15 8h4M16 6v5" />
        </g>
      )}
    </svg>
  );
}
