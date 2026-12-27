import { PracticeFrame } from "@/components/practice/PracticeFrame";
import { Round } from "@/components/practice/Round";
import { SegmentedLinks } from "@/components/ui/Segmented";
import { requireUser } from "@/lib/auth";
import { pick, type Query } from "@/lib/practice/links";
import { HEARD_LEVELS, sentenceRound } from "@/lib/practice/listening";
import { getListeningRound } from "@/lib/practice/server";

export const metadata = { title: "Listening quiz | NihoLearn" };

const HEARD = ["words", ...HEARD_LEVELS] as const;
const link = (heard: string) => (heard === "words" ? "/practice/listening" : `/practice/listening?hear=${heard}`);

export default async function ListeningPage({ searchParams }: { searchParams: Promise<{ hear?: Query }> }) {
  const user = await requireUser();
  const heard = pick((await searchParams).hear, [...HEARD]);
  const level = HEARD_LEVELS.find((l) => l === heard);
  const steps = level ? sentenceRound(level) : await getListeningRound(user.id);
  return (
    <PracticeFrame
      art="headphones"
      title="Listening quiz"
      intro={level ? "Ten sentences from the stories. No fluent speaker has checked them yet." : "Ten N5 words. Listen, then pick the meaning."}
    >
      <SegmentedLinks
        label="What to hear"
        items={HEARD.map((h) => ({ label: h === "words" ? "Words" : h, href: link(h) }))}
        current={link(heard)}
      />
      <Round key={crypto.randomUUID()} steps={steps} userId={user.id} activity="listening" />
    </PracticeFrame>
  );
}
