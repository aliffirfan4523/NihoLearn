import { PracticeFrame } from "@/components/practice/PracticeFrame";
import { Round } from "@/components/practice/Round";
import { requireUser } from "@/lib/auth";
import { getClozeRound } from "@/lib/practice/server";

export const metadata = { title: "Fill in the word | NihoLearn" };

export default async function ClozePage() {
  const user = await requireUser();
  const steps = await getClozeRound();
  return (
    <PracticeFrame art="gap" title="Fill in the word" intro="Sentences from the N5 stories, each with one word missing.">
      <Round key={crypto.randomUUID()} steps={steps} userId={user.id} activity="fill-in-word" />
    </PracticeFrame>
  );
}
