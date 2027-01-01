// The song stories are read in one take each: a recording of the voice alone, as long as the song, with every line
// at its own moment in it. It is played together with the song, which stays `songLevel` of its own loudness, so
// the two sound as they were mixed and each can still be turned up or down. A new recording needs a new name.
import data from "./performances.json";

export interface Performance {
  voice: string;
  songLevel: number;
  /** Where each line starts and ends, in seconds into the recording and the song. */
  lines: [number, number][];
}

const RECORDED = data as unknown as Record<string, { file: string; level: number; lines: [number, number][] }>;

export function performanceOf(storyId: string): Performance | null {
  const found = RECORDED[storyId];
  return found ? { voice: `/voices/performance/${found.file}-1.mp3`, songLevel: found.level, lines: found.lines } : null;
}

/** How long before its line the screen moves to it. */
const EARLY = 0.3;

export function lineAt(lines: [number, number][], seconds: number): number {
  return Math.max(0, lines.findLastIndex(([start]) => start <= seconds + EARLY));
}
