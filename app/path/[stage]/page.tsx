import Link from "next/link";
import { BackLink } from "@/components/learn/BackLink";
import { Ja } from "@/components/path/Ja";
import { StageSquare } from "@/components/path/StageSquare";
import { BigTama } from "@/components/street/BigTama";
import { TownBand } from "@/components/street/TownBand";
import { Button } from "@/components/ui/Button";
import { RedCircle } from "@/components/ui/Marks";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { EVERYDAY_CHECKED_BY } from "@/lib/everyday/points";
import { readStage } from "@/lib/path/address";
import { CHECK_PASS, CHECK_QUESTIONS } from "@/lib/path/progress";
import { loadPath } from "@/lib/path/server";
import { talks } from "@/lib/path/talks";
import { stories } from "@/lib/stories/stories";
import { tokensText } from "@/lib/stories/model";

type Props = { params: Promise<{ stage: string }> };

export async function generateMetadata({ params }: Props) {
  return { title: `${readStage((await params).stage).title} | NihoLearn` };
}

export default async function StagePage({ params }: Props) {
  const user = await requireUser();
  const stage = readStage((await params).stage);
  const [path, talk] = await Promise.all([
    loadPath(user),
    stage.talk ? talks.find((t) => t.id === stage.talk) ?? prisma.shadowingExercise.findUnique({ where: { id: stage.talk }, select: { id: true, title: true } }) : null,
  ]);
  const { state, lessons } = path[stage.number - 1];
  const next = state === "current" ? lessons.find((lesson) => !lesson.done) : undefined;
  const story = stories.find((s) => s.id === stage.story);
  const readyForCheck = state === "current" && !next;

  return (
    <div className="flex flex-col gap-6">
      <div className="bleed relative -mt-6 h-32 overflow-hidden border-b-[3px] border-edge lg:-mt-11 lg:h-44"><TownBand place="station" className="absolute inset-0 size-full" /></div>
      <div className="flex max-w-[640px] flex-col gap-7">
      <div>
        <BackLink href="/path">Your path</BackLink>
        <div className="mt-2 flex items-center gap-4">
          <StageSquare character={stage.character} state={state} large />
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-muted">Stage {stage.number} of {path.length}{state === "done" && <RedCircle label="Done" />}</p>
            <h1 className="font-sign text-[27px] leading-[1.1] text-balance lg:text-[38px]"><Ja>{stage.title}</Ja></h1>
          </div>
        </div>
        <p className="mt-4 text-[17px]"><Ja>{stage.goal}</Ja></p>
      </div>

      {stage.patterns.length > 0 && !EVERYDAY_CHECKED_BY && (
        <p className="px bg-start-soft px-4 py-3 text-[15px]">
          The sentences in this stage have not been checked by a fluent speaker yet, so one may sound a little off.
        </p>
      )}

      <section aria-label="Lessons">
        <ul className="board">
          {lessons.map((lesson) => (
            <Row key={lesson.id} title={lesson.title} detail={lesson.detail} titleJapanese={lesson.japanese === "title"} detailJapanese={lesson.japanese === "detail"} done={lesson.done} href={lesson.href} next={lesson === next} />
          ))}
        </ul>
      </section>

      <section>
        <h2 className="pb-4 font-sign text-[22px] leading-tight lg:text-[26px]">Use it</h2>
        <ul className="board">
          {talk && <Row title={talk.title} detail="A conversation to listen to and repeat" href={`/practice/shadowing?lines=${talk.id}`} action="Listen" />}
          {story && <Row title={story.titleEnglish} detail={tokensText(story.title)} detailJapanese href={`/stories/${story.id}`} action="Read" />}
          {stage.game === "shop-till" && <Row title="Shop till" detail="Hear a price, hand over the money" href={`/practice/shop-till?stage=${stage.number}`} action="Play" />}
          {stage.game === "quick-reply" && <Row title="Quick reply" detail="Answer like a friend would" href={`/practice/quick-reply?stage=${stage.number}`} action="Play" />}
          {stage.letters && <Row title="Missing stroke" detail="Only this stage's letters" href={`/practice/missing-stroke?stage=${stage.number}`} action="Play" />}
          <Row title="Pairs" detail={stage.letters ? "Only this stage's letters and words" : "Only this stage's words"} href={`/practice/pairs?stage=${stage.number}`} action="Play" />
          <Row title="Falling words" detail={stage.letters ? "Only this stage's letters and words" : "Only this stage's words"} href={`/practice/falling-words?stage=${stage.number}`} action="Play" />
        </ul>
      </section>

      <section className="flex flex-col items-start gap-3 px relative overflow-hidden bg-gold p-5 pr-32 text-cocoa sm:pr-44">
        <BigTama pose={state === "done" ? "happy" : "look"} className="absolute -right-2 bottom-0 w-[124px] sm:w-[160px]" />
        <h2 className="font-sign text-[22px] leading-tight lg:text-[26px]">Stage check</h2>
        <p>
          {CHECK_QUESTIONS} questions.{" "}
          {state === "done" ? "You are past this stage, so this is just for practice."
            : state === "ahead" ? `${CHECK_PASS} right finishes this stage and every stage before it.`
            : stage.number < path.length ? `${CHECK_PASS} right opens stage ${stage.number + 1}. You can try it any time.` : `${CHECK_PASS} right finishes the path.`}
        </p>
        <Button variant={readyForCheck ? "start" : "second"} href={`/path/${stage.number}/check`}>Take the check</Button>
      </section>
      </div>
    </div>
  );
}

function Row({ title, detail, titleJapanese, detailJapanese, href, done = false, next = false, action = "Open" }: {
  title: string;
  detail: string;
  titleJapanese?: boolean;
  detailJapanese?: boolean;
  href: string;
  done?: boolean;
  /** The next lesson of the current stage. */
  next?: boolean;
  action?: string;
}) {
  return (
    <li>
      <Link href={href} className="flex min-h-[68px] items-center justify-between gap-4 py-3">
        <span className="flex min-w-0 flex-col gap-0.5">
          <span lang={titleJapanese ? "ja" : undefined} className="text-lg leading-snug font-bold">{title}</span>
          <span lang={detailJapanese ? "ja" : undefined} className="text-[15px] text-muted">{detail}</span>
        </span>
        {done ? <RedCircle label="Done" />
          : next ? <span className="shrink-0 px stage-now bg-start px-4 py-2 font-black text-on-start">Start</span>
          : <span className="shrink-0 font-bold text-main underline underline-offset-4">{action}</span>}
      </Link>
    </li>
  );
}
