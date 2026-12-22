import { PracticeFrame } from "@/components/practice/PracticeFrame";
import { Shiritori } from "@/components/practice/Shiritori";
import { requireUser } from "@/lib/auth";
import { backFrom, getChainWords, getGamePool, getResults, mostRight } from "@/lib/practice/games";
import { toChainWords } from "@/lib/practice/shiritori";

export const metadata = { title: "Shiritori with Tama | NihoLearn" };

export default async function ShiritoriPage() {
  const user = await requireUser();
  const [pool, chain, results] = await Promise.all([getGamePool(user, undefined), getChainWords(), getResults(user.id, "shiritori")]);
  const back = backFrom(pool);

  return (
    <PracticeFrame art="shiritori"
      title="Shiritori with Tama"
      back={back}
      intro={<>Start with the letter Tama&apos;s word ends on. A word that ends in <span lang="ja">ん</span> loses. People play with nouns, but here any word on our list counts.</>}
    >
      <Shiritori back={back} known={toChainWords(pool.words)} all={chain.all} rare={chain.rare} best={mostRight(results)} />
    </PracticeFrame>
  );
}
