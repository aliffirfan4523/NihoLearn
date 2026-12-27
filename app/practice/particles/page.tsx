import { PracticeFrame } from "@/components/practice/PracticeFrame";
import { Round } from "@/components/practice/Round";
import { SegmentedLinks } from "@/components/ui/Segmented";
import { requireUser } from "@/lib/auth";
import { SENTENCE_LEVELS, sentenceHome, sentenceLevelName, type Query } from "@/lib/practice/links";
import { getParticleRound } from "@/lib/practice/server";

export const metadata = { title: "Particles | NihoLearn" };

const link = (level: string) => `/practice/particles?level=${level}`;

export default async function ParticlesPage({ searchParams }: { searchParams: Promise<{ level?: Query }> }) {
  const user = await requireUser();
  const asked = (await searchParams).level;
  const level = SENTENCE_LEVELS.find((l) => l === asked) ?? sentenceHome(user.japaneseLevel);
  const steps = await getParticleRound(sentenceLevelName(level));

  return (
    <PracticeFrame art="particle" title="Particles" intro="Pick the small word that holds the sentence together: は, が, を, に, で and more.">
      <SegmentedLinks label="Kind of sentence" items={SENTENCE_LEVELS.map((l) => ({ label: sentenceLevelName(l), href: link(l) }))} current={link(level)} />
      <Round key={crypto.randomUUID()} steps={steps} userId={user.id} activity="particles" />
    </PracticeFrame>
  );
}
