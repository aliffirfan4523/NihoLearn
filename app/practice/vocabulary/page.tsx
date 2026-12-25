import { PracticeFrame } from "@/components/practice/PracticeFrame";
import { Round } from "@/components/practice/Round";
import { LevelLine } from "@/components/ui/LevelLine";
import { SegmentedLinks } from "@/components/ui/Segmented";
import { requireUser } from "@/lib/auth";
import { pick, pickLevel, type Query } from "@/lib/practice/links";
import { getWordRound } from "@/lib/practice/server";
import type { WordWay } from "@/lib/practice/words";
import { formatLevel, jlptLevels } from "@/lib/routes";

export const metadata = { title: "Word practice | NihoLearn" };

const WAYS: { value: WordWay; label: string }[] = [
  { value: "meaning", label: "Japanese to English" },
  { value: "japanese", label: "English to Japanese" },
];

export default async function WordPracticePage({ searchParams }: { searchParams: Promise<{ level?: Query; way?: Query }> }) {
  const user = await requireUser();
  const query = await searchParams;
  const level = pickLevel(query.level);
  const way = pick(query.way, WAYS.map((w) => w.value));
  const link = (toLevel: string, toWay: string) => `/practice/vocabulary?level=${toLevel}&way=${toWay}`;
  const steps = await getWordRound(user.id, formatLevel(level), way);

  return (
    <PracticeFrame art="cards" title="Word practice" intro="Ten words. The ones you are learning come first, then new ones from the level you pick.">
      <LevelLine label="Level" stops={jlptLevels.map((l) => ({ label: formatLevel(l), href: link(l, way) }))} current={link(level, way)} />
      <SegmentedLinks label="Direction" items={WAYS.map((w) => ({ label: w.label, href: link(level, w.value) }))} current={link(level, way)} />
      <Round key={crypto.randomUUID()} steps={steps} userId={user.id} activity="words" />
    </PracticeFrame>
  );
}
