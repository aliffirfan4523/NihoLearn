import { FallingWords } from "@/components/practice/FallingWords";
import { PracticeFrame } from "@/components/practice/PracticeFrame";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { BASIC_ROWS } from "@/lib/kana-groups";
import { backFrom, getGamePool } from "@/lib/practice/games";
import type { Query } from "@/lib/practice/links";
import { fitsGame, getGameWords } from "@/lib/practice/server";

export const metadata = { title: "Falling words | NihoLearn" };

export default async function FallingWordsPage({ searchParams }: { searchParams: Promise<{ stage?: Query }> }) {
  const user = await requireUser();
  const pool = await getGamePool(user, (await searchParams).stage);
  const mine = { kana: pool.kana, words: pool.words.filter(fitsGame) };
  const { stage } = pool;
  const back = backFrom(pool);
  if (stage) {
    return (
      <PracticeFrame art="falling" title="Falling words" intro={`Only what stage ${stage.number} teaches. Answer before it lands next to Tama.`} back={back}>
        <FallingWords {...mine} stage={stage.letters ? stage.letters.script : "words"} back={back} />
      </PracticeFrame>
    );
  }
  const [kana, words] = await Promise.all([
    prisma.kana.findMany({ where: { row: { in: BASIC_ROWS } }, select: { character: true, romaji: true, type: true, row: true } }),
    getGameWords(),
  ]);

  return (
    <PracticeFrame art="falling" title="Falling words" intro="Answer before a word lands next to Tama. You have three hearts, and it gets faster." back={back}>
      <FallingWords kana={kana} words={words} mine={mine} back={back} />
    </PracticeFrame>
  );
}
