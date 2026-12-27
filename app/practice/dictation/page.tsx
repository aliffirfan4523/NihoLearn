import { Dictation } from "@/components/practice/Dictation";
import { PracticeFrame } from "@/components/practice/PracticeFrame";
import { LevelLine } from "@/components/ui/LevelLine";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { studyLevel } from "@/lib/level";
import { dictationRound } from "@/lib/practice/dictation";
import { HEARD_LEVELS } from "@/lib/practice/listening";

export const metadata = { title: "Dictation | NihoLearn" };

export default async function DictationPage({ searchParams }: { searchParams: Promise<{ level?: string | string[] }> }) {
  const user = await requireUser();
  const asked = (await searchParams).level;
  const own = studyLevel(user.japaneseLevel);
  const level = HEARD_LEVELS.find((l) => l === asked) ?? own;
  const link = (to: string) => (to === own ? "/practice/dictation" : `/practice/dictation?level=${to}`);
  const stored = await prisma.dictationExercise.findMany({
    where: { level },
    select: { id: true, japanese: true, reading: true, translation: true },
    orderBy: { id: "asc" },
  });
  const sentences = dictationRound(level, stored);
  return (
    <PracticeFrame art="dictation" title="Dictation" intro="Listen to a sentence and write what you hear.">
      <LevelLine label="Level" stops={HEARD_LEVELS.map((l) => ({ label: l, href: link(l) }))} current={link(level)} />
      <Dictation key={sentences.map((s) => s.id).join()} sentences={sentences} userId={user.id} />
    </PracticeFrame>
  );
}
