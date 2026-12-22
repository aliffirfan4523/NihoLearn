import { cn } from "@/lib/utils";

const CIRCLE = "M13 3.2C7 2.4 3 7 3.4 12.4 3.8 18 8.6 21.2 13.4 20.6 18.6 20 21.4 15.6 20.6 10.8 19.9 6.6 16.4 3.6 11.4 3.9";
const FLOWER =
  "M60 60C52 60 50 50 60 47 73 44 80 58 72 69 62 82 42 76 40 58 38 38 58 28 75 34 M60 14C70 2 84 6 84 20 98 16 108 28 100 40 114 44 114 60 101 64 110 76 102 90 88 87 88 102 72 108 62 97 52 109 36 104 35 89 21 91 13 78 21 66 7 62 7 46 20 41 12 28 23 16 36 21 37 7 51 3 60 14";

type MarkProps = {
  /** What the mark means here, such as "Known". Use "" when nearby text already says it. */
  label: string;
  className?: string;
  /** Draw it as if by hand when it appears. */
  animate?: boolean;
};

const a11y = (label: string) => (label ? { role: "img", "aria-label": label } : { "aria-hidden": true });

/** The teacher's red circle: correct from memory. */
export function RedCircle({ label, className, animate = false }: MarkProps) {
  return (
    <svg {...a11y(label)} viewBox="0 0 24 24" className={cn("size-6 shrink-0", className)}>
      <path
        d={CIRCLE}
        fill="none"
        stroke="var(--mark)"
        strokeWidth={2.4}
        strokeLinecap="round"
        pathLength={1}
        className={animate ? "mark-draw" : undefined}
      />
    </svg>
  );
}

/** The teacher's flower: a finished lesson. */
export function FlowerMark({ label, className, animate = false }: MarkProps) {
  return (
    <svg {...a11y(label)} viewBox="0 0 120 112" className={cn("size-36 shrink-0", className)}>
      <path
        d={FLOWER}
        fill="none"
        stroke="var(--mark)"
        strokeWidth={4}
        strokeLinecap="round"
        pathLength={1}
        className={animate ? "mark-draw mark-draw-slow" : undefined}
      />
    </svg>
  );
}

/** A small red circle for the corner of a KanaSquare. Render it as the square's child. */
export function CornerCircle() {
  return (
    <path
      d="M98 9C90 6 85 12 87 18 89 24 98 24 101 18 103 12 99 8 94 8"
      fill="none"
      stroke="var(--mark)"
      strokeWidth={2.6}
      strokeLinecap="round"
    />
  );
}
