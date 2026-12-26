// The letters and words the six ways are made from.
import { prisma } from "@/lib/db";
import { getSingleKana } from "@/lib/path/server";
import { letterOrder, type LessonPlan, type Letter } from "@/lib/reviews/lesson";
import { tidyMeaning } from "@/lib/reviews/server";
import { lessonDrills, type Drill, type KanaWord } from "./ways";

export async function getKanaWords(): Promise<KanaWord[]> {
  const rows = await prisma.vocabulary.findMany({ where: { level: "N5" }, select: { reading: true, meaning: true }, orderBy: { id: "asc" } });
  const words = new Map(rows.map((r) => [r.reading, tidyMeaning(r.meaning.split(";")[0])]));
  return [...words].map(([reading, meaning]) => ({ reading, meaning }));
}

/** Practice for the letters this lesson teaches. Letters tried from memory first are left alone. */
export async function loadDrills(plan: LessonPlan): Promise<Drill[]> {
  const fresh = plan.fresh.filter((item): item is Letter => item.kind === "kana" && !item.tryFirst);
  if (!fresh.length) return [];
  const [kana, words] = await Promise.all([getSingleKana(), getKanaWords()]);
  const all = letterOrder(kana);
  const last = Math.max(...fresh.map((f) => all.findIndex((k) => k.id === f.itemId)));
  const letters = fresh.map((f) => ({ ...f, type: f.script, row: all.find((k) => k.id === f.itemId)!.row }));
  return lessonDrills(letters, all, all.slice(0, last + 1), words);
}
