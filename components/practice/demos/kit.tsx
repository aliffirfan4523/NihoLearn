"use client";

import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { PixelLayers } from "@/components/street/PixelLayers";
import type { Picture } from "@/lib/street/scenery";
import { cn } from "@/lib/utils";
import "./demos.css";

// The pieces the moving previews on the game intros are drawn with. They are paper
// cards on a coloured stage, so their colours are the same day and night.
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

/** Counts 0 to count - 1, round and round. With movement off it stays on `rest`. */
export function useBeat(count: number, ms: number, rest = 0) {
  const still = useSyncExternalStore(watchStill, isStill, () => false);
  const [beat, setBeat] = useState(0);
  useEffect(() => {
    if (still) return;
    const timer = setInterval(() => setBeat((at) => (at + 1) % count), ms);
    return () => clearInterval(timer);
  }, [still, count, ms]);
  return still ? rest : beat;
}

/** The window the game plays in. Decorative: the line under the title says how to play. */
export function Scene({ colour, className, children }: { colour: string; className?: string; children: ReactNode }) {
  return (
    <div aria-hidden className={cn("size-full", className)} style={{ backgroundColor: colour }}>
      <svg viewBox="0 0 200 120" className="block h-[136px] w-full select-none md:h-full md:min-h-[340px]" fill="none" strokeLinecap="round" strokeLinejoin="round">
        {children}
      </svg>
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
export function Pop({ x, y, delay = 0, fill = CORAL }: { x: number; y: number; delay?: number; fill?: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {[[0, -1], [0.7, -0.7], [1, 0], [0.7, 0.7], [0, 1], [-0.7, 0.7], [-1, 0], [-0.7, -0.7]].map(([dx, dy], i) => (
        <rect key={i} x={-1.5} y={-1.5} width={3} height={3} fill={i % 2 ? "#FFFFFF" : fill} stroke={INK} strokeWidth={0.5} className="demo-pop" style={{ "--x": `${dx * 14}px`, "--y": `${dy * 14}px`, animationDelay: `${delay}s` } as React.CSSProperties} />
      ))}
    </g>
  );
}
