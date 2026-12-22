"use client";

import { useRef, type PointerEvent } from "react";
import type { Pad } from "@/components/street/walk/Stage";

const REACH = 34;
/** How far the stick moves before Tama does. */
const SLACK = 10;

/** A stick to push left or right with the thumb. */
export function Joystick({ press, isSideways }: { press: (pad: Pad, down: boolean) => void; isSideways: () => boolean }) {
  const knob = useRef<HTMLSpanElement>(null);
  const held = useRef<Pad | null>(null);

  function lean(way: Pad | null) {
    if (held.current === way) return;
    if (held.current) press(held.current, false);
    if (way) press(way, true);
    held.current = way;
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const box = event.currentTarget.getBoundingClientRect();
    const right = event.clientX - box.left - box.width / 2;
    const down = event.clientY - box.top - box.height / 2;
    const [x, y] = (isSideways() ? [down, -right] : [right, down]).map((far) => Math.max(-REACH, Math.min(REACH, far)));
    knob.current!.style.translate = `${x}px ${y}px`;
    lean(x > SLACK ? "right" : x < -SLACK ? "left" : null);
  }

  return (
    <div
      role="img"
      aria-label="Joystick. Push it left or right to walk."
      className="px pointer-events-auto flex size-28 touch-none items-center justify-center bg-sheet/85"
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        move(event);
      }}
      onPointerMove={move}
      onLostPointerCapture={() => {
        knob.current!.style.translate = "";
        lean(null);
      }}
      onContextMenu={(event) => event.preventDefault()}
    >
      <svg aria-hidden viewBox="0 0 28 28" shapeRendering="crispEdges" className="absolute size-28 text-muted"><path fill="currentColor" d="M2 14h1v-1h1v-1h1v4h-1v-1h-1v-1h-1zM26 14h-1v-1h-1v-1h-1v4h1v-1h1v-1h1z" /></svg>
      <span ref={knob} className="px-key relative block size-14 bg-main" />
    </div>
  );
}
