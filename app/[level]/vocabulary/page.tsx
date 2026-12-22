import type { Prisma } from "@prisma/client";
import Form from "next/form";
import { BackLink } from "@/components/learn/BackLink";
import { SourcesLink } from "@/components/learn/SourcesLink";
import { StatusPicker } from "@/components/learn/StatusPicker";
import { WordRow } from "@/components/learn/WordRow";
import { Tama } from "@/components/street/Tama";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { PageHeading } from "@/components/ui/PageHeading";
import { SegmentedLinks } from "@/components/ui/Segmented";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { readLevel } from "@/lib/learn/levels";
import type { Marked } from "@/lib/learn/status";

const PAGE_SIZE = 40;
const FILTERS = [
  { label: "All", value: "all" },
  { label: "Not started", value: "unlearned" },
  { label: "Learning", value: "reviewing" },
  { label: "Known", value: "mastered" },
];

type Props = {
  params: Promise<{ level: string }>;
  searchParams: Promise<{ q?: string | string[]; show?: string | string[]; page?: string | string[] }>;
};

const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value) ?? "";

export async function generateMetadata({ params }: Props) {
  return { title: `${(await params).level.toUpperCase()} words | NihoLearn` };
}

export default async function WordsPage({ params, searchParams }: Props) {
  const { slug, label } = readLevel((await params).level);
  const user = await requireUser();
  const query = await searchParams;
  const search = one(query.q).trim().slice(0, 60);
  const show = FILTERS.some((filter) => filter.value === one(query.show)) ? one(query.show) : "all";

  const where: Prisma.VocabularyWhereInput = {
    level: label,
    ...(search && {
      OR: [{ word: { contains: search } }, { reading: { contains: search } }, { meaning: { contains: search, mode: "insensitive" } }],
    }),
    ...(show === "unlearned" && { progress: { none: { userId: user.id, status: { not: "unlearned" } } } }),
    ...((show === "reviewing" || show === "mastered") && { progress: { some: { userId: user.id, status: show } } }),
  };
  const total = await prisma.vocabulary.count({ where });
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(pages, Math.max(1, Math.trunc(Number(one(query.page))) || 1));
  const words = await prisma.vocabulary.findMany({
    where,
    orderBy: { id: "asc" },
    skip: (page - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
    include: { progress: { where: { userId: user.id }, select: { status: true } } },
  });

  const link = (change: { show?: string; page?: number }) => {
    const next = new URLSearchParams();
    if (search) next.set("q", search);
    if ((change.show ?? show) !== "all") next.set("show", change.show ?? show);
    if (change.page && change.page > 1) next.set("page", String(change.page));
    const text = next.toString();
    return `/${slug}/vocabulary${text ? `?${text}` : ""}`;
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <BackLink href={`/${slug}`}>Back to {label}</BackLink>
        <PageHeading intro={`Mark the words you already know and they count towards ${label}.`}>{label} words</PageHeading>
      </div>
      <Form action={`/${slug}/vocabulary`} className="flex flex-wrap items-end gap-3">
        <label className="flex min-w-0 flex-1 basis-64 flex-col gap-1.5 font-bold">
          Search
          <input
            type="search"
            name="q"
            defaultValue={search}
            placeholder="みず, 水 or water"
            className="min-h-13 rounded-md border-[1.5px] border-muted bg-paper px-3.5 text-[17px] font-medium placeholder:text-muted"
          />
        </label>
        {show !== "all" && <input type="hidden" name="show" value={show} />}
        <Button type="submit" variant="second">
          Search
        </Button>
      </Form>
      <SegmentedLinks
        label="Which words to show"
        items={FILTERS.map((filter) => ({ label: filter.label, href: link({ show: filter.value }) }))}
        current={link({ show })}
      />
      <p role="status">
        {total} {total === 1 ? "word" : "words"}
        {search && ` for “${search}”`}
      </p>
      {words.length > 0 ? (
        <ul className="border-b-[1.5px] border-line">
          {words.map((word) => (
            <WordRow key={word.id} word={word}>
              <StatusPicker
                compact
                target={{ kind: "vocab", id: word.id, level: label }}
                name={word.word}
                initial={(word.progress[0]?.status as Marked) ?? "unlearned"}
              />
            </WordRow>
          ))}
        </ul>
      ) : (
        <Notice
          picture={<Tama pose="sit" decorative />}
          title={search ? "No words match" : "Nothing here yet"}
          action={
            <Button variant="second" href={`/${slug}/vocabulary`}>
              Show all {label} words
            </Button>
          }
        >
          {search
            ? "Try part of the word, its reading in hiragana, or one English word."
            : "Mark a word as Learning or Known and it will be listed here."}
        </Notice>
      )}
      {pages > 1 && (
        <nav aria-label="Pages" className="flex items-center justify-between gap-4">
          {page > 1 ? <Button variant="second" href={link({ page: page - 1 })}>Previous</Button> : <span />}
          <span>
            Page {page} of {pages}
          </span>
          {page < pages ? <Button variant="second" href={link({ page: page + 1 })}>Next</Button> : <span />}
        </nav>
      )}
      <SourcesLink />
    </div>
  );
}
