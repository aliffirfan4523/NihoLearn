import Link from "next/link";
import { ExamNote } from "@/components/exam/ExamNote";
import { GoldBand, Stall, type Mode } from "@/components/practice/Stall";
import { Button } from "@/components/ui/Button";
import { SegmentedLinks } from "@/components/ui/Segmented";
import { requireUser } from "@/lib/auth";
import { countOf, minutesOf } from "@/lib/exam/about";
import { EXAM_SLUGS, EXAMS } from "@/lib/exam/exams";
import type { Part } from "@/lib/exam/types";
import { getResults } from "@/lib/practice/games";
import { pick, type Query } from "@/lib/practice/links";

export const metadata = { title: "Exam practice | NihoLearn" };

const ART: Record<Part, Mode["art"]> = { vocab: "cards", grammar: "particle", reading: "dictation", listening: "headphones" };
const link = (slug: string) => `/practice/exam?exam=${slug}`;

export default async function ExamPage({ searchParams }: { searchParams: Promise<{ exam?: Query }> }) {
  const user = await requireUser();
  const exam = EXAMS[pick((await searchParams).exam, EXAM_SLUGS)];
  const jlpt = exam.slug !== "jft";
  const results = await getResults(user.id, `exam-${exam.slug}`);
  const last = results.at(-1);

  const modes: Mode[] = exam.parts.map(({ part, name }) => ({
    name,
    detail: `${Math.min(10, exam.questions.filter((q) => q.part === part && !q.testOnly).length)} questions, each explained`,
    href: `/practice/exam/${exam.slug}?part=${part}`,
    art: ART[part],
  }));

  return (
    <div className="flex flex-col gap-10">
      <GoldBand title={<h1 className="font-sign text-[34px] leading-[1.1] lg:text-[60px]">Exam</h1>} text={`${exam.name} practice test: ${countOf(exam)} questions in ${minutesOf(exam)} minutes.`}>
        <Button variant="start" className="min-h-16 px-8 text-xl" href={`/practice/exam/${exam.slug}/test`}>Take the test</Button>
      </GoldBand>
      <div className="flex flex-col gap-4">
        <SegmentedLinks label="Practice" items={[{ label: "Games", href: "/practice" }, { label: "Drills", href: "/practice?show=drills" }, { label: "Exam", href: "/practice/exam" }]} current="/practice/exam" />
        <SegmentedLinks label="Which exam" items={EXAM_SLUGS.map((slug) => ({ label: slug === "jft" ? "JFT-Basic" : slug.toUpperCase(), href: link(slug) }))} current={link(exam.slug)} />
        <p>
          {jlpt
            ? "This is a full-length test, with the times of the real sections. "
            : "JFT-Basic is a test of everyday Japanese for people who live and work in Japan. This one has 48 questions and the real 60 minutes. "}
          {last && <strong>Last time you had {last.right} of {last.total} right.</strong>}
        </p>
      </div>
      <Stall title="Short practice" character="試" awning="#A98BEB" modes={modes} />
      {jlpt && (
        <section className="flex flex-col items-start gap-3">
          <h2 className="font-sign text-[22px] leading-tight lg:text-[26px]">What is left for {exam.slug.toUpperCase()}</h2>
          <p>See which words, kanji and grammar you know already, and what comes next.</p>
          <Button variant="second" href={`/${exam.slug}`}>Go to {exam.slug.toUpperCase()}</Button>
        </section>
      )}
      <section className="flex max-w-[44em] flex-col gap-3">
        <h2 className="font-sign text-[22px] leading-tight lg:text-[26px]">Which test is which?</h2>
        <p>
          <strong>JLPT</strong> has five levels, from N5, the first, to N1. <strong>NAT-TEST</strong> has the same levels under the names 5Q to 1Q, with the same sections and
          times, so use the same practice for it: N5 for 5Q, N4 for 4Q and so on. <strong>JFT-Basic</strong> is one test of basic, everyday Japanese.
        </p>
        <p>
          We wrote these questions ourselves. NihoLearn has no connection to the organisers of any of these tests, and the levels are best estimates.{" "}
          <Link href="/sources" className="font-bold text-main underline underline-offset-4">Sources</Link>
        </p>
        <ExamNote />
      </section>
    </div>
  );
}
