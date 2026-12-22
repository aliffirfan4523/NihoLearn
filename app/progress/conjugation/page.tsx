import { ConjugationProgressView } from "@/components/progress/ConjugationProgressView";
import { requireUser } from "@/lib/auth";
import { sumConjugationResults } from "@/lib/conjugation-results";
import { prisma } from "@/lib/db";

export const metadata = {
  title: "Conjugation Progress | NihoLearn",
  description: "Your answers for each Japanese verb form.",
};

export default async function ConjugationProgressPage() {
  const user = await requireUser();
  const sessions = await prisma.studySession.findMany({
    where: { userId: user.id, activities: { contains: '"conjugation"' } },
    select: { notes: true },
  });

  return <ConjugationProgressView results={sumConjugationResults(sessions.map((session) => session.notes))} />;
}
