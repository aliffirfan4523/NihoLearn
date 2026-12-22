"use client";

import { useRef, useState, type PointerEvent } from "react";
import type { Point } from "@/lib/strokes";

/** Side of the box strokes are measured in. */
export const BOX = 109;

function pointsFrom(event: PointerEvent<SVGSVGElement>): Point[] {
  const box = event.currentTarget.getBoundingClientRect();
  const steps = event.nativeEvent.getCoalescedEvents?.() ?? [];
  return (steps.length > 0 ? steps : [event.nativeEvent]).map(({ clientX, clientY }) => [
    ((clientX - box.left) / box.width) * BOX,
    ((clientY - box.top) / box.height) * BOX,
  ]);
}

/**
 * Drawing one stroke at a time on an SVG with a 109 x 109 box.
 * `onStroke` gets each finished stroke, and returns true to leave it on the screen.
 */
export function usePen(enabled: boolean, onStroke: (stroke: Point[]) => boolean) {
  /** The stroke under the pen, or the one left on the screen. */
  const [live, setLive] = useState<Point[]>([]);
  const [drawing, setDrawing] = useState(false);
  const pen = useRef<{ id: number; points: Point[] } | null>(null);

  function onPointerDown(event: PointerEvent<SVGSVGElement>) {
    // Ignore a resting palm or second finger, and right clicks.
    if (!enabled || pen.current || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    pen.current = { id: event.pointerId, points: pointsFrom(event) };
    setDrawing(true);
    setLive(pen.current.points);
  }

  function onPointerMove(event: PointerEvent<SVGSVGElement>) {
    if (pen.current?.id !== event.pointerId) return;
    pen.current.points = [...pen.current.points, ...pointsFrom(event)];
    setLive(pen.current.points);
  }

  function onPointerUp(event: PointerEvent<SVGSVGElement>) {
    if (pen.current?.id !== event.pointerId) return;
    const { points } = pen.current;
    pen.current = null;
    setDrawing(false);
    if (!onStroke(points)) setLive([]);
  }

  function onPointerCancel(event: PointerEvent<SVGSVGElement>) {
    if (pen.current?.id !== event.pointerId) return;
    pen.current = null;
    setDrawing(false);
    setLive([]);
  }

  return { live, drawing, clear: () => setLive([]), handlers: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel } };
}
