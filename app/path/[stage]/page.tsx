import Link from "next/link";
import { BackLink } from "@/components/learn/BackLink";
import { Ja } from "@/components/path/Ja";
import { StageSquare } from "@/components/path/StageSquare";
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
    <div className="flex max-w-[640px] flex-col gap-6">
      <div>
        <BackLink href="/path">Your path</BackLink>
        <div className="mt-2 flex items-center gap-4">
          <StageSquare character={stage.character} state={state} large />
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-muted">Stage {stage.number} of {path.length}{state === "done" && <RedCircle label="Done" />}</p>
            <h1 className="text-[28px] leading-tight font-black lg:text-[36px]"><Ja>{stage.title}</Ja></h1>
          </div>
        </div>
        <p className="mt-4 text-[17px]"><Ja>{stage.goal}</Ja></p>
      </div>

      {stage.patterns.length > 0 && !EVERYDAY_CHECKED_BY && (
        <p className="border-l-4 border-start bg-tint px-4 py-3 text-[15px]">
          The sentences in this stage have not been checked by a fluent speaker yet, so one may sound a little off.
        </p>
      )}

      <section aria-label="Lessons">
        <ul className="border-b-[1.5px] border-line">
          {lessons.map((lesson) => (
            <Row key={lesson.id} title={lesson.title} detail={lesson.detail} titleJapanese={lesson.japanese === "title"} detailJapanese={lesson.japanese === "detail"} done={lesson.done} href={lesson.href} next={lesson === next} />
          ))}
        </ul>
      </section>

      <section>
        <h2 className="pb-3 text-2xl font-bold">Use it</h2>
        <ul className="border-b-[1.5px] border-line">
          {talk && <Row title={talk.title} detail="A conversation to listen to and repeat" href={`/practice/shadowing?lines=${talk.id}`} action="Listen" />}
          {story && <Row title={story.titleEnglish} detail={tokensText(story.title)} detailJapanese href={`/stories/${story.id}`} action="Read" />}
          {stage.letters && <Row title="Missing stroke" detail="Only this stage's letters" href={`/practice/missing-stroke?stage=${stage.number}`} action="Play" />}
          <Row title="Pairs" detail={stage.letters ? "Only this stage's letters and words" : "Only this stage's words"} href={`/practice/pairs?stage=${stage.number}`} action="Play" />
          <Row title="Falling words" detail={stage.letters ? "Only this stage's letters and words" : "Only this stage's words"} href={`/practice/falling-words?stage=${stage.number}`} action="Play" />
        </ul>
      </section>

      <section className="flex flex-col items-start gap-3 rounded-md bg-tint p-5">
        <h2 className="text-2xl font-bold">Stage check</h2>
        <p>
          {CHECK_QUESTIONS} questions.{" "}
          {state === "done" ? "You are past this stage, so this is just for practice."
            : state === "ahead" ? `${CHECK_PASS} right finishes this stage and every stage before it.`
            : stage.number < path.length ? `${CHECK_PASS} right opens stage ${stage.number + 1}. You can try it any time.` : `${CHECK_PASS} right finishes the path.`}
        </p>
        <Button variant={readyForCheck ? "start" : "second"} href={`/path/${stage.number}/check`}>Take the check</Button>
      </section>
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
    <li className="border-t-[1.5px] border-line">
      <Link href={href} className="flex min-h-[68px] items-center justify-between gap-4 py-2.5 transition hover:bg-tint">
        <span className="flex min-w-0 flex-col gap-0.5">
          <span lang={titleJapanese ? "ja" : undefined} className="text-lg leading-snug font-bold">{title}</span>
          <span lang={detailJapanese ? "ja" : undefined} className="text-[15px] text-muted">{detail}</span>
        </span>
        {done ? <RedCircle label="Done" />
          : next ? <span className="shrink-0 rounded-[10px] bg-start px-5 py-2.5 font-bold text-on-start">Start</span>
          : <span className="shrink-0 font-bold text-main underline underline-offset-4">{action}</span>}
      </Link>
    </li>
  );
}
