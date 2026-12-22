import Link from "next/link";
import type { ReactNode } from "react";
import { NothingDue } from "@/components/lesson/NothingDue";
import { StreetPreview } from "@/components/street/StreetPreview";
import { Tama } from "@/components/street/Tama";
import { SyncAnswers } from "@/components/today/SyncAnswers";
import { Button } from "@/components/ui/Button";
import { KanaSquare } from "@/components/ui/KanaSquare";
import { RedCircle } from "@/components/ui/Marks";
import type { AuthedUser } from "@/lib/auth";
import { lessonTitle, longDate, missReason, plural, restDay, weekday } from "@/lib/reviews/copy";
import type { Stage } from "@/lib/path/stages";
import { estimateMinutes, type LessonPlan, type Letter } from "@/lib/reviews/lesson";
import { getToday, learnerClock, startingPoint, type TodayData } from "@/lib/reviews/server";

// The signed-in home page.
export async function Today({ user }: { user: AuthedUser }) {
  const data = await getToday(user, await learnerClock());
  const { plan, upcoming, rows, today, nextDue } = data;
  const hasLesson = plan.reviews.length + plan.fresh.length > 0;
  // Letters about to be asked from memory are not shown here first.
  const newLetters = plan.check ? [] : letters(plan.fresh).length > 0 ? letters(plan.fresh) : upcoming;

  return (
    <div className="flex flex-col gap-8 lg:gap-10">
      <SyncAnswers userId={user.id} />
      {hasLesson ? (
        <LessonHero plan={plan} stage={data.stage?.stage} />
      ) : (
        <NothingDue headingLevel="h1" nextDue={nextDue} today={today} noun={startingPoint(user) === "all" || upcoming.length === 0 ? "words" : "letters"} />
      )}
      <StreetPreview rows={rows} />
      <div className="grid gap-x-9 gap-y-8 lg:grid-cols-2 lg:gap-y-10">
        <Week week={data.week} />
        {data.slipping && <Slipping letter={data.slipping} />}
        <WordOfTheDay state={data.word} />
        {newLetters.length > 0 && <NextLetters letters={newLetters.slice(0, 5)} />}
      </div>
    </div>
  );
}

const letters = (items: LessonPlan["fresh"]) => items.filter((i): i is Letter => i.kind === "kana");

function LessonHero({ plan, stage }: { plan: LessonPlan; stage?: Stage }) {
  const { reviews, fresh, check } = plan;
  const how =
    letters([...reviews, ...fresh]).length === 0 ? "You will recall each one before you see the answer."
    : reviews.length > 0 || check ? "You will write each one from memory."
    : "Each one starts with a way to remember it.";
  return (
    <section className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-6 gap-y-4 rounded-md bg-cocoa p-5 text-on-cocoa lg:p-9">
      <div className="flex flex-col gap-3">
        <h1 className="text-[28px] leading-[1.15] font-black text-balance lg:text-[40px]">{lessonTitle(plan)}</h1>
        <p className="text-[17px] leading-relaxed">About {plural(estimateMinutes(plan), "minute")}. {how}</p>
      </div>
      <Tama decorative className="max-w-16 min-w-16 lg:max-w-24 lg:min-w-24" />
      <div className="col-span-2 flex flex-col gap-x-6 gap-y-2 sm:flex-row sm:items-center">
        <Button variant="start" href="/lesson">Start today&apos;s lesson</Button>
        {stage && (
          <Link href={`/path/${stage.number}`} className="inline-flex min-h-11 items-center self-start font-bold underline underline-offset-4 hover:no-underline focus-visible:outline-start sm:self-center">
            Stage {stage.number}: {stage.title}
          </Link>
        )}
      </div>
    </section>
  );
}

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex min-w-0 flex-col gap-3">
      <h2 className="text-xl font-bold">{title}</h2>
      {children}
    </section>
  );
}

function Week({ week }: { week: TodayData["week"] }) {
  const rest = restDay(week);
  return (
    <Card title="Last 7 days">
      <ol className="grid grid-cols-7 border-[1.5px] border-line">
        {week.map(({ day, studied }, i) => (
          <li key={day} className={`flex min-h-16 flex-col items-center gap-1.5 py-2 text-[15px] ${i > 0 ? "border-l-[1.5px] border-line" : ""} ${i === week.length - 1 ? "bg-tint font-bold" : "bg-sheet"}`}>
            <span aria-hidden="true">{weekday(day, "short")}</span>
            <span className="sr-only">{longDate(day)}{studied ? "" : ", no lesson"}</span>
            {studied && <RedCircle label="studied" />}
          </li>
        ))}
      </ol>
      {rest && <p className="text-base text-muted">{rest} was a rest day. Your letters waited.</p>}
    </Card>
  );
}

function Slipping({ letter }: { letter: NonNullable<TodayData["slipping"]> }) {
  return (
    <Card title="Keeps slipping">
      <div className="flex items-center gap-4">
        <KanaSquare character={letter.character} label="" className="w-[84px] shrink-0" />
        <div className="flex min-w-0 flex-col items-start gap-2">
          <p className="text-[17px] leading-snug">
            <strong><span lang="ja">{letter.character}</span><span data-romaji> ({letter.romaji})</span>.</strong> Missed in {letter.misses} of your last {letter.tries} tries. {missReason(letter.mistake)}
          </p>
          <Button variant="second" href={`/lesson?letter=${letter.itemId}`}>Practise&nbsp;<span lang="ja">{letter.character}</span></Button>
        </div>
      </div>
    </Card>
  );
}

function WordOfTheDay({ state: { word, answered } }: { state: TodayData["word"] }) {
  return (
    <Card title="Word of the day">
      <Link href="/word" className="group flex items-center gap-4">
        <KanaSquare character={word.word} label="" className="w-[84px] shrink-0" />
        <span className="flex min-w-0 flex-col gap-1">
          <span className="text-[17px] font-bold"><span lang="ja">{word.reading}</span>, {word.meaning}</span>
          <span className="text-base text-main underline underline-offset-4 group-hover:no-underline">
            {answered === null ? "See how to remember it" : answered ? "You knew it today" : "It comes back tomorrow"}
          </span>
        </span>
      </Link>
    </Card>
  );
}

function NextLetters({ letters }: { letters: Letter[] }) {
  return (
    <Card title="Next new letters">
      <ul className="grid grid-cols-5 pr-[1.5px]">
        {letters.map((letter) => (
          <li key={letter.itemId} className="-mr-[1.5px] flex flex-col items-center gap-1">
            <KanaSquare character={letter.character} tone="soft" />
            <span data-romaji className="text-[15px] font-bold">{letter.romaji}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
