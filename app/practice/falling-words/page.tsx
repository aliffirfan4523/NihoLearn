import { FallingWords } from "@/components/practice/FallingWords";
import { PracticeFrame } from "@/components/practice/PracticeFrame";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { BASIC_ROWS } from "@/lib/kana-groups";
import { getStageKana, getStageWords } from "@/lib/path/server";
import { getStage } from "@/lib/path/stages";
import type { Query } from "@/lib/practice/links";
import { getGameWords } from "@/lib/practice/server";

export const metadata = { title: "Falling words | NihoLearn" };

export default async function FallingWordsPage({ searchParams }: { searchParams: Promise<{ stage?: Query }> }) {
  await requireUser();
  const stage = getStage(Number((await searchParams).stage));
  if (stage) {
    const [kana, words] = await Promise.all([getStageKana(stage), getStageWords(stage)]);
    return (
      <PracticeFrame title="Falling words" intro={`Only what stage ${stage.number} teaches. Answer before it lands next to Tama.`} back={{ href: `/path/${stage.number}`, label: stage.title }}>
        <FallingWords kana={kana} words={words} stage={stage.letters ? stage.letters.script : "words"} />
      </PracticeFrame>
    );
  }
  const [kana, words] = await Promise.all([
    prisma.kana.findMany({ where: { row: { in: BASIC_ROWS } }, select: { character: true, romaji: true, type: true, row: true } }),
    getGameWords(),
  ]);

  return (
    <PracticeFrame title="Falling words" intro="Answer before a word lands next to Tama. You have three hearts, and it gets faster.">
      <FallingWords kana={kana} words={words} />
    </PracticeFrame>
  );
}
