import { PracticeFrame } from "@/components/practice/PracticeFrame";
import { Round } from "@/components/practice/Round";
import { LevelLine } from "@/components/ui/LevelLine";
import { SegmentedLinks } from "@/components/ui/Segmented";
import { requireUser } from "@/lib/auth";
import { studyLevel } from "@/lib/level";
import { pick, pickLevel, type Query } from "@/lib/practice/links";
import { getKanjiMeaningRound, getKanjiReadingRound } from "@/lib/practice/server";
import { formatLevel, jlptLevels } from "@/lib/routes";

export const metadata = { title: "Kanji quiz | NihoLearn" };

const ASKS = [
  { value: "meaning", label: "Meaning" },
  { value: "reading", label: "Reading" },
] as const;

export default async function KanjiQuizPage({ searchParams }: { searchParams: Promise<{ level?: Query; ask?: Query }> }) {
  const user = await requireUser();
  const query = await searchParams;
  const level = pickLevel(query.level ?? studyLevel(user.japaneseLevel).toLowerCase());
  const ask = pick(query.ask, ASKS.map((a) => a.value));
  const link = (toLevel: string, toAsk: string) => `/practice/kanji-quiz?level=${toLevel}&ask=${toAsk}`;
  const steps = await (ask === "meaning" ? getKanjiMeaningRound : getKanjiReadingRound)(formatLevel(level));

  return (
    <PracticeFrame art="kanji" title="Kanji quiz" intro={ask === "meaning" ? "See a kanji and pick what it means." : "See a word written in kanji and pick how it is read."}>
      <LevelLine label="Level" stops={jlptLevels.map((l) => ({ label: formatLevel(l), href: link(l, ask) }))} current={link(level, ask)} />
      <SegmentedLinks label="Ask for" items={ASKS.map((a) => ({ label: a.label, href: link(level, a.value) }))} current={link(level, ask)} />
      <Round key={crypto.randomUUID()} steps={steps} userId={user.id} activity="kanji-quiz" />
    </PracticeFrame>
  );
}
