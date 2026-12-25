/**
 * The town's quest log: the main story and side quests share it.
 *
 * A quest is a list of steps. A step waits at a person (by name) or a room (by id). Talking to the person, or going
 * into the room, plays the step's lines, then its tasks, then the lines after. Progress is kept in the town's save.
 * To add quests, write them as data and pass them to `registerQuests` before the game starts. See chapters.ts.
 */
import type { Save } from "../rooms/api";
import type { Line } from "../areas/api";

export type { Line };

export type Task =
  /** Write each letter with the app's stroke checker: once over the pale guide, then from memory. */
  | { kind: "write"; chars: string; why: string }
  /** Pick the right answer. `listen` hides the words until it is answered. Answers are [Japanese, reading and meaning]. */
  | { kind: "choose"; q: Line; right: [string, string]; wrong: [string, string][]; listen?: boolean; then?: Line; also?: { reply: [string, string]; then: Line }[] };

export interface Step {
  at: { person: string } | { room: string };
  /** One short English sentence: what to do now. */
  goal: string;
  /** Who speaks in `say` and `after`. Default: the person in `at`. */
  who?: string;
  say: Line[];
  tasks?: Task[];
  after?: Line[];
}

export interface Quest {
  id: string;
  kind: "story" | "side";
  title: string;
  ja: string;
  /** Quests that must be finished before this one shows. */
  needs?: string[];
  steps: Step[];
  /** Paid once, on finishing. */
  yen?: number;
  /** Zones (by name in zones.ts) and regions (by id) that stay shut until this quest is finished. */
  opens?: string[];
  /** What the player is told on finishing. */
  end: string;
}

const quests: Quest[] = [];
export function registerQuests(list: Quest[]) {
  for (const q of list) if (!quests.some((other) => other.id === q.id)) quests.push(q);
}
export const allQuests = () => quests;

type Flags = Save["flags"];
const AT = "story_at", TRACKED = "story_tracked", OPEN = "story_open";
const steps = (flags: Flags) => (flags[AT] ?? {}) as Record<string, number>;

export const stepOf = (flags: Flags, q: Quest) => Math.min(steps(flags)[q.id] ?? 0, q.steps.length);
export const isDone = (flags: Flags, q: Quest) => stepOf(flags, q) >= q.steps.length;
export const isShown = (flags: Flags, q: Quest) => (q.needs ?? []).every((id) => quests.some((n) => n.id === id && isDone(flags, n)));
export function advance(flags: Flags, q: Quest) {
  flags[AT] = { ...steps(flags), [q.id]: stepOf(flags, q) + 1 };
}
export const active = (flags: Flags) => quests.filter((q) => isShown(flags, q) && !isDone(flags, q));
/** The quest being followed: the one chosen in the log, or else the story. */
export function tracked(flags: Flags): Quest | undefined {
  const open = active(flags);
  return open.find((q) => q.id === flags[TRACKED]) ?? open.find((q) => q.kind === "story") ?? open[0];
}
export function track(flags: Flags, id: string) {
  flags[TRACKED] = id;
}
/** Which quest, if any, is waiting for this person or room. The followed one comes first. */
export function waiting(flags: Flags, at: { person?: string; room?: string }): Quest | undefined {
  const here = (q: Quest) => {
    const step = q.steps[stepOf(flags, q)];
    return "person" in step.at ? step.at.person === at.person : step.at.room === at.room;
  };
  const first = tracked(flags);
  return first && here(first) ? first : active(flags).find(here);
}

/* ── What is still shut ── */
/** Everything opened at once, for trying the town without playing the story. */
export const allOpen = (flags: Flags) => flags[OPEN] === true;
export function setAllOpen(flags: Flags, on: boolean) {
  flags[OPEN] = on;
}
/** The quest that must be finished to get into this zone or region, or undefined when the way is free. */
export function lockOn(flags: Flags, place: string): Quest | undefined {
  if (allOpen(flags)) return undefined;
  return quests.find((q) => q.opens?.includes(place) && !isDone(flags, q));
}
