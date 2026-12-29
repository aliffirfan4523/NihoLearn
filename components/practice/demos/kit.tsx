"use client";

import { useEffect, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { PixelLayers } from "@/components/street/PixelLayers";
import { picture, type Picture } from "@/lib/street/scenery";
import "./demos.css";

// The pieces the game intros are drawn with: a finger plays each game on a paper
// stage, with a caption saying what it is doing. Colours are the same day and night.
export const INK = "#2A1C18";
export const CORAL = "#FF7F5C";
export const GOLD = "#FFB938";
export const CREAM = "#FFF3DC";
export const COCOA = "#4B2A20";

const isStill = () => document.documentElement.classList.contains("still");

function watchStill(change: () => void) {
  const watcher = new MutationObserver(change);
  watcher.observe(document.documentElement, { attributeFilter: ["class"] });
  return () => watcher.disconnect();
}

// The stage is redrawn ten times a second and the finger slides between those on a layer of its own,
// so an intro left open costs a cheap phone little.
const STEP = 100;

/** Milliseconds into a loop of `length` (a whole number of tenths of a second). With movement off it stays on `rest`. */
export function useClock(length: number, rest: number) {
  const still = useSyncExternalStore(watchStill, isStill, () => false);
  const [time, setTime] = useState(0);
  useEffect(() => {
    if (still) return;
    const timer = setInterval(() => setTime((t) => (t + STEP) % length), STEP);
    return () => clearInterval(timer);
  }, [still, length]);
  return still ? rest : time;
}

/** How far `t` is from `from` to `to`, 0 to 1. */
export const share = (t: number, from: number, to: number) => Math.min(1, Math.max(0, (t - from) / (to - from)));

/** True for the moment after each tap. */
export const tapped = (t: number, ...taps: number[]) => taps.some((at) => t >= at && t < at + 220);

export type Point = [x: number, y: number];
type Stop = [at: number, x: number, y: number];

/** Where the finger is: it glides from each stop to the next. */
export function glide(t: number, stops: Stop[]): Point {
  let from = stops[0];
  for (const to of stops) {
    if (t <= to[0]) {
      const p = share(t, from[0], to[0]);
      const eased = p * p * (3 - 2 * p);
      return [from[1] + (to[1] - from[1]) * eased, from[2] + (to[2] - from[2]) * eased];
    }
    from = to;
  }
  return [from[1], from[2]];
}

const hand = () =>
  picture("demo-hand", 12, 15, (g) => {
    g.art(0, 0, [
      "...kk.......",
      "..kwwk......",
      "..kwwk......",
      "..kwwk......",
      "..kwwk......",
      "..kwwkkk....",
      "..kwwkwwkk..",
      "..kwwkwwkwk.",
      "kkkwwwwwwwwk",
      "kwwkwwwwwwwk",
      ".kwwwwwwwwwk",
      "..kwwwwwwwwk",
      "..kwwwwwwwk.",
      "...kwwwwwwk.",
      "...kkkkkkkk.",
    ], { k: INK, w: "#FFFFFF" });
  });

/** The learner's finger, its tip at the point given. A ring shows while it presses. */
export function Finger({ at: [x, y], down = false }: { at: Point; down?: boolean }) {
  return (
    <svg viewBox="0 0 200 120" className="demo-finger" fill="none" style={{ "--x": x.toFixed(1), "--y": y.toFixed(1) } as CSSProperties}>
      {down && (
        <>
          <circle r={8} stroke={INK} strokeWidth={3} />
          <circle r={8} stroke="#FFFFFF" strokeWidth={1.5} />
        </>
      )}
      <Art picture={hand()} x={-5.6} y={down ? -1 : 0} scale={down ? 1.3 : 1.4} />
    </svg>
  );
}

/** The window the game plays in, and under it the step it is on. Decorative: the line under the title says how to play. */
export function Scene({ colour, step, caption, finger, children }: { colour: string; step: number; caption: string; finger: ReactNode; children: ReactNode }) {
  return (
    <div aria-hidden className="flex size-full flex-col" style={{ backgroundColor: colour }}>
      <div className="demo-stage h-[158px] select-none md:h-auto md:min-h-[300px] md:flex-1">
        <svg viewBox="0 0 200 120" className="block size-full" fill="none" strokeLinecap="round" strokeLinejoin="round">
          {children}
        </svg>
        {finger}
      </div>
      <p className="flex min-h-9 items-center gap-2 border-t-[3px] border-edge bg-white px-2.5 text-[15px] leading-tight font-black text-cocoa">
        <span className="flex size-6 shrink-0 items-center justify-center border-2 border-edge bg-start">{step}</span>
        {caption}
      </p>
    </div>
  );
}

/** A pixel card: a line on four sides leaves stepped corners, as .px does. */
export function Card({ x, y, w, h, fill = "#FFFFFF", line = 1.5 }: { x: number; y: number; w: number; h: number; fill?: string; line?: number }) {
  return (
    <>
      <path fill={INK} d={`M${x} ${y - line}h${w}v${line}h${line}v${h}h${-line}v${line}h${-w}v${-line}h${-line}v${-h}h${line}z`} />
      <rect x={x} y={y} width={w} height={h} fill={fill} />
    </>
  );
}

/** A key that can be tapped: gold while pressed, with its lip under it. */
export function Key({ x, y, w, h, down = false, fill = "#FFFFFF", size = 10, children }: { x: number; y: number; w: number; h: number; down?: boolean; fill?: string; size?: number; children: ReactNode }) {
  return (
    <g transform={down ? "translate(0 1.5)" : undefined}>
      <Card x={x} y={y} w={w} h={h} fill={down ? GOLD : fill} />
      {!down && <rect x={x} y={y + h - 3} width={w} height={3} fill={INK} opacity={0.22} />}
      <Word x={x + w / 2} y={y + h / 2 - 0.5} size={size} latin>{children}</Word>
    </g>
  );
}

/** Japanese or Latin words, centred on (x, y) unless told otherwise. */
export function Word({ x, y, size, fill = INK, anchor = "middle", latin = false, children }: { x: number; y: number; size: number; fill?: string; anchor?: "start" | "middle" | "end"; latin?: boolean; children: ReactNode }) {
  return (
    <text x={x} y={y} fontSize={size} fill={fill} textAnchor={anchor} dominantBaseline="central" lang={latin ? undefined : "ja"} className={latin ? "font-sans font-bold" : "font-kana font-semibold"}>
      {children}
    </text>
  );
}

/** A pixel picture, its top left corner at (x, y). */
export function Art({ picture, x, y, scale = 1 }: { picture: Picture; x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} shapeRendering="crispEdges">
      <PixelLayers layers={picture.layers} />
    </g>
  );
}

/** Eight bits flying out from a point, once. */
export function Pop({ x, y, fill = CORAL }: { x: number; y: number; fill?: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {[[0, -1], [0.7, -0.7], [1, 0], [0.7, 0.7], [0, 1], [-0.7, 0.7], [-1, 0], [-0.7, -0.7]].map(([dx, dy], i) => (
        <rect key={i} x={-1.5} y={-1.5} width={3} height={3} fill={i % 2 ? "#FFFFFF" : fill} stroke={INK} strokeWidth={0.5} className="demo-pop" style={{ "--x": `${dx * 16}px`, "--y": `${dy * 16}px` } as React.CSSProperties} />
      ))}
    </g>
  );
}
