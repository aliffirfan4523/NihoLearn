import { notFound } from "next/navigation";
import { Ja } from "@/components/path/Ja";
import { PathRound } from "@/components/path/PathRound";
import { ReadThenTry } from "@/components/path/ReadThenTry";
import { PracticeFrame } from "@/components/practice/PracticeFrame";
import { SoundButton } from "@/components/ui/SoundButton";
import { requireUser } from "@/lib/auth";
import { readStage } from "@/lib/path/address";
import { getPoint } from "@/lib/path/points";
import { CHECK_PASS, CHECK_QUESTIONS } from "@/lib/path/progress";
import { getCombinedRound, getStageCheck, loadPath } from "@/lib/path/server";
import { STAGES, type Stage } from "@/lib/path/stages";
import { gapStep } from "@/lib/practice/grammar";
import { shuffle } from "@/lib/practice/steps";

type Props = { params: Promise<{ stage: string; lesson: string }> };

const nameOf = (stage: Stage, lesson: string) =>
  lesson === "check" ? `Stage ${stage.number} check` : lesson === "combined" ? "Combined letters" : getPoint(lesson)?.title;

export async function generateMetadata({ params }: Props) {
  const { stage, lesson } = await params;
  return { title: `${nameOf(readStage(stage), lesson) ?? "Lesson"} | NihoLearn` };
}

export default async function PathLessonPage({ params }: Props) {
  const user = await requireUser();
  const address = await params;
  const { lesson } = address;
  const stage = readStage(address.stage);
  const back = { href: `/path/${stage.number}`, label: `Back to stage ${stage.number}` };
  const frame = { title: nameOf(stage, lesson) ?? "", back };
  const round = { userId: user.id, stage: stage.number, part: lesson, back };

  if (lesson === "check") {
    const last = stage.number === STAGES.length;
    return (
      <PracticeFrame {...frame} intro={`${CHECK_QUESTIONS} questions. Get ${CHECK_PASS} right to finish the stage.`}>
        <PathRound key={crypto.randomUUID()} {...round} steps={await getStageCheck(user.id, stage)} pass={CHECK_PASS} next={last ? { href: "/path", label: "See your path" } : { href: `/path/${stage.number + 1}`, label: `Go to stage ${stage.number + 1}` }} />
      </PracticeFrame>
    );
  }

  // The lesson after this one, for the button at the end.
  const { lessons } = (await loadPath(user))[stage.number - 1];
  const after = lessons.slice(lessons.findIndex((l) => l.id === lesson) + 1).find((l) => !l.done);
  const next = after ? { href: after.href, label: "Next lesson" } : { href: `/path/${stage.number}/check`, label: "Take the check" };

  if (lesson === "combined" && stage.letters?.combined) {
    const [ki, small, whole, example] = stage.letters.script === "hiragana" ? ["き", "ゃ", "きゃ", "しゃしん"] : ["キ", "ャ", "キャ", "シャツ"];
    return (
      <PracticeFrame {...frame} intro={<>A small second letter joins the first: <span lang="ja">{ki}</span> ki and small <span lang="ja">{small}</span> make <span lang="ja">{whole}</span> kya. You see it in <span lang="ja">{example}</span>.</>}>
        <ReadThenTry key={crypto.randomUUID()} {...round} steps={await getCombinedRound(stage)} pass={CHECK_PASS} next={next} />
      </PracticeFrame>
    );
  }

  const point = stage.patterns.includes(lesson) ? getPoint(lesson) : undefined;
  if (!point) notFound();
  return (
    <PracticeFrame title={point.title} back={back} intro={<><strong><Ja>{point.meaning}</Ja>.</strong> <Ja>{point.use}</Ja></>}>
      <ReadThenTry key={crypto.randomUUID()} {...round} steps={shuffle(point.questions).slice(0, 3).map((question) => gapStep(question))} next={next}>
        {point.instead && <p className="text-muted">Textbook: <span lang="ja">{point.instead}</span></p>}
        <ul className="flex max-w-[560px] flex-col gap-3 px bg-sheet p-4">
          {point.examples.map((example) => (
            <li key={example.japanese} className="flex items-center gap-4">
              <SoundButton small text={example.japanese} />
              <div>
                <p lang="ja" className="font-kana text-xl font-semibold">{example.japanese}</p>
                <p lang="ja" className="text-muted">{example.reading}</p>
                <p>{example.english}</p>
              </div>
            </li>
          ))}
        </ul>
      </ReadThenTry>
    </PracticeFrame>
  );
}
