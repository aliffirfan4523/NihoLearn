import { Ja } from "@/components/path/Ja";
import { PracticeFrame } from "@/components/practice/PracticeFrame";
import { Round } from "@/components/practice/Round";
import { SegmentedLinks } from "@/components/ui/Segmented";
import { requireUser } from "@/lib/auth";
import { pick, type Query } from "@/lib/practice/links";
import { countRound, KINDS, tables, WAYS } from "@/lib/practice/numbers";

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
      {/* For looking before being asked, so it stays shut until wanted. */}
      <details key={kind} className="px max-w-[560px] bg-sheet playing:order-last playing:mt-4">
        <summary className="flex min-h-11 cursor-pointer items-center px-4 font-bold">How they are said</summary>
        <div className="flex flex-col gap-4 border-t-[3px] border-tint px-4 py-3">
          {tables(kind).map((table) => (
            <section key={table.title} aria-label={table.title}>
              <h2 className="font-bold"><Ja>{table.title}</Ja></h2>
              <dl className="mt-1.5 grid grid-cols-2 gap-x-4 gap-y-1 sm:grid-cols-3">
                {table.rows.map((row) => (
                  <div key={row.shown} className="flex flex-wrap items-baseline gap-x-2">
                    <dt className="text-muted">
                      <Ja>{row.shown}</Ja>
                    </dt>
                    <dd lang="ja" className="font-kana text-lg font-semibold">
                      {row.said}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
        </div>
      </details>
    </PracticeFrame>
  );
}
