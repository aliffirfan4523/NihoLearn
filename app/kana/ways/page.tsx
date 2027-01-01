import { WaysToLearn } from "@/components/learn/WaysToLearn";
import { PracticeFrame } from "@/components/practice/PracticeFrame";
import { requireUser } from "@/lib/auth";
import { getKanaWords } from "@/lib/learn/ways-server";
import { pick, type Query } from "@/lib/practice/links";
import { getSingleKana } from "@/lib/path/server";
import { letterOrder } from "@/lib/reviews/lesson";

export const metadata = { title: "Six ways to learn | NihoLearn" };

export default async function WaysPage({ searchParams }: { searchParams: Promise<{ script?: Query; row?: Query }> }) {
  const user = await requireUser();
  const params = await searchParams;
  const script = pick(params.script, ["hiragana", "katakana"]);
  const [kana, words] = await Promise.all([getSingleKana(), getKanaWords()]);
  const all = letterOrder(kana).map(({ character, romaji, type, row }) => ({ character, romaji, type, row }));

  return (
    <PracticeFrame art="brush" title="Six ways to learn" back={{ href: script === "katakana" ? "/kana/katakana" : "/kana", label: `Back to ${script}` }}>
      <WaysToLearn userId={user.id} kana={all} words={words} script={script} startRow={typeof params.row === "string" ? params.row : "a"} />
    </PracticeFrame>
  );
}
