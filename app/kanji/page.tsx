import { LevelTabs } from "@/components/learn/LevelTabs";
import { Pages } from "@/components/learn/Pages";
import { SourcesLink } from "@/components/learn/SourcesLink";
import { StatusKey } from "@/components/learn/StatusKey";
import { StatusTile } from "@/components/learn/StatusTile";
import { Button } from "@/components/ui/Button";
import { LevelLine } from "@/components/ui/LevelLine";
import { PageHeading } from "@/components/ui/PageHeading";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { findKanjiStrokes } from "@/lib/learn/kanji";
import { getStatusLookup } from "@/lib/learn/server";
import { countStatuses, describeCount } from "@/lib/learn/status";
import { studyLevel } from "@/lib/level";
import { getKanjiLevel, KANJI_SET } from "@/lib/reviews/server";
import { formatLevel, jlptLevels, type JlptLevelSlug } from "@/lib/routes";

export const metadata = { title: "Kanji | NihoLearn" };

type Props = { searchParams: Promise<{ level?: string | string[]; page?: string | string[] }> };

const SETS_A_PAGE = 10;
const STOPS = jlptLevels.map((level) => ({ label: formatLevel(level), href: `/kanji?level=${level}` }));

export default async function KanjiSectionPage({ searchParams }: Props) {
  const user = await requireUser();
  const params = await searchParams;
  const slug = jlptLevels.find((level) => level === params.level) ?? (studyLevel(user.japaneseLevel).toLowerCase() as JlptLevelSlug);
  const label = formatLevel(slug);
  const [characters, statusOf] = await Promise.all([getKanjiLevel(label), getStatusLookup(user.id, "kanji")]);

  const sets = Array.from({ length: Math.ceil(characters.length / KANJI_SET) }, (_, i) => ({
    number: i + 1,
    characters: characters.slice(i * KANJI_SET, (i + 1) * KANJI_SET),
  }));
  // The next set to learn is the first with a kanji not started.
  const next = sets.find((set) => set.characters.some((character) => statusOf(character) === "new"));
  const pages = Math.max(1, Math.ceil(sets.length / SETS_A_PAGE));
  const nextPage = next ? Math.ceil(next.number / SETS_A_PAGE) : 1;
  const page = Math.min(pages, Math.max(1, Math.trunc(Number(params.page)) || nextPage));
  const shown = sets.slice((page - 1) * SETS_A_PAGE, page * SETS_A_PAGE);

  const onPage = shown.flatMap((set) => set.characters);
  const [rows, strokes] = await Promise.all([
    prisma.kanji.findMany({ where: { character: { in: onPage } }, select: { character: true, meaning: true } }),
    findKanjiStrokes(onPage),
  ]);
  const meanings = new Map(rows.map((row) => [row.character, row.meaning]));
  const lesson = (set: number) => `/lesson?kanji=${slug}&set=${set}`;

  return (
    <div className="flex flex-col gap-7">
      <PageHeading>Kanji</PageHeading>
      <div className="flex flex-col gap-5">
        <LevelTabs current="/kanji" />
        <LevelLine label="Kanji level" stops={STOPS} current={`/kanji?level=${slug}`} />
        <p className="text-lg">{describeCount(countStatuses(characters.map(statusOf)))}</p>
      </div>
      {next && (
        <Button ahead variant="start" className="self-start" href={lesson(next.number)}>
          <span>Learn <span lang="ja">{next.characters.join("")}</span></span>
        </Button>
      )}
      <StatusKey known="Written from memory on 3 different days, or marked by you" />
      <div className="flex max-w-[640px] flex-col gap-7">
        {shown.map((set) => {
          const started = set.characters.some((character) => statusOf(character) !== "new");
          return (
            <section key={set.number} className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-sign text-[22px] leading-tight lg:text-[26px]">Set {set.number}</h2>
                <Button variant="quiet" small href={lesson(set.number)} aria-label={`${started ? "Practise" : "Learn"} set ${set.number}`} className="mr-[3px]">
                  {started ? "Practise" : "Learn"}
                </Button>
              </div>
              <ul className="grid grid-cols-5 gap-x-2.5">
                {set.characters.map((character) => {
                  const meaning = meanings.get(character) ?? "";
                  return (
                    <li key={character} className="min-w-0">
                      <StatusTile character={character} strokes={strokes[character]} name={meaning} status={statusOf(character)} href={`/${slug}/kanji/${character}`} />
                      <span aria-hidden className="block truncate px-0.5 pt-1 text-center text-[13px] text-muted">{meaning.split(";")[0]}</span>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
      <Pages page={page} pages={pages} link={(to) => `/kanji?level=${slug}&page=${to}`} />
      <div className="mx-[3px] flex flex-wrap gap-4">
        <Button variant="quiet" small href={`/${slug}/kanji`}>Search all kanji</Button>
        <Button variant="quiet" small href="/draw">Draw to look up</Button>
        <Button variant="quiet" small href={`/practice/kanji-quiz?level=${slug}`}>{label} kanji quiz</Button>
      </div>
      <SourcesLink />
    </div>
  );
}
