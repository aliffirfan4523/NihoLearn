import { PracticeFrame } from "@/components/practice/PracticeFrame";
import { Round } from "@/components/practice/Round";
import { LevelLine } from "@/components/ui/LevelLine";
import { SegmentedLinks } from "@/components/ui/Segmented";
import { requireUser } from "@/lib/auth";
import { studyLevel } from "@/lib/level";
import { pick, pickLevel, type Query } from "@/lib/practice/links";
import { getWordRound } from "@/lib/practice/server";
import { WORD_WAYS } from "@/lib/practice/words";
import { formatLevel, jlptLevels } from "@/lib/routes";

export const metadata = { title: "Word practice | NihoLearn" };

export default async function WordPracticePage({ searchParams }: { searchParams: Promise<{ level?: Query; way?: Query }> }) {
  const user = await requireUser();
  const query = await searchParams;
  const level = pickLevel(query.level ?? studyLevel(user.japaneseLevel).toLowerCase());
  const way = pick(query.way, WORD_WAYS.map((w) => w.value));
  const link = (toLevel: string, toWay: string) => `/practice/vocabulary?level=${toLevel}&way=${toWay}`;
  const steps = await getWordRound(user.id, formatLevel(level), way);

  return (
    <PracticeFrame art="cards" title="Word practice" intro={way === "type" ? "Ten words to recall. Type each in kana or in English letters." : "Ten words. The ones you are learning come first, then new ones from the level you pick."}>
      <LevelLine label="Level" stops={jlptLevels.map((l) => ({ label: formatLevel(l), href: link(l, way) }))} current={link(level, way)} />
      <SegmentedLinks label="Direction" items={WORD_WAYS.map((w) => ({ label: w.label, href: link(level, w.value) }))} current={link(level, way)} />
      <Round key={crypto.randomUUID()} steps={steps} userId={user.id} activity="words" />
    </PracticeFrame>
  );
}
