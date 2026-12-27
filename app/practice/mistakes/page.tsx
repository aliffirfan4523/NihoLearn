import Link from "next/link";
import { Ja } from "@/components/path/Ja";
import { NothingReady } from "@/components/practice/NothingReady";
import { PracticeFrame, type Back } from "@/components/practice/PracticeFrame";
import { Round } from "@/components/practice/Round";
import { Button } from "@/components/ui/Button";
import { requireUser } from "@/lib/auth";
import { KEPT_DAYS, getMistakes, type Mistake } from "@/lib/practice/mistakes";
import { ROUND, getMistakeRound } from "@/lib/practice/server";
import { missReason } from "@/lib/reviews/copy";
import { learnerClock } from "@/lib/reviews/server";

export const metadata = { title: "My mistakes | NihoLearn" };

const PRACTICE: Back = { href: "/practice", label: "Back to practice" };
const MINE: Back = { href: "/practice/mistakes", label: "Back to my mistakes" };
/** Enough to see what is going wrong without a page that never ends. */
const SHOWN = 30;

const GROUPS: { kind: Mistake["kind"]; title: string }[] = [
  { kind: "kana", title: "Letters" },
  { kind: "word", title: "Words" },
  { kind: "kanji", title: "Kanji" },
  { kind: "grammar", title: "Grammar" },
  { kind: "sentence", title: "Sentences" },
];

export default async function MistakesPage({ searchParams }: { searchParams: Promise<{ practise?: string | string[] }> }) {
  const user = await requireUser();
  const mistakes = await getMistakes(user.id, await learnerClock());

  if ((await searchParams).practise !== undefined && mistakes.length > 0) {
    return (
      <PracticeFrame art="brush" title="Putting them right" intro="Only what you have been missing." back={MINE}>
        <Round
          key={crypto.randomUUID()}
          steps={await getMistakeRound(mistakes)}
          userId={user.id}
          activity="mistakes"
          actions={
            <div className="flex flex-wrap gap-3 max-sm:[&>*]:flex-1 max-sm:[&>*]:px-3">
              <Button href={MINE.href}>{MINE.label}</Button>
              <Button variant="second" href={PRACTICE.href}>{PRACTICE.label}</Button>
            </div>
          }
        />
      </PracticeFrame>
    );
  }

  return (
    <PracticeFrame art="brush" title="My mistakes" back={PRACTICE} intro="What you have been missing. Get one right twice in a row and it leaves this list.">
      {mistakes.length === 0 ? (
        <NothingReady title="Nothing to fix" href="/lesson" action="Go to your lesson">
          {`Letters, words, grammar and sentences you miss show up here. Misses older than ${KEPT_DAYS} days are forgotten.`}
        </NothingReady>
      ) : (
        <>
          <Button full href="/practice/mistakes?practise" className="max-w-[560px]">
            {mistakes.length > ROUND ? `Practise the ${ROUND} missed most` : mistakes.length === 1 ? "Practise it" : `Practise these ${mistakes.length}`}
          </Button>
          {GROUPS.map(({ kind, title }) => {
            const rows = mistakes.filter((m) => m.kind === kind);
            return rows.length > 0 && <Group key={kind} title={title} rows={rows} />;
          })}
        </>
      )}
    </PracticeFrame>
  );
}

function Group({ title, rows }: { title: string; rows: Mistake[] }) {
  return (
    <section className="flex max-w-[560px] flex-col gap-2.5">
      <h2 className="font-sign text-[22px] leading-tight">{title} ({rows.length})</h2>
      <ul className="board">
        {rows.slice(0, SHOWN).map((row) => (
          <li key={row.itemId} className="py-3">
            <Entry row={row} />
          </li>
        ))}
      </ul>
      {rows.length > SHOWN && <p className="text-muted">And {rows.length - SHOWN} more, shown as these are put right.</p>}
    </section>
  );
}

function Entry({ row }: { row: Mistake }) {
  const missed = (
    <p className="text-[15px] text-muted">
      Missed {row.misses === 1 ? "once" : `${row.misses} times`}. {missReason(row.mistake)}
      {row.fixed > 0 && " Right once since, one more to go."}
    </p>
  );
  // A sentence or a grammar point is too long to stand beside its meaning.
  if (row.kind === "sentence" || row.kind === "grammar") {
    return (
      <div className="flex flex-col gap-1">
        {row.kind === "grammar" ? (
          <Link href="/n5/grammar" className="inline-flex min-h-11 items-center self-start text-lg font-bold underline underline-offset-4"><Ja>{row.text}</Ja></Link>
        ) : (
          <p lang="ja" className="font-kana text-xl leading-snug font-semibold break-words">{row.text}</p>
        )}
        <p><Ja>{row.meaning}</Ja></p>
        {missed}
      </div>
    );
  }
  const href = row.kind === "kana" ? `/kana/${row.text}` : row.kind === "kanji" ? `/${row.level!.toLowerCase()}/kanji/${row.text}` : null;
  const text = <span lang="ja" className="font-kana text-[28px] leading-tight font-semibold break-words">{row.text}</span>;
  return (
    <div className="flex items-center gap-4">
      <div className="min-w-16 max-w-[45%] shrink-0">
        {href ? <Link href={href} className="inline-flex min-h-11 min-w-11 items-center underline underline-offset-4">{text}</Link> : text}
      </div>
      <div className="min-w-0 flex-1">
        <p className="font-bold">
          {row.kind === "kana" ? <span data-romaji>{row.reading}</span> : null}
          {row.kind === "word" && row.reading !== row.text ? <span lang="ja">{row.reading} </span> : null}
          <Ja>{row.meaning}</Ja>
        </p>
        {missed}
      </div>
    </div>
  );
}
