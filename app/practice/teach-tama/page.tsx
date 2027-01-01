import { NothingReady } from "@/components/practice/NothingReady";
import { PracticeFrame } from "@/components/practice/PracticeFrame";
import { TeachTama } from "@/components/practice/TeachTama";
import { requireUser } from "@/lib/auth";
import { NOT_ASKED } from "@/lib/path/stages";
import { backFrom, getGamePool, getResults, mostRight } from "@/lib/practice/games";
import type { Query } from "@/lib/practice/links";
import { subjects } from "@/lib/practice/teach-tama-subjects";
import { getTaught } from "@/lib/practice/teach-tama-server";

export const metadata = { title: "Teach Tama | NihoLearn" };

export default async function TeachTamaPage({ searchParams }: { searchParams: Promise<{ stage?: Query }> }) {
  const user = await requireUser();
  const { stage } = await searchParams;
  const [asked, results] = await Promise.all([getGamePool(user, stage), getResults(user.id, "teach-tama")]);
  // Later stages teach no letters, so every letter reached is used there.
  const pool = asked.kana.length > 0 ? asked : await getGamePool(user, undefined);
  const letters = pool.kana.filter((k) => !NOT_ASKED.includes(k.character));
  // A stage keeps to its own letters and words. From Practice, everything learned so far is in.
  const learned = asked.stage ? { words: asked.words, kanji: [] } : await getTaught(user.id, pool.words);
  const list = subjects({ letters, ...learned });
  const back = backFrom(asked);

  return (
    <PracticeFrame art="brush" title="Teach Tama" intro="Tama is learning to write. Watch, mark it, and show Tama where it went wrong." back={back}>
      {list.length > 0 ? (
        <TeachTama back={back} subjects={list} best={mostRight(results)} />
      ) : (
        <NothingReady title="No letters yet" href="/lesson" action="Go to your lesson">Do a lesson first, then you can mark Tama&apos;s writing.</NothingReady>
      )}
    </PracticeFrame>
  );
}
