import { Dictation } from "@/components/practice/Dictation";
import { PracticeFrame } from "@/components/practice/PracticeFrame";
import { SegmentedLinks } from "@/components/ui/Segmented";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

export const metadata = { title: "Dictation | NihoLearn" };

const LEVELS = ["N5", "N4", "N3"];
const link = (level: string) => (level === "N5" ? "/practice/dictation" : `/practice/dictation?level=${level}`);

export default async function DictationPage({ searchParams }: { searchParams: Promise<{ level?: string | string[] }> }) {
  await requireUser();
  const asked = (await searchParams).level;
  const level = LEVELS.find((l) => l === asked) ?? "N5";
  const sentences = await prisma.dictationExercise.findMany({
    where: { level },
    select: { id: true, japanese: true, reading: true, translation: true },
    orderBy: { id: "asc" },
  });
  return (
    <PracticeFrame art="dictation" title="Dictation" intro="Listen to a sentence and write what you hear.">
      <SegmentedLinks label="Level" items={LEVELS.map((l) => ({ label: l, href: link(l) }))} current={link(level)} />
      <Dictation key={level} sentences={sentences} />
    </PracticeFrame>
  );
}
