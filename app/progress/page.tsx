import Link from "next/link";
import { RedCircle } from "@/components/ui/Marks";
import { KanaSquare } from "@/components/ui/KanaSquare";
import { PageHeading } from "@/components/ui/PageHeading";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { requireUser } from "@/lib/auth";
import { monthAfter, monthBefore, monthGrid, monthName, monthOf, readMonth, type Month } from "@/lib/progress/calendar";
import { getKnownCounts, getStudyDays, getTroubleSpots } from "@/lib/progress/server";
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
  const [studied, known, trouble] = await Promise.all([
    getStudyDays(user.id, month, clock),
    getKnownCounts(user.id),
    getTroubleSpots(user.id, clock),
  ]);

  return (
    <div className="flex flex-col gap-7">
      <PageHeading place="mountain" phoneLink={{ label: "Settings", href: "/settings" }}>Progress</PageHeading>
      <div className="grid gap-9 lg:grid-cols-2 lg:gap-14">
        <Calendar month={month} today={today} studied={studied} />
        <div className="flex min-w-0 flex-col gap-9">
          <section className="px flex flex-col gap-4 bg-sheet p-5">
            <h2 className="font-sign text-[22px] leading-tight lg:text-[26px]">What you know</h2>
            {known.map(({ label, known: value, total }) => (
              <ProgressBar key={label} label={label} value={value} total={total} />
            ))}
            <p className="text-[15px] text-muted">Known means right from memory on three different days, or marked as known by you.</p>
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

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function Calendar({ month, today, studied }: { month: Month; today: Day; studied: Set<Day> }) {
  const { days, skip } = monthGrid(month);
  const isNow = month === monthOf(today);
  const link = "inline-flex min-h-11 items-center font-bold text-main underline underline-offset-4";
  return (
    <section className="flex min-w-0 flex-col gap-4">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-sign text-[22px] leading-tight lg:text-[26px]">{monthName(month, today)}</h2>
        <nav aria-label="Months" className="-my-2 flex gap-5">
          <Link href={`/progress?month=${monthBefore(month)}`} className={link}>
            Earlier
          </Link>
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
