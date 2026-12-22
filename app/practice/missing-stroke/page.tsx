import { MissingStroke } from "@/components/practice/MissingStroke";
import { PracticeFrame } from "@/components/practice/PracticeFrame";
import { requireUser } from "@/lib/auth";
import { NOT_ASKED } from "@/lib/path/stages";
import { backFrom, getGamePool, getResults, mostRight } from "@/lib/practice/games";
import type { Query } from "@/lib/practice/links";
import { canLoseStroke } from "@/lib/practice/missing";

export const metadata = { title: "Missing stroke | NihoLearn" };

export default async function MissingStrokePage({ searchParams }: { searchParams: Promise<{ stage?: Query }> }) {
  const user = await requireUser();
  const { stage } = await searchParams;
  const [asked, results] = await Promise.all([getGamePool(user, stage), getResults(user.id, "missing-stroke")]);
  // Later stages teach no letters, so every letter reached is used there.
  const pool = asked.kana.length > 0 ? asked : await getGamePool(user, undefined);
  const letters = pool.kana.filter((k) => canLoseStroke(k.character) && !NOT_ASKED.includes(k.character)).map(({ character, romaji }) => ({ character, romaji }));
  const back = backFrom(asked);

  return (
    <PracticeFrame art="missing" title="Missing stroke" intro="Each letter has lost one stroke. Draw it back, in the right place and the right direction." back={back}>
      <MissingStroke back={back} letters={letters} best={mostRight(results)} />
    </PracticeFrame>
  );
}
