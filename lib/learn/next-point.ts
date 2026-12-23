import type { Marked } from "./status";

export interface MarkedPoint { id: string; mark: Marked }

/** The point to study next: the first not started after `after`, then any not started, then the first still being learned. */
export function nextPoint<T extends MarkedPoint>(points: T[], after?: string): T | undefined {
  const from = points.findIndex((point) => point.id === after) + 1;
  const inOrder = [...points.slice(from), ...points.slice(0, from)].filter((point) => point.id !== after);
  return inOrder.find((point) => point.mark === "unlearned") ?? inOrder.find((point) => point.mark === "reviewing");
}
