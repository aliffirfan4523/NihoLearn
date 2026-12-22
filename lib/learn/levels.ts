import { notFound } from "next/navigation";
import { formatLevel, jlptLevels, type JlptLevelSlug } from "@/lib/routes";
import type { JLPTLevel } from "@/types";

/** Checks a level from the address, or shows the not-found page. */
export function readLevel(slug: string): { slug: JlptLevelSlug; label: JLPTLevel } {
  if (!jlptLevels.includes(slug as JlptLevelSlug)) notFound();
  return { slug: slug as JlptLevelSlug, label: formatLevel(slug) as JLPTLevel };
}
