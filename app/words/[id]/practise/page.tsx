import { notFound, redirect } from "next/navigation";
import { PracticeFrame } from "@/components/practice/PracticeFrame";
import { Round } from "@/components/practice/Round";
import { requireUser } from "@/lib/auth";
import { getList } from "@/lib/lists";
import { listRound } from "@/lib/practice/server";

export const metadata = { title: "Practise a word list | NihoLearn" };

export default async function PractiseListPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const list = await getList(user.id, (await params).id);
  if (!list) notFound();
  if (list.words.length === 0) redirect(`/words/${list.id}`);
  const steps = await listRound(user.id, list.words);

  return (
    <PracticeFrame art="cards" title={list.name} intro="Up to ten words from your list." back={{ href: `/words/${list.id}`, label: "Back to the list" }}>
      <Round key={crypto.randomUUID()} steps={steps} userId={user.id} activity="words" />
    </PracticeFrame>
  );
}
