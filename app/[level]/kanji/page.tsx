import { BackLink } from "@/components/learn/BackLink";
import { SourcesLink } from "@/components/learn/SourcesLink";
import { StatusKey } from "@/components/learn/StatusKey";
import { StatusTile } from "@/components/learn/StatusTile";
import { PageHeading } from "@/components/ui/PageHeading";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getKanjiStrokes } from "@/lib/learn/kanji";
import { readLevel } from "@/lib/learn/levels";
import { getStatusLookup } from "@/lib/learn/server";
import { countStatuses, describeCount } from "@/lib/learn/status";

type Props = { params: Promise<{ level: string }> };

export async function generateMetadata({ params }: Props) {
  return { title: `${(await params).level.toUpperCase()} kanji | NihoLearn` };
}

export default async function KanjiPage({ params }: Props) {
  const { slug, label } = readLevel((await params).level);
  const user = await requireUser();
  const [rows, statusOf, strokes] = await Promise.all([
    prisma.kanji.findMany({
      where: { jlpt: label },
      select: { character: true, meaning: true },
      orderBy: [{ frequency: "asc" }, { id: "asc" }],
    }),
    getStatusLookup(user.id, "kanji"),
    getKanjiStrokes(slug),
  ]);
  const kanji = rows.map((row) => ({ ...row, status: statusOf(row.character) }));
  // Drawn strokes make a heavy page, so the long levels use type.
  const drawn = kanji.length <= 200;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <BackLink href={`/${slug}`}>Back to {label}</BackLink>
        <PageHeading intro={`${describeCount(countStatuses(kanji.map((k) => k.status)))}. The most used kanji come first.`}>{label} kanji</PageHeading>
      </div>
      <StatusKey known="Written from memory on 3 different days, or marked by you" />
      <ul className="grid grid-cols-5 gap-y-3 sm:grid-cols-8 lg:grid-cols-10">
        {kanji.map((k) => (
          <li key={k.character} className="min-w-0">
            <StatusTile
              character={k.character}
              strokes={drawn ? strokes[k.character] : undefined}
              name={k.meaning}
              status={k.status}
              href={`/${slug}/kanji/${k.character}`}
            />
            <span aria-hidden className="block truncate px-0.5 pt-1 text-center text-[13px] text-muted">
              {k.meaning.split(";")[0]}
            </span>
          </li>
        ))}
      </ul>
      <SourcesLink />
    </div>
  );
}
