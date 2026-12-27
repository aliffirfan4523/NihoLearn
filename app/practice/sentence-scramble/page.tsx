import { PracticeFrame } from "@/components/practice/PracticeFrame";
import { Round } from "@/components/practice/Round";
import { SegmentedLinks } from "@/components/ui/Segmented";
import { requireUser } from "@/lib/auth";
import { SENTENCE_LEVELS, sentenceHome, sentenceLevelName, type Query } from "@/lib/practice/links";
import { getOrderRound } from "@/lib/practice/server";

export const metadata = { title: "Sentence order | NihoLearn" };

const link = (level: string) => `/practice/sentence-scramble?level=${level}`;

export default async function SentenceOrderPage({ searchParams }: { searchParams: Promise<{ level?: Query }> }) {
  const user = await requireUser();
  const asked = (await searchParams).level;
  const level = SENTENCE_LEVELS.find((l) => l === asked) ?? sentenceHome(user.japaneseLevel);
  const steps = getOrderRound(sentenceLevelName(level));

  return (
    <PracticeFrame art="order" title="Sentence order" intro="Build a sentence from its pieces. Often more than one order is right.">
      <SegmentedLinks label="Kind of sentence" items={SENTENCE_LEVELS.map((l) => ({ label: sentenceLevelName(l), href: link(l) }))} current={link(level)} />
      <Round key={crypto.randomUUID()} steps={steps} userId={user.id} activity="sentence-scramble" />
    </PracticeFrame>
  );
}
