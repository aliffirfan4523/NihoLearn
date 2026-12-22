import { notFound } from "next/navigation";
import { ExamTest } from "@/components/exam/ExamTest";
import { PracticeFrame } from "@/components/practice/PracticeFrame";
import { requireUser } from "@/lib/auth";
import { getExam } from "@/lib/exam/exams";

type Props = { params: Promise<{ exam: string }> };

export async function generateMetadata({ params }: Props) {
  return { title: `${getExam((await params).exam)?.name ?? "Exam"} practice test | NihoLearn` };
}

export default async function ExamTestPage({ params }: Props) {
  const exam = getExam((await params).exam);
  if (!exam) notFound();
  const user = await requireUser();
  return (
    <PracticeFrame
      art="speed"
      title={`${exam.name} practice test`}
      intro={exam.totalMinutes ? "One clock runs for the whole test. If you close the page, it keeps running." : "Each section has its own clock. If you close the page, it keeps running. You can rest between sections."}
      back={{ href: `/practice/exam?exam=${exam.slug}`, label: "Back to exam" }}
    >
      <ExamTest exam={exam} userId={user.id} />
    </PracticeFrame>
  );
}
