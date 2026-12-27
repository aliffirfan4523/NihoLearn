import { PracticeFrame } from "@/components/practice/PracticeFrame";
import { Round } from "@/components/practice/Round";
import { requireUser } from "@/lib/auth";
import { pointRound } from "@/lib/practice/n5-points";

export const metadata = { title: "N5 grammar quiz | NihoLearn" };

export default async function GrammarQuizPage() {
  const user = await requireUser();
  return (
    <PracticeFrame art="particle" title="N5 grammar" intro="Ten gaps to fill, from the sentences on the grammar page." back={{ label: "Back to the grammar points", href: "/n5/grammar" }}>
      <Round key={crypto.randomUUID()} steps={pointRound()} userId={user.id} activity="grammar" />
    </PracticeFrame>
  );
}
