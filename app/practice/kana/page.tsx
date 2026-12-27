import { NothingReady } from "@/components/practice/NothingReady";
import { PracticeFrame } from "@/components/practice/PracticeFrame";
import { Round } from "@/components/practice/Round";
import { requireUser } from "@/lib/auth";
import { getKanaRound } from "@/lib/practice/server";

export const metadata = { title: "Kana from memory | NihoLearn" };

export default async function KanaPracticePage() {
  const user = await requireUser();
  const steps = await getKanaRound(user.id, user.japaneseLevel);
  return (
    <PracticeFrame art="brush" title="Kana from memory" intro="You see the sound and write the letter. The ones you miss most come first.">
      {steps.length > 0 ? (
        <Round key={crypto.randomUUID()} steps={steps} userId={user.id} activity="kana-memory" />
      ) : (
        <NothingReady title="No letters to practise yet" href="/lesson" action="Learn your first letters">
          Your first lesson teaches five letters. After that you can practise them here.
        </NothingReady>
      )}
    </PracticeFrame>
  );
}
