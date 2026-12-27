import Form from "next/form";
import { notFound } from "next/navigation";
import { WordRow } from "@/components/learn/WordRow";
import { Button } from "@/components/ui/Button";
import { PageHeading } from "@/components/ui/PageHeading";
import { DeleteList, RenameList, WordButton } from "@/components/words/ListControls";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { bestFirst } from "@/lib/learn/search";
import { getList, NAME_LENGTH } from "@/lib/lists";
import { plural } from "@/lib/reviews/copy";

export const metadata = { title: "Word list | NihoLearn" };

const FOUND = 10;

export default async function ListPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ q?: string | string[] }> }) {
  const user = await requireUser();
  const list = await getList(user.id, (await params).id);
  if (!list) notFound();
  const { q } = await searchParams;
  const search = (typeof q === "string" ? q : "").trim().slice(0, 60);
  const matched = search
    ? await prisma.vocabulary.findMany({
        where: { OR: [{ word: { contains: search } }, { reading: { contains: search } }, { meaning: { contains: search, mode: "insensitive" } }] },
        // The easiest level first.
        orderBy: [{ level: "desc" }, { id: "asc" }],
      })
    : [];
  const found = bestFirst(matched, search).slice(0, FOUND);
  const listed = new Set(list.words.map((w) => w.id));

  return (
    <div className="flex flex-col gap-6">
      <PageHeading place="corner" back={{ label: "All your lists", href: "/words" }}>{list.name}</PageHeading>
      <div className="flex max-w-[640px] flex-col gap-6">
        <Form action={`/words/${list.id}`} className="flex flex-wrap items-end gap-3">
          <label className="flex min-w-0 flex-1 basis-56 flex-col gap-1.5 font-bold">
            Find a word to add
            <input type="search" name="q" defaultValue={search} placeholder="みず, 水 or water" className="min-h-13 px-field bg-sheet px-3.5 text-[17px] font-medium placeholder:text-muted" />
          </label>
          <Button type="submit" variant="second">
            Search
          </Button>
        </Form>
        {search && (
          <section aria-label="Found" className="flex flex-col gap-3">
            <p role="status">
              {found.length === 0 ? `No words match “${search}”.` : found.length === FOUND ? `The first ${FOUND} words for “${search}”.` : `${plural(found.length, "word")} for “${search}”.`}
            </p>
            {found.length > 0 && (
              <ul className="board">
                {found.map((word) => (
                  <WordRow key={word.id} word={word}>
                    <span className="text-[15px] text-muted">{word.level}</span>
                    <WordButton listId={list.id} wordId={word.id} word={word.word.split(/;\s*/)[0]} on={listed.has(word.id)} />
                  </WordRow>
                ))}
              </ul>
            )}
          </section>
        )}
        <section aria-label="On this list" className="flex flex-col gap-3">
          <h2 className="font-sign text-[22px] leading-tight">On this list: {plural(list.words.length, "word")}</h2>
          {list.words.length > 0 ? (
            <>
              <div className="flex flex-wrap gap-3">
                <Button href={`/words/${list.id}/practise`}>Practise these</Button>
                <a href={`/api/user/words?list=${list.id}`} download className="inline-flex min-h-13 items-center px-key bg-sheet px-5 pt-3 pb-4 text-[17px] font-black">
                  Download for Anki
                </a>
              </div>
              <ul className="board">
                {list.words.map((word) => (
                  <WordRow key={word.id} word={word}>
                    <WordButton listId={list.id} wordId={word.id} word={word.word.split(/;\s*/)[0]} on />
                  </WordRow>
                ))}
              </ul>
            </>
          ) : (
            <p>Nothing yet. Search for a word above and add it.</p>
          )}
        </section>
        <div className="flex flex-wrap items-center gap-3">
          <RenameList id={list.id} name={list.name} most={NAME_LENGTH} />
          <DeleteList id={list.id} />
        </div>
      </div>
    </div>
  );
}
