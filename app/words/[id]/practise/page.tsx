import { notFound, redirect } from "next/navigation";
import { PracticeFrame } from "@/components/practice/PracticeFrame";
import { Round } from "@/components/practice/Round";
import { SegmentedLinks } from "@/components/ui/Segmented";
import { requireUser } from "@/lib/auth";
import { getList } from "@/lib/lists";
import { pick, type Query } from "@/lib/practice/links";
import { listRound } from "@/lib/practice/server";
import { WORD_WAYS } from "@/lib/practice/words";

export const metadata = { title: "Practise a word list | NihoLearn" };

export default async function PractiseListPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ way?: Query }> }) {
  const user = await requireUser();
  const list = await getList(user.id, (await params).id);
  if (!list) notFound();
  if (list.words.length === 0) redirect(`/words/${list.id}`);
  const way = pick((await searchParams).way, WORD_WAYS.map((w) => w.value));
  const link = (to: string) => `/words/${list.id}/practise?way=${to}`;
  const steps = await listRound(user.id, list.words, way);

  return (
    <PracticeFrame art="cards" title={list.name} intro="Up to ten words from your list." back={{ href: `/words/${list.id}`, label: "Back to the list" }}>
      <SegmentedLinks label="Direction" items={WORD_WAYS.map((w) => ({ label: w.label, href: link(w.value) }))} current={link(way)} />
      <Round key={crypto.randomUUID()} steps={steps} userId={user.id} activity="words" />
    </PracticeFrame>
  );
}
