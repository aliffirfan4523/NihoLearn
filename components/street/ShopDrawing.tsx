import { inkToPath, kanaPaths } from "@/lib/strokes";
import { PixelLayers } from "@/components/street/PixelLayers";
import { shopLayers, UNBUILT_EDGE } from "@/lib/street/pixels";
import { LONG_MARK } from "@/lib/street/shops";
import type { ShopProgress } from "@/lib/street/progress";

const LETTER = 6.2;
const LONG_STROKE = ["M17 55C40 52 70 52 93 55"];

/** One shop, 24 x 28 squares, coloured from the ground up as its letters are written. */
export function ShopDrawing({ progress }: { progress: ShopProgress }) {
  const { shop, open, sign } = progress;
  const signWidth = Math.max(9, sign.length * LETTER + 1.6);
  const signLeft = 12 - signWidth / 2;
  const firstLetter = signLeft + (signWidth - sign.length * LETTER) / 2;

  return (
    <g>
      {open && shop.id === "house" && <Smoke x={16.5} y={0} />}
      {open && shop.id === "bath" && <Smoke x={18.5} y={-1} />}
      <PixelLayers layers={shopLayers(shop.id, progress.written / progress.total)} />
      <rect
        x={signLeft}
        y={10.4}
        width={signWidth}
        height={7.2}
        fill={open ? "#FFFFFF" : "var(--street-sign)"}
        stroke={open ? "#7A4B3A" : UNBUILT_EDGE}
        strokeWidth={0.5}
      />
      {sign.map((letter, i) => (
        <g
          key={i}
          transform={`translate(${(firstLetter + i * LETTER).toFixed(2)} 10.9) scale(${(LETTER / 109).toFixed(4)})`}
          fill="none"
          stroke={open ? "#2A1C18" : "var(--street-sign-letter)"}
          strokeWidth={letter.model ? 6.5 : 8}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {(letter.ink?.map(inkToPath) ?? letter.model ?? (letter.character === LONG_MARK ? LONG_STROKE : kanaPaths[letter.character]) ?? []).map((d, j) => (
            <path key={j} d={d} />
          ))}
        </g>
      ))}
      {open && shop.id === "clock" && (
        <rect className="street-clock-hand" x={11.6} y={2} width={0.8} height={2.6} fill="#2A1C18" />
      )}
      {open && shop.id === "sushi" && (
        <rect className="street-glow" x={1} y={18} width={2} height={4} fill="#FFF0A0" />
      )}
    </g>
  );
}

function Smoke({ x, y }: { x: number; y: number }) {
  return [0, 1, 2].map((i) => (
    <rect
      key={i}
      className="street-smoke"
      style={{ animationDelay: `${-i * 1.3}s` }}
      x={x + (i % 2)}
      y={y}
      width={1.6}
      height={1.6}
    />
  ));
}
