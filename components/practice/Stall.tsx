import { cn } from "@/lib/utils";

/** A striped roof, its edge moving a little in the wind. */
export function Awning({ colour, stripes = 12, className }: { colour: string; stripes?: number; className?: string }) {
  return (
    <svg aria-hidden viewBox={`0 0 ${stripes * 10} 12`} preserveAspectRatio="none" shapeRendering="crispEdges" className={cn("block", className)}>
      {Array.from({ length: stripes }, (_, i) => (
        <g key={i} className="awning" style={{ animationDelay: `${i * 0.12}s` }}>
          <path fill="var(--edge)" d={`M${i * 10} 0h10v11h-1v1h-8v-1h-1z`} />
          <path fill={i % 2 ? "#FFFFFF" : colour} d={`M${i * 10} .7h10v9.6h-1v1h-8v-1h-1z`} />
          <path fill="#2A1C18" fillOpacity=".16" d={`M${i * 10} 7.6h10v2.7h-1v1h-8v-1h-1z`} />
        </g>
      ))}
    </svg>
  );
}

export function Rays({ x = 28, y = 14 }: { x?: number; y?: number }) {
  return (
    <svg aria-hidden viewBox="-50 -50 100 100" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full">
      <g transform={`translate(${x} ${y})`}>
        <g className="rays">
          {Array.from({ length: 12 }, (_, i) => <path key={i} fill="#FFFFFF" fillOpacity=".28" transform={`rotate(${i * 30})`} d="M0 0L120 -15V15z" />)}
        </g>
      </g>
    </svg>
  );
}
