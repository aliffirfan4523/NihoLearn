import Form from "next/form";
import Link from "next/link";
import { Pages } from "@/components/learn/Pages";
import { SourcesLink } from "@/components/learn/SourcesLink";
import { StatusKey } from "@/components/learn/StatusKey";
import { StatusTile } from "@/components/learn/StatusTile";
import { Button } from "@/components/ui/Button";
import { PageHeading } from "@/components/ui/PageHeading";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getKanjiStrokes } from "@/lib/learn/kanji";
import { readLevel } from "@/lib/learn/levels";
import { getStatusLookup } from "@/lib/learn/server";
import { countStatuses, describeCount } from "@/lib/learn/status";

type Props = { params: Promise<{ level: string }>; searchParams: Promise<{ q?: string | string[]; page?: string | string[] }> };

const PAGE_SIZE = 100;

/** A kanji, one word of its meaning, or a reading in hiragana. Searches every level. */
const search = (text: string) =>
  prisma.kanji.findMany({
    where: {
      OR: [
        { character: { in: [...text] } },
        { meaning: { contains: text, mode: "insensitive" } },
        { onyomi: { contains: `"${text}"` } },
        { kunyomi: { contains: `"${text}"` } },
      ],
    },
    select: { character: true, meaning: true, jlpt: true },
    orderBy: [{ jlpt: "desc" }, { frequency: "asc" }, { id: "asc" }],
    take: 60,
  });

export async function generateMetadata({ params }: Pick<Props, "params">) {
  return { title: `${(await params).level.toUpperCase()} kanji | NihoLearn` };
}

export default async function KanjiPage({ params, searchParams }: Props) {
  const { slug, label } = readLevel((await params).level);
  const user = await requireUser();
  const { q, page: asked } = await searchParams;
  const text = (typeof q === "string" ? q : "").trim().slice(0, 40);
  const [rows, statusOf, strokes] = await Promise.all([
    text
      ? search(text)
      : prisma.kanji.findMany({
          where: { jlpt: label },
          select: { character: true, meaning: true, jlpt: true },
          orderBy: [{ frequency: "asc" }, { id: "asc" }],
        }),
    getStatusLookup(user.id, "kanji"),
    getKanjiStrokes(slug),
  ]);
  const kanji = rows.map((row) => ({ ...row, status: statusOf(row.character) }));
  // N1 has more than a thousand, too many for one page on a phone.
  const pages = Math.max(1, Math.ceil(kanji.length / PAGE_SIZE));
  const page = Math.min(pages, Math.max(1, Math.trunc(Number(asked)) || 1));
  const shown = kanji.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const link = (to: number) => `/${slug}/kanji${to > 1 ? `?page=${to}` : ""}`;

  return (
    <div className="flex flex-col gap-6">
      <PageHeading place="mountain" back={{ label: `Back to ${label}`, href: `/${slug}` }} intro={text ? undefined : `${describeCount(countStatuses(kanji.map((k) => k.status)))}. The most used kanji come first.`}>{label} kanji</PageHeading>
      <Form action={`/${slug}/kanji`} className="flex flex-wrap items-end gap-3">
        <label className="flex min-w-0 flex-1 basis-64 flex-col gap-1.5 font-bold">
          Search every level
          <input
            type="search"
            name="q"
            defaultValue={text}
            placeholder="水, みず or water"
            className="min-h-13 px-field bg-sheet px-3.5 text-[17px] font-medium placeholder:text-muted"
          />
        </label>
        <Button type="submit" variant="second">
          Search
        </Button>
      </Form>
      {text && (
        <p role="status" className="flex flex-wrap items-center gap-x-4">
          {kanji.length === 0 ? `No kanji match “${text}”. Try one English word, or the kanji itself.` : `${kanji.length} kanji for “${text}”`}
          <Link href={`/${slug}/kanji`} className="inline-flex min-h-11 items-center font-bold text-main underline underline-offset-4">
            Show all {label} kanji
          </Link>
        </p>
      )}
      <StatusKey known="Written from memory on 3 different days, or marked by you" />
      <ul className="grid grid-cols-5 gap-x-2.5 gap-y-4 sm:grid-cols-8 lg:grid-cols-10">
        {shown.map((k) => (
          <li key={k.character} className="min-w-0">
            <StatusTile
              character={k.character}
              strokes={text ? undefined : strokes[k.character]}
              name={k.meaning}
              status={k.status}
              href={`/${k.jlpt.toLowerCase()}/kanji/${k.character}`}
            />
            <span aria-hidden className="block truncate px-0.5 pt-1 text-center text-[13px] text-muted">
              {k.meaning.split(";")[0]}
            </span>
          </li>
        ))}
      </ul>
      <Pages page={page} pages={pages} link={link} />
      <SourcesLink />
    </div>
  );
}
