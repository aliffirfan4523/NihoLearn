// STAND-IN for the stroke checker branch (change 2). When combining, keep that
// branch's lib/strokes and components/trace and drop these files.
import { strokeData } from "@/components/kana/strokeData";

export type Point = [x: number, y: number];
export type TraceMode = "trace" | "memory";
export type MistakeKind = "order" | "direction" | "shape";
export type StrokeMistake = { stroke: number; kind: MistakeKind };
export type TraceResult = {
  character: string;
  mode: TraceMode;
  passed: boolean;
  helpUsed: boolean;
  mistakes: StrokeMistake[];
  ink: Point[][];
};

export function canTrace(character: string): boolean {
  return character in strokeData;
}

export function inkToPath(stroke: Point[]): string {
  return stroke.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join("");
}
