import Link from "next/link";
import { notFound } from "next/navigation";
import { Lesson } from "@/components/lesson/Lesson";
import { NothingDue } from "@/components/lesson/NothingDue";
import { requireUser } from "@/lib/auth";
import { readLevel } from "@/lib/learn/levels";
import { loadDrills } from "@/lib/learn/ways-server";
import { STAGES, getStage, type Stage } from "@/lib/path/stages";
import type { LessonPlan } from "@/lib/reviews/lesson";
import { localDay } from "@/lib/reviews/schedule";
import { getNextDue, learnerClock, loadDueTomorrow, loadLesson, loadKanjiSet, loadLetter, loadRow, loadStageWords, startingPoint } from "@/lib/reviews/server";

export const metadata = { title: "Lesson | NihoLearn" };

/**
 * /lesson                        today's lesson
 * /lesson?more=1                 five more, when nothing is due
 * /lesson?letter=hira_nu         one letter
 * /lesson?row=ha&script=katakana one row
 * /lesson?kanji=n5&set=2         one set of five kanji
 * /lesson?stage=10&words=2      one group of a stage's words
 */
export default async function LessonPage({ searchParams }: PageProps<"/lesson">) {
  const [user, params, clock] = await Promise.all([requireUser(), searchParams, learnerClock()]);
  const [loaded, dueTomorrow] = await Promise.all([loadPlan(), loadDueTomorrow(user.id, clock)]);
  if (!loaded) notFound();
  const { plan, stage } = loaded;

  const today = localDay(clock.now, clock.offset);
  if (plan.reviews.length + plan.fresh.length === 0) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-[640px] flex-col justify-center gap-6 bg-paper px-5 py-12 text-ink">
        <NothingDue nextDue={await getNextDue(user.id, clock)} today={today} noun={startingPoint(user) === "all" ? "words" : "letters"} headingLevel="h1" />
        <Link href="/" className="self-start text-base font-bold text-main underline underline-offset-4">Back to Today</Link>
      </main>
    );
  }
  const drills = await loadDrills(plan);
  return <Lesson userId={user.id} plan={{ ...plan, drills }} today={today} dueTomorrow={dueTomorrow} stage={stage && { number: stage.number, title: stage.title }} />;

  async function loadPlan(): Promise<{ plan: LessonPlan; stage?: Stage } | null> {
    if (typeof params.letter === "string") {
      const letter = await loadLetter(user.id, params.letter, clock);
      if (!letter) return null;
      // A letter never seen here is taught first.
      return letter.lastDay
        ? { plan: { reviews: [letter], fresh: [], check: false, waiting: 0 } }
        : { plan: { reviews: [], fresh: [letter], check: false, waiting: 0 } };
    }
    if (typeof params.row === "string") {
      const { row } = params;
      const script = params.script === "katakana" ? "katakana" : "hiragana";
      const plan = await loadRow(user.id, row, script, clock);
      return plan && { plan, stage: STAGES.find((s) => s.letters?.script === script && s.letters.rows.includes(row)) };
    }
    if (typeof params.kanji === "string") {
      const plan = await loadKanjiSet(user.id, readLevel(params.kanji).label, Math.trunc(Number(params.set ?? 1)), clock);
      return plan && { plan };
    }
    if (typeof params.stage === "string") {
      const number = Number(params.stage);
      const plan = await loadStageWords(user.id, number, Number(params.words ?? 1), clock);
      return plan && { plan, stage: getStage(number) };
    }
    const lesson = await loadLesson(user, clock, { more: params.more === "1" });
    return { plan: lesson.plan, stage: lesson.stage?.stage };
  }
}
