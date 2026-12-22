import Link from "next/link";
import { notFound } from "next/navigation";
import { Lesson } from "@/components/lesson/Lesson";
import { NothingDue } from "@/components/lesson/NothingDue";
import { requireUser } from "@/lib/auth";
import type { LessonPlan } from "@/lib/reviews/lesson";
import { localDay } from "@/lib/reviews/schedule";
import { getNextDue, learnerClock, loadDueTomorrow, loadLesson, loadLetter, loadRow, startingPoint } from "@/lib/reviews/server";

export const metadata = { title: "Lesson | NihoLearn" };

/**
 * /lesson                        today's lesson
 * /lesson?more=1                 five more, when nothing is due
 * /lesson?letter=hira_nu         one letter
 * /lesson?row=ha&script=katakana one row
 */
export default async function LessonPage({ searchParams }: PageProps<"/lesson">) {
  const [user, params, clock] = await Promise.all([requireUser(), searchParams, learnerClock()]);
  const [plan, dueTomorrow] = await Promise.all([loadPlan(), loadDueTomorrow(user.id, clock)]);
  if (!plan) notFound();

  const today = localDay(clock.now, clock.offset);
  if (plan.reviews.length + plan.fresh.length === 0) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-[640px] flex-col justify-center gap-6 bg-paper px-5 py-12 text-ink">
        <NothingDue nextDue={await getNextDue(user.id, clock)} today={today} noun={startingPoint(user) === "all" ? "words" : "letters"} headingLevel="h1" />
        <Link href="/" className="self-start text-base font-bold text-main underline underline-offset-4">Back to Today</Link>
      </main>
    );
  }
  return <Lesson userId={user.id} plan={plan} today={today} dueTomorrow={dueTomorrow} />;

  async function loadPlan(): Promise<LessonPlan | null> {
    if (typeof params.letter === "string") {
      const letter = await loadLetter(user.id, params.letter, clock);
      if (!letter) return null;
      // A letter never seen here is taught first.
      return letter.lastDay
        ? { reviews: [letter], fresh: [], check: false, waiting: 0 }
        : { reviews: [], fresh: [letter], check: false, waiting: 0 };
    }
    if (typeof params.row === "string") {
      return loadRow(user.id, params.row, params.script === "katakana" ? "katakana" : "hiragana", clock);
    }
    return (await loadLesson(user, clock, { more: params.more === "1" })).plan;
  }
}
