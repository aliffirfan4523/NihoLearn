import { NothingReady } from "@/components/practice/NothingReady";
import { PracticeFrame } from "@/components/practice/PracticeFrame";
import { Round } from "@/components/practice/Round";
import { requireUser } from "@/lib/auth";
import { getKanjiRound, getSingleKanji } from "@/lib/practice/server";

export const metadata = { title: "Kanji from memory | NihoLearn" };

export default async function KanjiPracticePage({ searchParams }: { searchParams: Promise<{ write?: string | string[] }> }) {
  const user = await requireUser();
  const { write } = await searchParams;
  const single = typeof write === "string" ? await getSingleKanji(write) : [];
  const steps = single.length > 0 ? single : await getKanjiRound(user.id);
  return (
    <PracticeFrame art="inkstone"
      title={single.length > 0 ? `Write ${write}` : "Kanji from memory"}
      intro={single.length > 0 ? "Trace it once, then write it with no guide." : "You see the meaning and write the kanji."}
    >
      {steps.length > 0 ? (
        <Round key={crypto.randomUUID()} steps={steps} userId={user.id} activity="kanji-memory" />
      ) : (
        <NothingReady title="No kanji to practise yet" href="/n5/kanji" action="Pick a kanji">
          Open a kanji and write it once. After that you can practise it here.
        </NothingReady>
      )}
    </PracticeFrame>
  );
}
