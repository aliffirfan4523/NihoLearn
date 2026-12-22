import { PracticeFrame } from "@/components/practice/PracticeFrame";
import { QuickReply } from "@/components/practice/QuickReply";
import { requireUser } from "@/lib/auth";
import { EVERYDAY_CHECKED_BY } from "@/lib/everyday/points";
import { getStage } from "@/lib/path/stages";
import { backFrom, getResults, mostRight } from "@/lib/practice/games";
import type { Query } from "@/lib/practice/links";
import { REPLIES } from "@/lib/practice/quick-reply";

export const metadata = { title: "Quick reply | NihoLearn" };

export default async function QuickReplyPage({ searchParams }: { searchParams: Promise<{ stage?: Query }> }) {
  const user = await requireUser();
  const [query, results] = await Promise.all([searchParams, getResults(user.id, "quick-reply")]);
  const stage = getStage(Number(query.stage));
  const back = backFrom({ stage });

  return (
    <PracticeFrame art="chat" title="Quick reply" intro="A friend sends a message. Pick the reply that sounds like a friend, not a textbook." back={back}>
      <QuickReply stage={stage?.game === "quick-reply" ? stage.number : undefined} best={mostRight(results.filter((r) => r.total === REPLIES))} back={back} />
      {!EVERYDAY_CHECKED_BY && (
        <p className="max-w-[560px] text-[15px] text-muted">A fluent speaker has not checked these messages yet, so one may sound a little off.</p>
      )}
    </PracticeFrame>
  );
}
