import { PracticeFrame } from "@/components/practice/PracticeFrame";
import { Round } from "@/components/practice/Round";
import { SegmentedLinks } from "@/components/ui/Segmented";
import { requireUser } from "@/lib/auth";
import { pick, type Query } from "@/lib/practice/links";
import { countRound, KINDS, WAYS } from "@/lib/practice/numbers";

export const metadata = { title: "Numbers and time | NihoLearn" };

export default async function NumbersPage({ searchParams }: { searchParams: Promise<{ kind?: Query; way?: Query }> }) {
  const user = await requireUser();
  const query = await searchParams;
  const kind = pick(query.kind, KINDS.map((k) => k.value));
  const way = pick(query.way, WAYS.map((w) => w.value));
  const link = (toKind: string, toWay: string) => `/practice/numbers?kind=${toKind}&way=${toWay}`;

  return (
    <PracticeFrame art="till" title="Numbers and time" intro="Prices, clocks, calendars and counting: ten at a time, never the same round twice.">
      <SegmentedLinks label="What to practise" items={KINDS.map((k) => ({ label: k.label, href: link(k.value, way) }))} current={link(kind, way)} />
      <SegmentedLinks label="How" items={WAYS.map((w) => ({ label: w.label, href: link(kind, w.value) }))} current={link(kind, way)} />
      <Round key={crypto.randomUUID()} steps={countRound(kind, way)} userId={user.id} activity="numbers" />
    </PracticeFrame>
  );
}
