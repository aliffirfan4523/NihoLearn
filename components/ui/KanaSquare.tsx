import { strokeData } from "@/components/kana/strokeData";
import { cn } from "@/lib/utils";

const TONES = { ink: "var(--ink)", soft: "var(--letter-soft)" };

/**
 * One character in a square of practice paper.
 * Give it a width with `className`. Pass `label=""` when the character is already in text beside it.
 */
export function KanaSquare({
  character,
  strokes = strokeData[character],
  tone = "ink",
  weight = 6,
  upTo,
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
  label?: string;
  className?: string;
  /** Extra SVG drawn on top, such as a mark. */
  children?: React.ReactNode;
}) {
  const a11y = label ? { role: "img", "aria-label": label } : { "aria-hidden": true };
  return (
    <svg
      {...a11y}
      viewBox="0 0 109 109"
      className={cn("block aspect-square w-full border-[1.5px] border-line bg-sheet", className)}
    >
      <path d="M54.5 0V109M0 54.5H109" stroke="var(--line)" strokeWidth={0.7} strokeDasharray="3 3" />
      {strokes ? (
        <g fill="none" strokeWidth={weight} strokeLinecap="round" strokeLinejoin="round">
          {upTo !== undefined &&
            strokes.slice(upTo).map((d) => <path key={d} d={d} stroke="var(--guide)" />)}
          {strokes.slice(0, upTo).map((d) => (
            <path key={d} d={d} stroke={TONES[tone]} />
          ))}
        </g>
      ) : (
        <text
          x={54.5}
          y={56}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={character.length > 1 ? 44 : 72}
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
