import { prisma } from "@/lib/db";

export interface Meaning {
  id: string;
  word: string;
  reading: string;
  meaning: string;
  level: string;
}

const first = (list: string) => list.split(/;\s*/)[0];

/** What NihoLearn's word list says each dictionary form means, the easiest level first. */
export async function meaningsOf(bases: string[]): Promise<Record<string, Meaning>> {
  if (bases.length === 0) return {};
  const rows = await prisma.vocabulary.findMany({
    where: { OR: [{ word: { in: bases } }, { reading: { in: bases } }, ...bases.map((base) => ({ word: { startsWith: `${base};` } }))] },
    orderBy: [{ level: "desc" }, { id: "asc" }],
  });
  return Object.fromEntries(
    bases.flatMap((base) => {
      // The way it is written counts before the way it sounds.
      const row = rows.find((r) => r.word.split(/;\s*/).includes(base)) ?? rows.find((r) => first(r.reading) === base);
      return row ? [[base, { id: row.id, word: first(row.word), reading: first(row.reading), meaning: row.meaning.replace(/;\s*/g, ", "), level: row.level }]] : [];
    }),
  );
}
