import { NothingReady } from "@/components/practice/NothingReady";
import { PracticeFrame } from "@/components/practice/PracticeFrame";
import { Round } from "@/components/practice/Round";
import { requireUser } from "@/lib/auth";
import { getMixedRound } from "@/lib/practice/server";

export const metadata = { title: "Ten mixed questions | NihoLearn" };

export default async function MixedPracticePage() {
  const user = await requireUser();
  const steps = await getMixedRound(user.id);
  return (
    <PracticeFrame art="quiz" title="Ten mixed questions" intro="From what you have learned, weakest first.">
      {steps.length > 0 ? (
        <Round key={crypto.randomUUID()} steps={steps} userId={user.id} activity="mixed" />
      ) : (
        <NothingReady title="Nothing to mix yet" href="/lesson" action="Start your first lesson">
          These questions come from letters and words you have started.
        </NothingReady>
      )}
    </PracticeFrame>
  );
}
