import { DrawLookup, type Entry } from "@/components/draw/DrawLookup";
import { BackLink } from "@/components/learn/BackLink";
import { SourcesLink } from "@/components/learn/SourcesLink";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { kanaPaths } from "@/lib/strokes";

export const metadata = { title: "Draw to look up | NihoLearn" };

export default async function DrawPage() {
  await requireUser();
  const [kana, kanji] = await Promise.all([
    prisma.kana.findMany({ where: { character: { in: Object.keys(kanaPaths) } }, select: { character: true, romaji: true } }),
    prisma.kanji.findMany({ select: { character: true, meaning: true, jlpt: true } }),
  ]);
  // Sent with the page, so that a match can be named the moment it is found.
  const entries: Record<string, Entry> = Object.fromEntries([
    ...kana.map((row) => [row.character, [row.romaji]]),
    ...kanji.map((row) => [row.character, [row.meaning.split(";")[0], row.jlpt.toLowerCase()]]),
  ]);

  return (
    <div className="flex flex-col gap-4 lg:gap-6">
      <BackLink href="/practice?show=drills">Back to Practice</BackLink>
      <h1 className="font-sign text-[30px] leading-none lg:text-[44px]">Draw to look up</h1>
      <DrawLookup entries={entries} />
      <SourcesLink />
    </div>
  );
}
