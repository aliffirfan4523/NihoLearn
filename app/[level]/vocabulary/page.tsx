import type { Prisma } from "@prisma/client";
import Form from "next/form";
import Link from "next/link";
import { Pages } from "@/components/learn/Pages";
import { SourcesLink } from "@/components/learn/SourcesLink";
import { StatusPicker } from "@/components/learn/StatusPicker";
import { WordRow } from "@/components/learn/WordRow";
import { BigTama } from "@/components/street/BigTama";
import { Button } from "@/components/ui/Button";
import { AddingTo } from "@/components/words/AddingTo";
import { WordButton } from "@/components/words/ListControls";
import { Notice } from "@/components/ui/Notice";
import { PageHeading } from "@/components/ui/PageHeading";
import { SegmentedLinks } from "@/components/ui/Segmented";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getLists } from "@/lib/lists";
import { readLevel } from "@/lib/learn/levels";
import { bestFirst } from "@/lib/learn/search";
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
  searchParams: Promise<{ q?: string | string[]; show?: string | string[]; page?: string | string[]; list?: string | string[] }>;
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

  const matches: Prisma.VocabularyWhereInput = search
    ? { OR: [{ word: { contains: search } }, { reading: { contains: search } }, { meaning: { contains: search, mode: "insensitive" } }] }
    : {};
  // A learner looking a word up rarely knows which level it belongs to.
  const elsewhere = search
    ? await prisma.vocabulary.groupBy({ by: ["level"], where: { ...matches, level: { not: label } }, _count: { _all: true }, orderBy: { level: "desc" } })
    : [];
  const where: Prisma.VocabularyWhereInput = {
    level: label,
    ...matches,
    ...(show === "unlearned" && { progress: { none: { userId: user.id, status: { not: "unlearned" } } } }),
    ...((show === "reviewing" || show === "mastered") && { progress: { some: { userId: user.id, status: show } } }),
  };
  const total = await prisma.vocabulary.count({ where });
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(pages, Math.max(1, Math.trunc(Number(one(query.page))) || 1));
  const start = (page - 1) * PAGE_SIZE;
  const listing = { where, orderBy: { id: "asc" as const }, include: { progress: { where: { userId: user.id }, select: { status: true } } } };
  // A search shows the likeliest words first, so all of them are weighed before the page is cut.
  const words = search
    ? bestFirst(await prisma.vocabulary.findMany(listing), search).slice(start, start + PAGE_SIZE)
    : await prisma.vocabulary.findMany({ ...listing, skip: start, take: PAGE_SIZE });

  const lists = await getLists(user.id);
  // Only one of their own lists can be chosen.
  const chosen = lists.find((list) => list.id === one(query.list))?.id ?? "";
  const listed = new Set(
    chosen ? (await prisma.wordListWord.findMany({ where: { listId: chosen, wordId: { in: words.map((w) => w.id) } }, select: { wordId: true } })).map((w) => w.wordId) : [],
  );

  const link = (change: { show?: string; page?: number; list?: string }) => {
    const next = new URLSearchParams();
    if (search) next.set("q", search);
    if ((change.show ?? show) !== "all") next.set("show", change.show ?? show);
    if (change.page && change.page > 1) next.set("page", String(change.page));
    const list = change.list ?? chosen;
    if (list) next.set("list", list);
    const text = next.toString();
    return `/${slug}/vocabulary${text ? `?${text}` : ""}`;
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeading place="corner" back={{ label: `Back to ${label}`, href: `/${slug}` }} intro={<>Mark the words you already know and they count towards {label}. <Link href="/words" className="font-bold text-main underline underline-offset-4">Your word lists</Link></>}>{label} words</PageHeading>
      <Form action={`/${slug}/vocabulary`} className="flex flex-wrap items-end gap-3">
        <label className="flex min-w-0 flex-1 basis-64 flex-col gap-1.5 font-bold">
          Search
          <input
            type="search"
            name="q"
            defaultValue={search}
            placeholder="みず, 水 or water"
            className="min-h-13 px-field bg-sheet px-3.5 text-[17px] font-medium placeholder:text-muted"
          />
        </label>
        {show !== "all" && <input type="hidden" name="show" value={show} />}
        {chosen && <input type="hidden" name="list" value={chosen} />}
        <Button type="submit" variant="second">
          Search
        </Button>
      </Form>
      {lists.length > 0 && (
        <AddingTo
          value={chosen}
          // Changing the list keeps the page of words the learner is on.
          choices={[{ id: "", name: "No list" }, ...lists].map(({ id, name }) => ({ id, name, href: link({ list: id, page }) }))}
        />
      )}
      <SegmentedLinks
        label="Which words to show"
        items={FILTERS.map((filter) => ({ label: filter.label, href: link({ show: filter.value }) }))}
        current={link({ show })}
      />
      <p role="status">
        {total} {total === 1 ? "word" : "words"}
        {search && ` for “${search}”`}
      </p>
      {elsewhere.length > 0 && (
        <p className="-mt-3 flex flex-wrap items-center gap-x-4">
          <span>Also in other levels:</span>
          {elsewhere.map(({ level, _count }) => (
            <Link key={level} href={`/${level.toLowerCase()}/vocabulary?q=${encodeURIComponent(search)}`} className="inline-flex min-h-11 items-center font-bold text-main underline underline-offset-4">
              {level} ({_count._all})
            </Link>
          ))}
        </p>
      )}
      {words.length > 0 ? (
        <ul className="board">
          {words.map((word) => (
            <WordRow key={word.id} word={word}>
              {chosen && <WordButton listId={chosen} wordId={word.id} word={word.word.split(/;\s*/)[0]} on={listed.has(word.id)} />}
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
          picture={<BigTama pose="look" />}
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
      <Pages page={page} pages={pages} link={(to) => link({ page: to })} />
      <SourcesLink />
    </div>
  );
}
