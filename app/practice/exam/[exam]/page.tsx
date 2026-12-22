import { notFound } from "next/navigation";
import { ExamRound } from "@/components/exam/ExamRound";
import { PracticeFrame } from "@/components/practice/PracticeFrame";
import { SegmentedLinks } from "@/components/ui/Segmented";
import { requireUser } from "@/lib/auth";
import { getExam } from "@/lib/exam/exams";
import { getPractice } from "@/lib/exam/server";
import { pick, type Query } from "@/lib/practice/links";

type Props = { params: Promise<{ exam: string }>; searchParams: Promise<{ part?: Query }> };

export async function generateMetadata({ params }: Props) {
  return { title: `${getExam((await params).exam)?.name ?? "Exam"} practice | NihoLearn` };
}

export default async function ExamPracticePage({ params, searchParams }: Props) {
  const exam = getExam((await params).exam);
  if (!exam) notFound();
  const user = await requireUser();
  const part = pick((await searchParams).part, exam.parts.map((p) => p.part));
  const link = (p: string) => `/practice/exam/${exam.slug}?part=${p}`;
  const back = { href: `/practice/exam?exam=${exam.slug}`, label: "Back to exam" };

  return (
    <PracticeFrame art="quiz" title={`${exam.name} practice`} intro="Take your time. Every answer is explained." back={back}>
      <div className="playing:hidden"><SegmentedLinks label="Part of the test" items={exam.parts.map((p) => ({ label: p.name, href: link(p.part) }))} current={link(part)} /></div>
      <ExamRound key={crypto.randomUUID()} questions={await getPractice(user.id, exam, part)} exam={exam.slug} userId={user.id} activity={`practise-${exam.slug}-${part}`} back={back} />
    </PracticeFrame>
  );
}
