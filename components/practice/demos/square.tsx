"use client";

import { Card, INK } from "./kit";

/** A practice square with its dashed guides, `side` wide, holding a letter's strokes. */
export function Square({ x, y, side, children }: { x: number; y: number; side: number; children: React.ReactNode }) {
  return (
    <>
      <Card x={x} y={y} w={side} h={side} />
      <g transform={`translate(${x} ${y}) scale(${side / 109})`}>
        <path d="M54.5 0V109M0 54.5H109" stroke="#A98BEB" strokeWidth={1} strokeDasharray="3 3" />
        {children}
      </g>
    </>
  );
}

/** A stroke as far as it has been written, `done` from 0 to 1. */
export function Stroke({ d, done, colour = INK }: { d: string; done: number; colour?: string }) {
  if (done <= 0) return null;
  return <path className="demo-ink" d={d} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - done} stroke={colour} strokeWidth={7} />;
}
