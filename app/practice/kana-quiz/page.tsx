import { KanaQuiz } from "@/components/practice/KanaQuiz";
import { PracticeFrame } from "@/components/practice/PracticeFrame";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

export const metadata = { title: "Kana quiz | NihoLearn" };

export default async function KanaQuizPage() {
  const user = await requireUser();
  const kana = await prisma.kana.findMany({ orderBy: { id: "asc" }, select: { character: true, romaji: true, type: true, row: true } });

  return (
    <PracticeFrame art="quiz" title="Kana quiz" intro="Pick the rows you want. You don't need to have learned them first.">
      <KanaQuiz kana={kana} userId={user.id} />
    </PracticeFrame>
  );
}
