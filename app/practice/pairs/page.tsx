import { Pairs } from "@/components/practice/Pairs";
import { PracticeFrame } from "@/components/practice/PracticeFrame";
import { requireUser } from "@/lib/auth";
import { backFrom, getGamePool, getResults } from "@/lib/practice/games";
import type { Query } from "@/lib/practice/links";
import type { Pair } from "@/lib/practice/pairs";

export const metadata = { title: "Pairs | NihoLearn" };

const firstOf = (list: string) => list.split(/;\s*/)[0];

export default async function PairsPage({ searchParams }: { searchParams: Promise<{ stage?: Query }> }) {
  const user = await requireUser();
  const [pool, results] = await Promise.all([getGamePool(user, (await searchParams).stage), getResults(user.id, "pairs")]);
  const letters = pool.kana.map((k): Pair => ({ id: k.character, japanese: k.character, latin: k.romaji }));
  const words = pool.words.map((w): Pair => {
    const [japanese, reading] = [firstOf(w.word), firstOf(w.reading).replace(/\s*\(.*\)$/, "")];
    return { id: w.id, japanese, reading: reading === japanese ? undefined : reading, latin: firstOf(w.meaning) };
  });
  const turns = results.map((r) => r.total);
  const back = backFrom(pool);

  return (
    <PracticeFrame art="pairs" title="Pairs" intro="Turn over two cards at a time. Match each letter with its sound, or each word with its meaning." back={back}>
      <Pairs back={back} letters={letters} words={words} startWith={letters.length > 0 ? "letters" : "words"} best={turns.length > 0 ? Math.min(...turns) : null} />
    </PracticeFrame>
  );
}
