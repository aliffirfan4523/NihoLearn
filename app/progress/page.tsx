import Link from "next/link";
import { RedCircle } from "@/components/ui/Marks";
import { KanaSquare } from "@/components/ui/KanaSquare";
import { PageHeading } from "@/components/ui/PageHeading";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { requireUser } from "@/lib/auth";
import { passedLevel } from "@/lib/level";
import type { ComingDay } from "@/lib/progress/coming";
import { monthAfter, monthBefore, monthGrid, monthName, monthOf, readMonth, type Month } from "@/lib/progress/calendar";
import { getComingReviews, getKnownCounts, getStudyDays, hasStudiedBefore, getTroubleSpots } from "@/lib/progress/server";
import { missReason, plural } from "@/lib/reviews/copy";
import { localDay, type Day } from "@/lib/reviews/schedule";
import { learnerClock } from "@/lib/reviews/server";
import { cn } from "@/lib/utils";

export const metadata = { title: "Progress | NihoLearn" };

export default async function ProgressPage({ searchParams }: { searchParams: Promise<{ month?: string | string[] }> }) {
  const user = await requireUser();
  const clock = await learnerClock();
  const today = localDay(clock.now, clock.offset);
  const month = readMonth((await searchParams).month, today);
  const [studied, earlier, known, trouble, coming] = await Promise.all([
    getStudyDays(user.id, month, clock),
    hasStudiedBefore(user.id, month, clock),
    getKnownCounts(user.id, user.japaneseLevel),
    getTroubleSpots(user.id, clock),
    getComingReviews(user.id, clock, user.studyWay),
  ]);

  return (
    <div className="flex flex-col gap-7">
      <PageHeading place="mountain" phoneLink={{ label: "Settings", href: "/settings" }}>Progress</PageHeading>
      <div className="grid gap-9 lg:grid-cols-2 lg:gap-14">
        <div className="flex min-w-0 flex-col gap-9">
          <Calendar month={month} today={today} studied={studied} earlier={earlier} />
          <ComingUp days={coming} />
        </div>
        <div className="flex min-w-0 flex-col gap-9">
          <section className="px flex flex-col gap-4 bg-sheet p-5">
            <h2 className="font-sign text-[22px] leading-tight lg:text-[26px]">What you know</h2>
            {known.map(({ label, known: value, total }) => (
              <ProgressBar key={label} label={label} value={value} total={total} />
            ))}
            <p className="text-[15px] text-muted">Known means right from memory on three different days, or marked as known by you.{passedLevel(user.japaneseLevel) && " What your skip test passed over counts too."}</p>
          </section>
          <section className="flex flex-col gap-3.5">
            <h2 className="font-sign text-[22px] leading-tight lg:text-[26px]">What keeps going wrong</h2>
            {trouble.length === 0 && <p>Nothing right now. Letters you miss twice from memory show here.</p>}
            <ul className="flex flex-col gap-5">
              {trouble.map(({ character, level, misses, tries, mistake }) => (
                <li key={character}>
                  <Link href={level ? `/${level.toLowerCase()}/kanji/${character}` : `/kana/${character}`} className="px-key flex items-center gap-4 bg-sheet p-4 pb-5">
                    <KanaSquare character={character} label="" className="w-[76px] shrink-0" />
                    <span>
                      <strong lang="ja" className="font-kana text-lg">
                        {character}
                      </strong>{" "}
                      {missReason(mistake)} Missed {misses} of {tries} tries.
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link href="/practice/mistakes" className="inline-flex min-h-11 items-center self-start font-bold text-main underline underline-offset-4">
              See all my mistakes
            </Link>
          </section>
        </div>
      </div>
    </div>
  );
}

function ComingUp({ days }: { days: ComingDay[] }) {
  const most = Math.max(...days.map((d) => d.count));
  return (
    <section aria-labelledby="coming" className="flex flex-col gap-3.5">
      <h2 id="coming" className="font-sign text-[22px] leading-tight lg:text-[26px]">Reviews coming up</h2>
      {most === 0 ? (
        <p>None in the next 7 days. What you learn in a lesson comes back here.</p>
      ) : (
        <>
          <ul className="px flex flex-col gap-1 bg-sheet p-4">
            {days.map(({ name, count }) => (
              <li key={name} className="grid grid-cols-[6.5rem_1fr_2.5rem] items-center gap-3">
                <span className={cn(name === "Today" && "font-black")}>{name}</span>
                <span aria-hidden className="h-4">
                  {count > 0 && <span className="block h-full min-w-2 bg-start" style={{ width: `${(count / most) * 100}%` }} />}
                </span>
                <span className="text-right font-black tabular-nums">{count}</span>
              </li>
            ))}
          </ul>
          {days[0].count > 0 && (
            <Link href="/lesson" className="inline-flex min-h-11 items-center self-start font-bold text-main underline underline-offset-4">
              Do today&apos;s reviews
            </Link>
          )}
          <p className="text-[15px] text-muted">A lesson takes up to 20 at a time. Missing a day costs nothing.</p>
        </>
      )}
    </section>
  );
}

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function Calendar({ month, today, studied, earlier }: { month: Month; today: Day; studied: Set<Day>; earlier: boolean }) {
  const { days, skip } = monthGrid(month);
  const isNow = month === monthOf(today);
  const link = "inline-flex min-h-11 items-center font-bold text-main underline underline-offset-4";
  return (
    <section className="flex min-w-0 flex-col gap-4">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-sign text-[22px] leading-tight lg:text-[26px]">{monthName(month, today)}</h2>
        <nav aria-label="Months" className="-my-2 flex gap-5">
          {earlier && (
            <Link href={`/progress?month=${monthBefore(month)}`} className={link}>
              Earlier
            </Link>
          )}
          {!isNow && (
            <Link href={`/progress?month=${monthAfter(month)}`} className={link}>
              Later
            </Link>
          )}
        </nav>
      </div>
      <div className="px grid grid-cols-7 bg-sheet">
        {WEEKDAYS.map((name) => (
          <span key={name} aria-hidden className="border-b-[3px] border-edge bg-start py-1.5 text-center text-sm font-black text-on-start">
            {name}
          </span>
        ))}
        {days.map((day, i) => (
          <div
            key={day}
            style={i === 0 ? { gridColumnStart: skip + 1 } : undefined}
            aria-current={day === today ? "date" : undefined}
            className={cn(
              "flex aspect-square flex-col items-center justify-between border-r-[3px] border-b-[3px] border-tint p-1 text-[13px] leading-none lg:text-sm",
              day === today && "bg-gold font-black text-cocoa",
              day > today && "text-muted",
            )}
          >
            {i + 1}
            {studied.has(day) && <RedCircle label="Studied" animate className="size-5 lg:size-[30px]" />}
          </div>
        ))}
      </div>
      <p>
        {studied.size === 0 ? "Days you study get a red circle." : `${plural(studied.size, "day")} studied${isNow ? " this month" : ""}.`} A missed day costs nothing.
      </p>
    </section>
  );
}
