import { notFound } from "next/navigation";
import { getStage, type Stage } from "./stages";

/** Reads a stage number from the address, or shows the not-found page. */
export function readStage(value: string): Stage {
  const stage = /^\d{1,2}$/.test(value) ? getStage(Number(value)) : undefined;
  if (!stage) notFound();
  return stage;
}
