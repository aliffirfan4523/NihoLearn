import { kanaPaths } from "@/lib/strokes";
import { cn } from "@/lib/utils";

const TONES = { ink: "var(--ink)", soft: "var(--letter-soft)" };

/**
 * One character in a square of practice paper.
 * Give it a width with `className`. Pass `label=""` when the character is already in text beside it.
 */
export function KanaSquare({
  character,
  strokes = kanaPaths[character],
  tone = "ink",
  weight = 6,
  upTo,
  animate = false,
  label = character,
  className,
  children,
}: {
  character: string;
  /** SVG paths in a 109 x 109 box. Defaults to the model strokes for kana. */
  strokes?: string[];
  tone?: keyof typeof TONES;
  weight?: number;
  /** Draw only the first strokes in ink and the rest as a pale guide. */
  upTo?: number;
  /** Draw the strokes one after another over a pale guide. */
  animate?: boolean;
  label?: string;
  className?: string;
  /** Extra SVG drawn on top, such as a mark. */
  children?: React.ReactNode;
}) {
  const a11y = label ? { role: "img", "aria-label": label } : { "aria-hidden": true };
  return (
    <svg
      {...a11y}
      lang="ja"
      viewBox="0 0 109 109"
      className={cn("px block aspect-square w-full bg-sheet", className)}
    >
      <path d="M54.5 0V109M0 54.5H109" stroke="var(--line)" strokeWidth={0.7} strokeDasharray="3 3" />
      {strokes ? (
        <g fill="none" strokeWidth={weight} strokeLinecap="round" strokeLinejoin="round">
          {(animate ? strokes : upTo === undefined ? [] : strokes.slice(upTo)).map((d, i) => (
            <path key={i} d={d} stroke="var(--guide)" />
          ))}
          {strokes.slice(0, upTo).map((d, i) => (
            <path
              key={i}
              d={d}
              stroke={TONES[tone]}
              pathLength={animate ? 1 : undefined}
              className={animate ? "mark-draw" : undefined}
              style={animate ? { animationDelay: `${0.3 + i * 0.6}s` } : undefined}
            />
          ))}
        </g>
      ) : (
        <text
          x={54.5}
          y={56}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={character.length > 1 ? Math.min(44, 100 / character.length) : 72}
          fontWeight={600}
          fill={TONES[tone]}
          className="font-kana"
        >
          {character}
        </text>
      )}
      {children}
    </svg>
  );
}
