import Link from "next/link";
import { notFound } from "next/navigation";
import { BackLink } from "@/components/learn/BackLink";
import { SourcesLink } from "@/components/learn/SourcesLink";
import { StatusPicker } from "@/components/learn/StatusPicker";
import { StrokeOrder } from "@/components/learn/StrokeOrder";
import { WordRow } from "@/components/learn/WordRow";
import { Button } from "@/components/ui/Button";
import { KanaSquare } from "@/components/ui/KanaSquare";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getKanjiStrokes, listReadings } from "@/lib/learn/kanji";
import { readLevel } from "@/lib/learn/levels";
import { lookAlikesOf } from "@/lib/learn/look-alikes";
import type { Marked } from "@/lib/learn/status";

const EXAMPLES = 5;

type Props = { params: Promise<{ level: string; character: string }> };

export async function generateMetadata({ params }: Props) {
  return { title: `${decodeURIComponent((await params).character)} | NihoLearn` };
}

export default async function KanjiDetailPage({ params }: Props) {
  const { level, character: encoded } = await params;
  const { slug, label } = readLevel(level);
  const user = await requireUser();
  const character = decodeURIComponent(encoded);
  const kanji = await prisma.kanji.findFirst({ where: { character, jlpt: label } });
  if (!kanji) notFound();

  const [strokeFile, mark, words, next, alike] = await Promise.all([
    getKanjiStrokes(slug),
    prisma.kanjiProgress.findUnique({ where: { userId_kanjiId: { userId: user.id, kanjiId: character } } }),
    prisma.vocabulary.findMany({ where: { word: { contains: character } }, orderBy: [{ level: "desc" }, { id: "asc" }], take: 60 }),
    prisma.kanji.findFirst({
      where: { jlpt: label, frequency: { gt: kanji.frequency ?? 0 } },
      orderBy: { frequency: "asc" },
      select: { character: true },
    }),
    prisma.kanji.findMany({ where: { character: { in: lookAlikesOf(character) } }, select: { character: true, meaning: true, jlpt: true }, orderBy: { jlpt: "desc" } }),
  ]);
  // Easiest level first, then the shortest word, so 日 comes before 明後日.
  const examples = words.sort((a, b) => b.level.localeCompare(a.level) || a.word.length - b.word.length).slice(0, EXAMPLES);
  const strokes = strokeFile[character];
  const readings = [
    { name: "Kun", note: "the Japanese reading", list: listReadings(kanji.kunyomi) },
    { name: "On", note: "the reading from Chinese", list: listReadings(kanji.onyomi) },
  ].filter((kind) => kind.list.length > 0);
  const meaning = kanji.meaning.replace(/;\s*/g, ", ");

  return (
    <div className="flex flex-col gap-4">
      <BackLink href={`/${slug}/kanji`}>Back to {label} kanji</BackLink>
      <div className="flex flex-col gap-8 lg:flex-row lg:gap-14">
        <div className="flex w-full max-w-[340px] shrink-0 flex-col gap-3.5 self-center lg:self-start">
          <KanaSquare character={character} strokes={strokes} weight={5.5} animate />
          {strokes && <StrokeOrder character={character} strokes={strokes} />}
          <Button href={`/practice/kanji?write=${character}`} full>
            <span>Write <span lang="ja">{character}</span></span>
          </Button>
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-7">
          <div className="flex flex-col gap-2">
            <h1 className="font-sign text-[32px] leading-[1.1] text-balance first-letter:uppercase lg:text-5xl">{meaning}</h1>
            <p className="text-[17px]">
              {strokes ? `${strokes.length} ${strokes.length === 1 ? "stroke" : "strokes"}. ` : ""}
              {label}.
            </p>
          </div>
          {readings.length > 0 && (
            <section className="flex flex-col gap-1.5">
              <h2 className="font-sign text-xl leading-tight">How it is read</h2>
              <dl className="flex flex-col gap-2">
                {readings.map((kind) => (
                  <div key={kind.name}>
                    <dt className="text-muted">
                      <b className="text-ink">{kind.name}</b>, {kind.note}
                    </dt>
                    <dd lang="ja" className="font-kana text-2xl font-semibold">
                      {/* One box a reading, so a line never breaks inside one. */}
                      {kind.list.map((reading, i) => (
                        <span key={reading} className="inline-block">
                          {reading}
                          {i < kind.list.length - 1 && "、"}
                        </span>
                      ))}
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="text-muted">Learn the reading together with a word. The word tells you which one to use.</p>
            </section>
          )}
          <section className="flex flex-col gap-2.5">
            <h2 className="font-sign text-xl leading-tight">Words that use it</h2>
            {examples.length > 0 ? (
              <ul className="board">
                {examples.map((word) => (
                  <WordRow key={word.id} word={word} />
                ))}
              </ul>
            ) : (
              <p className="text-muted">None of the words in our lists use this kanji.</p>
            )}
          </section>
          {alike.length > 0 && (
            <section className="flex flex-col gap-2.5">
              <h2 className="font-sign text-xl leading-tight">Easy to mix up with</h2>
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {alike.map((other) => (
                  <li key={other.character}>
                    <Link href={`/${other.jlpt.toLowerCase()}/kanji/${other.character}`} className="px-key flex h-full items-center gap-3 bg-sheet px-3 pt-2 pb-3">
                      <span lang="ja" className="font-kana text-4xl font-semibold">{other.character}</span>
                      <span className="min-w-0 text-[15px] leading-snug break-words">{other.meaning.replace(/;\s*/g, ", ")}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <Link href={`/practice/kanji-quiz?level=${slug}&ask=alike`} className="inline-flex min-h-11 items-center self-start font-bold text-main underline underline-offset-4">
                Practise look-alikes
              </Link>
            </section>
          )}
          <section className="flex flex-col gap-2.5">
            <h2 className="font-sign text-xl leading-tight">How well do you know it?</h2>
            <StatusPicker
              target={{ kind: "kanji", id: character, level: label }}
              name={character}
              initial={(mark?.status as Marked) ?? "unlearned"}
            />
          </section>
          {next && (
            <Button variant="second" href={`/${slug}/kanji/${next.character}`} className="self-start">
              <span>Next kanji: <span lang="ja">{next.character}</span></span>
            </Button>
          )}
        </div>
      </div>
      <SourcesLink />
    </div>
  );
}
