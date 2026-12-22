import { Prop } from "@/components/street/Pixels";
import { cloud, fuji, sun, tree } from "@/lib/street/scenery";

/** The sky the words fall from. */
export function FallingSky() {
  return (
    <svg aria-hidden viewBox="0 0 110 84" preserveAspectRatio="xMidYMax slice" shapeRendering="crispEdges" className="absolute inset-0 size-full">
      {[0, 24, 44, 60].map((y, i) => <rect key={y} y={y} width="110" height="84" fill={`var(--scene-sky-${i + 1})`} />)}
      <Prop picture={sun()} x={72} foot={34} scale={0.8} />
      <Prop picture={fuji()} x={8} foot={74} />
      <g className="street-day">
        {[[4, 14], [58, 20], [30, 32]].map(([x, foot], i) => <g key={x} className="street-cloud" style={{ animationDelay: `${-i * 5}s` }}><Prop picture={cloud()} x={x} foot={foot} /></g>)}
      </g>
      <path fill="var(--scene-hill)" d={Array.from({ length: 10 }, (_, i) => `M${i * 12} ${66 + (i % 3) * 2}h12v14h-12z`).join("")} />
      <Prop picture={tree("blossom")} x={-6} foot={76} scale={0.9} />
      <Prop picture={tree("maple")} x={92} foot={76} />
      <rect y={75} width="110" height="9" fill="var(--scene-road)" />
      <path fill="var(--scene-kerb)" d="M0 75h110v1h-110z" />
    </svg>
  );
}
