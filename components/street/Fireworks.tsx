import "@/components/street/street.css";

const COLOURS = ["#FF7F5C", "#FFFFFF", "#D63A4F", "#7657B8", "#FFC2CF"];
const RAYS = Array.from({ length: 12 }, (_, i) => (i * Math.PI) / 6);

/** Pixel fireworks behind good news. They go off three times, then stop. */
export function Fireworks({ className = "absolute inset-0 size-full" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 120 80" preserveAspectRatio="xMidYMid slice" shapeRendering="crispEdges" className={`pointer-events-none ${className}`}>
      {[[22, 22], [92, 18], [62, 34], [108, 52], [12, 58]].map(([x, y], n) => (
        <g key={n} transform={`translate(${x} ${y})`}>
          {[6, 11, 16].map((far, ring) => RAYS.map((angle, i) => (
            <rect
              key={`${ring}-${i}`}
              className="spark"
              width={2}
              height={2}
              fill={COLOURS[(n + ring) % COLOURS.length]}
              style={{ "--x": `${Math.round(Math.cos(angle) * far)}px`, "--y": `${Math.round(Math.sin(angle) * far)}px`, animationDelay: `${n * 0.35 + ring * 0.06}s` } as React.CSSProperties}
            />
          )))}
        </g>
      ))}
    </svg>
  );
}

/** A small burst around something that just went right. */
export function Burst() {
  return (
    <svg aria-hidden viewBox="-20 -20 40 40" shapeRendering="crispEdges" className="pointer-events-none absolute -inset-6 size-[calc(100%+48px)]">
      {RAYS.map((angle, i) => (
        <rect key={i} className="spark spark-once" x={-1} y={-1} width={2} height={2} fill={i % 2 ? "var(--gold)" : "var(--start)"} style={{ "--x": `${Math.round(Math.cos(angle) * 17)}px`, "--y": `${Math.round(Math.sin(angle) * 17)}px` } as React.CSSProperties} />
      ))}
    </svg>
  );
}
