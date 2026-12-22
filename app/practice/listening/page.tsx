import { PracticeFrame } from "@/components/practice/PracticeFrame";
import { Round } from "@/components/practice/Round";
import { requireUser } from "@/lib/auth";
import { getListeningRound } from "@/lib/practice/server";

export const metadata = { title: "Listening quiz | NihoLearn" };

export default async function ListeningPage() {
  const user = await requireUser();
  const steps = await getListeningRound(user.id);
  return (
    <PracticeFrame art="headphones" title="Listening quiz" intro="Ten N5 words. Listen, then pick the meaning.">
      <Round key={crypto.randomUUID()} steps={steps} userId={user.id} activity="listening" />
    </PracticeFrame>
  );
}
