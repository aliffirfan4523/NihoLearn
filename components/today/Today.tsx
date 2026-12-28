import Link from "next/link";
import type { ReactNode } from "react";
import { NothingDue } from "@/components/lesson/NothingDue";
import { Avatar } from "@/components/profile/Avatar";
import { BigTama } from "@/components/street/BigTama";
import { MovementNote } from "@/components/street/MovementNote";
import { ShopDrawing } from "@/components/street/ShopDrawing";
import { TownScene } from "@/components/street/TownScene";
import { SyncAnswers } from "@/components/today/SyncAnswers";
import { Button } from "@/components/ui/Button";
import { KanaSquare } from "@/components/ui/KanaSquare";
import { RedCircle } from "@/components/ui/Marks";
import type { AuthedUser } from "@/lib/auth";
import { pastN5, studyLevel } from "@/lib/level";
import { getMistakes } from "@/lib/practice/mistakes";
import { nextPractice, type Suggestion } from "@/lib/practice/next";
import { readPicture } from "@/lib/profile/pictures";
import { PURPOSES } from "@/lib/settings";
import { buildStreet, type StreetProgress } from "@/lib/street/progress";
import { lessonTitle, longDate, missReason, plural, restDay, weekday } from "@/lib/reviews/copy";
import type { Stage } from "@/lib/path/stages";
import { latest, releaseDate } from "@/lib/whats-new";
import { estimateMinutes, type LessonPlan, type Letter } from "@/lib/reviews/lesson";
import { getToday, learnerClock, startingPoint, type TodayData } from "@/lib/reviews/server";

// The signed-in home page.
export async function Today({ user }: { user: AuthedUser }) {
  const clock = await learnerClock();
  const data = await getToday(user, clock);
  const { plan, upcoming, rows, today, nextDue } = data;
  const hasLesson = plan.reviews.length + plan.fresh.length > 0;
  // Letters about to be asked from memory are not shown here first.
  const newLetters = plan.check ? [] : letters(plan.fresh).length > 0 ? letters(plan.fresh) : upcoming;

  const street = buildStreet(rows);
  // With the lesson done, one other thing to do.
  const practice = hasLesson ? null : nextPractice({
    mistakes: (await getMistakes(user.id, clock)).length,
    written: rows.reduce((sum, row) => sum + row.written, 0),
    today,
    level: studyLevel(user.japaneseLevel),
  });

  return (
    <div className="flex flex-col gap-10">
      <SyncAnswers userId={user.id} />
      <div className="relative">
        {/* The bar on phones has no room for it. */}
        <Link href="/profile" className="absolute -top-3 right-0 z-10 lg:hidden">
          <span className="sr-only">Your profile</span>
          <Avatar picture={readPicture(user.avatarUrl)} className="w-12" />
        </Link>
        {/* On a short phone the sky is cut from the top, so the lesson button stays above the menu. */}
        <Link href="/street" className="bleed -mt-6 flex max-h-[max(120px,calc(100svh-350px))] flex-col justify-end overflow-hidden border-b-[3px] border-edge sm:max-h-none lg:-mt-11">
          <span className="sr-only">Open your street. </span>
          <span className="block sm:hidden"><TownScene shops={around(street, 4)} width={118} corner={false} /></span>
          <span className="hidden sm:block"><TownScene shops={street.shops.slice(0, 8)} width={300} /></span>
        </Link>
        {hasLesson ? (
          <LessonHero plan={plan} stage={data.stage?.stage} level={data.level} away={data.week.every((d) => !d.studied)} />
        ) : (
          // NothingDue draws its own panel.
          <div className="relative z-10 -mt-8 lg:mx-auto lg:max-w-[760px]">
            <NothingDue headingLevel="h1" nextDue={nextDue} today={today} noun={startingPoint(user) === "all" || upcoming.length === 0 ? "words" : "letters"} />
          </div>
        )}
      </div>
      <MovementNote />
      {practice && <Suggested {...practice} />}
      <ForYou purpose={user.purpose} japaneseLevel={user.japaneseLevel} />
      <NextShop street={street} />
      <WhatsNew />
      <div className="grid gap-x-9 gap-y-10 lg:grid-cols-2">
        <Week week={data.week} />
        <WordOfTheDay state={data.word} />
        {data.slipping && <Slipping letter={data.slipping} />}
        {newLetters.length > 0 && <NextLetters letters={newLetters.slice(0, 5)} />}
      </div>
    </div>
  );
}

const letters = (items: LessonPlan["fresh"]) => items.filter((i): i is Letter => i.kind === "kana");

function LessonHero({ plan, stage, level, away }: { plan: LessonPlan; stage?: Stage; level?: string; /** Nothing studied for a week. */ away: boolean }) {
  const { reviews, fresh, check, waiting } = plan;
  const how =
    [...reviews, ...fresh].every((i) => i.kind === "word") ? "You will recall each one before you see the answer."
    : reviews.length > 0 || check ? "You will write each one from memory."
    : "Each one starts with a way to remember it.";
  return (
    <section className="px relative z-10 -mt-8 flex flex-col gap-4 bg-sheet p-5 lg:mx-auto lg:-mt-14 lg:max-w-[760px] lg:p-9">
      <BigTama className="absolute -top-[92px] right-1 w-[112px] lg:-top-[148px] lg:right-8 lg:w-[180px]" />
      <h1 className="font-sign text-[32px] leading-[1.1] text-balance lg:text-[52px]">{lessonTitle(plan)}</h1>
      <p className="text-[17px] leading-relaxed lg:text-xl">About {plural(estimateMinutes(plan), "minute")}. {how}</p>
      {waiting > 0 && (
        <p className="text-[17px] leading-relaxed">
          {away && "Welcome back. These are plenty for one day. "}{waiting} more {waiting === 1 ? "is" : "are"} waiting after these. New ones start once you have caught up.
        </p>
      )}
      <Button ahead variant="start" href="/lesson" className="min-h-16 text-xl lg:self-start lg:px-12">Start today&apos;s lesson</Button>
      {stage && (
        <Link href={`/path/${stage.number}`} className="inline-flex min-h-11 items-center self-center font-bold underline underline-offset-4 hover:no-underline lg:self-start">
          Stage {stage.number}: {stage.title}
        </Link>
      )}
      {level && (
        <p className="text-muted">New today from the {level} list. The JLPT publishes no official list, and a fluent speaker has not checked this one.</p>
      )}
    </section>
  );
}

function WhatsNew() {
  return (
    <Link href="/whats-new" className="px group flex min-h-16 flex-col justify-center gap-0.5 bg-sheet p-4">
      <span className="font-sign text-xl">What&apos;s new</span>
      <span className="leading-snug">
        {latest.title} <span className="whitespace-nowrap">({releaseDate(latest.date)})</span> <span className="font-bold text-main underline underline-offset-4 group-hover:no-underline">See all</span>
      </span>
    </Link>
  );
}

/** One place to go next, chosen by why the learner said they are here. */
function ForYou({ purpose, japaneseLevel }: { purpose: string | null; japaneseLevel: string }) {
  const level = studyLevel(japaneseLevel);
  // Someone past N5 is pointed at the lists for their own level.
  const suggestion = purpose === "work" && pastN5(japaneseLevel)
    ? { title: "Keep your level in sight", text: `See the ${level} words, kanji and grammar.`, href: `/${level.toLowerCase()}`, action: `Open ${level}` }
    : PURPOSES.find((p) => p.value === purpose)?.suggestion;
  return suggestion ? <Suggested {...suggestion} /> : null;
}

function Suggested({ title, text, href, action }: Suggestion) {
  return (
    <section className="px flex flex-wrap items-center justify-between gap-x-6 gap-y-3 bg-sheet p-4 lg:p-6">
      <div className="min-w-0 flex-[1_1_220px]">
        <h2 className="text-lg leading-snug font-black lg:text-2xl">{title}</h2>
        <p className="text-muted">{text}</p>
      </div>
      <Button variant="second" href={href}>{action}</Button>
    </section>
  );
}

/** How far the next shop is, one square for each of its letters. */
function NextShop({ street }: { street: StreetProgress }) {
  if (!street.next) return null;
  const { shop, missing } = street.next;
  return (
    <section className="px flex items-center gap-4 bg-cocoa p-4 text-on-cocoa lg:gap-7 lg:p-6">
      <svg aria-hidden viewBox="0 0 24 28" shapeRendering="crispEdges" className="w-24 shrink-0 lg:w-32"><ShopDrawing progress={street.next} /></svg>
      <div className="flex min-w-0 flex-1 flex-col gap-2.5">
        <h2 className="text-lg leading-snug font-black lg:text-2xl"><span lang="ja">{shop.sign}</span>, {shop.place}, opens next</h2>
        <ul className="flex flex-wrap gap-2">
          {shop.letters.map((letter) => {
            const left = missing.includes(letter);
            return (
              <li key={letter} className={`px flex size-10 items-center justify-center font-kana text-2xl font-semibold ${left ? "bg-white/15 text-white" : "bg-gold text-cocoa"}`}>
                <span lang="ja">{letter}</span><span className="sr-only">{left ? ", to write" : ", written"}</span>
              </li>
            );
          })}
        </ul>
        <p>Write {plural(missing.length, "more letter")} from memory to open it.</p>
      </div>
    </section>
  );
}

/** A window of shops with the next one towards its right, so finished shops lead up to it. */
function around(street: StreetProgress, count: number) {
  const next = street.next ? street.shops.indexOf(street.next) : street.shops.length - 1;
  const start = Math.min(Math.max(0, next - count + 2), street.shops.length - count);
  return street.shops.slice(start, start + count);
}

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex min-w-0 flex-col gap-3">
      <h2 className="font-sign text-2xl">{title}</h2>
      {children}
    </section>
  );
}

function Week({ week }: { week: TodayData["week"] }) {
  const rest = restDay(week);
  return (
    <Card title="Last 7 days">
      <ol className="px grid grid-cols-7 bg-sheet">
        {week.map(({ day, studied }, i) => (
          <li key={day} className={`flex min-h-20 flex-col items-center gap-1.5 py-2 text-[15px] ${i > 0 ? "border-l-[3px] border-tint" : ""} ${i === week.length - 1 ? "bg-gold font-black text-cocoa" : ""}`}>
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
      <div className="px flex items-center gap-5 bg-pink p-5">
        <KanaSquare character={letter.character} label="" className="w-[84px] shrink-0" />
        <div className="flex min-w-0 flex-col items-start gap-2">
          <p className="text-[17px] leading-snug">
            <strong><span lang="ja">{letter.character}</span><span data-romaji> ({letter.romaji})</span>.</strong> Missed in {letter.misses} of your last {letter.tries} tries. {missReason(letter.mistake)}
          </p>
          <Button variant="second" href={`/lesson?letter=${letter.itemId}`}>Practise&nbsp;<span lang="ja">{letter.character}</span></Button>
          <Link href="/practice/mistakes" className="inline-flex min-h-11 items-center font-bold underline underline-offset-4 hover:no-underline">All my mistakes</Link>
        </div>
      </div>
    </Card>
  );
}

/** The word hangs in a shop doorway, on a split curtain. */
function WordOfTheDay({ state: { word, answered } }: { state: TodayData["word"] }) {
  const flaps = [...word.reading].length <= 5 ? [...word.reading] : [word.reading];
  return (
    <Card title="Word of the day">
      <Link href="/word" className="group block">
        <span aria-hidden className="px relative z-10 -mx-1 block h-3 bg-[#C08A5A]" />
        <span className="flex gap-1.5">
          {flaps.map((letter, i) => (
            <span key={i} lang="ja" style={{ animationDelay: `${-i * 0.7}s` }} className="noren-flap flex h-32 flex-1 items-center justify-center border-x-[3px] border-b-[3px] border-edge bg-start font-kana text-6xl font-semibold text-on-start">{letter}</span>
          ))}
        </span>
        <span className="mt-4 flex items-baseline gap-3 text-xl font-black"><span lang="ja" className="font-kana text-4xl">{word.word}</span>{word.meaning}</span>
        <span className="mt-1 block font-bold underline underline-offset-4 group-hover:no-underline">
          {answered === null ? "See how to remember it" : answered ? "You knew it today" : "It comes back tomorrow"}
        </span>
      </Link>
    </Card>
  );
}

function NextLetters({ letters }: { letters: Letter[] }) {
  return (
    <Card title="Next new letters">
      <ul className="grid grid-cols-5 gap-3">
        {letters.map((letter) => (
          <li key={letter.itemId} className="flex flex-col items-center gap-2">
            <KanaSquare character={letter.character} tone="soft" />
            <span data-romaji className="text-[15px] font-bold">{letter.romaji}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
