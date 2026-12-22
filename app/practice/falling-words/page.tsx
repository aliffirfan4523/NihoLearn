import { FallingWords } from "@/components/practice/FallingWords";
import { PracticeFrame } from "@/components/practice/PracticeFrame";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { BASIC_ROWS } from "@/lib/kana-groups";
import { getGameWords } from "@/lib/practice/server";

export const metadata = { title: "Falling words | NihoLearn" };

export default async function FallingWordsPage() {
  await requireUser();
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
