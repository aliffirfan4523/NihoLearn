import type { ReactNode } from "react";
import { LevelTabs } from "@/components/learn/LevelTabs";
import { Ja } from "@/components/path/Ja";
import { Button } from "@/components/ui/Button";
import { PageHeading } from "@/components/ui/PageHeading";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { requireUser } from "@/lib/auth";
import { n5Grammar } from "@/lib/data/n5-grammar";
import { prisma } from "@/lib/db";
import { readLevel } from "@/lib/learn/levels";
import { getGrammarMarks, getStatusLookup } from "@/lib/learn/server";
import { learnStatus } from "@/lib/learn/status";
import type { JlptLevelSlug } from "@/lib/routes";

const TITLES: Record<JlptLevelSlug, string> = {
  n5: "N5, the first JLPT level",
  n4: "N4, the second JLPT level",
  n3: "N3, the middle JLPT level",
  n2: "N2, one step from the top",
  n1: "N1, the highest JLPT level",
};

type Props = { params: Promise<{ level: string }> };

export async function generateMetadata({ params }: Props) {
  return { title: `${(await params).level.toUpperCase()} | NihoLearn` };
}

export default async function LevelPage({ params }: Props) {
  const { slug, label } = readLevel((await params).level);
  const user = await requireUser();
  const [kanji, words, kanjiStatus, wordStatus, grammarMarks] = await Promise.all([
    prisma.kanji.findMany({ where: { jlpt: label }, select: { character: true }, orderBy: [{ frequency: "asc" }, { id: "asc" }] }),
    prisma.vocabulary.findMany({ where: { level: label }, select: { id: true, word: true }, orderBy: { id: "asc" } }),
    getStatusLookup(user.id, "kanji"),
    getStatusLookup(user.id, "word"),
    getGrammarMarks(user.id),
  ]);
  const kanjiLeft = kanji.filter((k) => kanjiStatus(k.character) !== "known").map((k) => k.character);
  const wordsLeft = words.filter((w) => wordStatus(w.id) !== "known").map((w) => w.word.split(/;\s*/)[0]);
  const grammar = slug === "n5" ? n5Grammar : [];
  const grammarLeft = grammar.filter((g) => learnStatus({ marked: grammarMarks.get(g.id) }) !== "known");

  return (
    <div className="flex flex-col gap-7">
      <PageHeading place={slug === "n5" ? "gate" : "mountain"} intro="The JLPT tests reading and listening. Nobody asks you to write on the day; writing here is how you remember.">
        {TITLES[slug]}
      </PageHeading>
      <LevelTabs current={`/${slug}`} />
      <Section
        title="Kanji"
        picture={kanjiLeft[0] ?? kanji[0]?.character}
        next={kanjiLeft.slice(0, 5).join(", ")}
        known={kanji.length - kanjiLeft.length}
        total={kanji.length}
      >
        {kanjiLeft[0] && <Button ahead variant="second" href={`/${slug}/kanji/${kanjiLeft[0]}`}><span>Learn <span lang="ja">{kanjiLeft[0]}</span></span></Button>}
        <Button ahead variant="quiet" href={`/${slug}/kanji`}>All {label} kanji</Button>
        <Button variant="quiet" href={`/practice/kanji-quiz?level=${slug}`}>Quiz</Button>
      </Section>
      <Section
        title="Words"
        picture={wordsLeft.find((word) => word.length <= 2)}
        next={wordsLeft.slice(0, 3).join(", ")}
        known={words.length - wordsLeft.length}
        total={words.length}
      >
        <Button ahead variant="second" href={`/${slug}/vocabulary`}>See {label} words</Button>
        <Button variant="quiet" href={`/practice/vocabulary?level=${slug}`}>Practise {label} words</Button>
      </Section>
      {grammar.length > 0 ? (
        <Section
          title="Grammar"
          picture={(grammarLeft[0] ?? grammar[0]).title.replace(/[〜～]/g, "").slice(0, 1)}
          next={grammarLeft[0] && `${grammarLeft[0].title}, ${grammarLeft[0].meaning}`}
          known={grammar.length - grammarLeft.length}
          total={grammar.length}
        >
          <Button ahead variant="second" href={`/${slug}/grammar${grammarLeft[0] ? `#${grammarLeft[0].id}` : ""}`}>
            Read {grammarLeft[0] ? "the next point" : "the points again"}
          </Button>
        </Section>
      ) : (
        <div className="flex flex-col items-start gap-3 px bg-sheet p-5">
          <p className="text-muted">{label} grammar is not written yet. Everyday Japanese covers what people say when they talk, at any level.</p>
          <Button variant="second" href="/everyday">Go to Everyday Japanese</Button>
        </div>
      )}
    </div>
  );
}

function Section({ title, picture, next, known, total, children }: {
  title: string;
  picture?: string;
  next?: string;
  known: number;
  total: number;
  children: ReactNode;
}) {
  return (
    <section className="px flex gap-4 bg-sheet p-4 sm:gap-6 sm:p-6">
      <div
        aria-hidden
        lang="ja"
        className="flex size-[72px] shrink-0 items-center justify-center px bg-tint font-kana text-[32px] font-semibold whitespace-nowrap sm:size-[104px] sm:text-[42px]"
      >
        {picture}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-2.5">
        <h2 className="font-sign text-[22px] leading-tight lg:text-[26px]">{title}</h2>
        <p>{next ? <>Next: <Ja>{next}</Ja></> : "You know all of these."}</p>
        <ProgressBar label={`${title} known`} value={known} total={total} />
        <div className="flex flex-wrap gap-2 pt-1">{children}</div>
      </div>
    </section>
  );
}
