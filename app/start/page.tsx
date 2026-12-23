import { StartQuestion } from "@/components/auth/StartQuestion";
import { Logo } from "@/components/layout/Logo";
import { requireUser } from "@/lib/auth";
import { readPurpose, readStudyWay } from "@/lib/settings";
import { startingPoint } from "@/lib/reviews/server";

export const metadata = { title: "What can you read today? | NihoLearn" };

export default async function StartPage() {
  const user = await requireUser();
  return (
    <main className="mx-auto flex min-h-dvh max-w-[620px] flex-col gap-[18px] bg-paper px-5 pt-4 pb-3 text-ink md:px-10 md:py-14">
      <Logo />
      <StartQuestion
        current={{ start: startingPoint(user), purpose: readPurpose(user.purpose), way: readStudyWay(user.studyWay), amount: user.dailyVocabGoal }}
        first={!user.profileCompleted}
      />
    </main>
  );
}
