import { VocabProgressView } from "@/components/vocabulary/VocabProgressView";
import { requireUser } from "@/lib/auth";
import { getLevelProgress } from "@/lib/services/level-progress";
import { getVocabWithProgress } from "@/lib/services/vocab-data";

export const metadata = {
  title: "Vocabulary Progress | NihoLearn",
  description: "Track your JLPT vocabulary from N5 to N1.",
};

export default async function VocabularyProgressPage() {
  const user = await requireUser();
  const [words, levels] = await Promise.all([
    getVocabWithProgress(user.id, "N5", 100),
    getLevelProgress(user.id),
  ]);

  return (
    <VocabProgressView
      initialWords={words}
      initialLevel="n5"
      levelTotals={levels.map(({ level, vocabMastered, vocabTotal }) => ({
        level,
        mastered: vocabMastered,
        total: vocabTotal,
      }))}
    />
  );
}
