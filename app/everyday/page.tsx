import { Examples } from "@/components/learn/Examples";
import { LevelTabs } from "@/components/learn/LevelTabs";
import { PointList } from "@/components/learn/PointList";
import { Ja } from "@/components/path/Ja";
import { Button } from "@/components/ui/Button";
import { Fold } from "@/components/ui/Fold";
import { PageHeading } from "@/components/ui/PageHeading";
import { requireUser } from "@/lib/auth";
import { EVERYDAY_CHECKED_BY, EVERYDAY_GROUPS, everydayPoints, type EverydayGroup, type EverydayPoint } from "@/lib/everyday/points";
import { getGrammarMarks } from "@/lib/learn/server";

export const metadata = { title: "Everyday Japanese | NihoLearn" };

const GROUPS = Object.entries(EVERYDAY_GROUPS) as [EverydayGroup, string][];

export default async function EverydayPage() {
  const user = await requireUser();
  const marks = await getGrammarMarks(user.id);

  return (
    <div className="flex flex-col gap-7">
      <PageHeading place="market" intro={`${everydayPoints.length} things people say all the time when they talk, with the textbook form beside each one.`}>Everyday Japanese</PageHeading>
      <LevelTabs current="/everyday" />
      <PointList
        level="Everyday"
        action={<Button variant="second" href="/practice/everyday">Practise ten</Button>}
        note={!EVERYDAY_CHECKED_BY && (
          <p className="px bg-start-soft px-4 py-3 text-[15px]">
            These sentences have not been checked by a fluent speaker yet, so one may sound a little off.
          </p>
        )}
        groups={GROUPS.map(([id, name]) => ({
          id,
          name,
          practise: `/practice/everyday?group=${id}`,
          points: everydayPoints.filter((point) => point.group === id).map((point) => ({
            id: point.id,
            title: point.title,
            meaning: point.meaning,
            mark: marks.get(point.id) ?? "unlearned",
            body: <PointBody point={point} />,
          })),
        }))}
      />
      <Fold className="max-w-[44em]" title={<h2 className="font-sign text-[20px] leading-tight lg:text-[24px]">Why these ones?</h2>} about="The studies behind this list">
        <div className="flex flex-col gap-3 border-t-[3px] border-tint p-4 lg:p-6">
        <p>
          Studies of how people really talk guided this list, not a test syllabus. In a{" "}
          <Out href="https://www2.ninjal.ac.jp/conversation/report/report04.pdf">national collection of everyday talk</Out>, <Ja>the short form ～てる and the word って</Ja>
          each come up more than 12,000 times in every million words.
        </p>
        <p>
          A <Out href="https://www.lang.nagoya-u.ac.jp/nichigen/menu7_folder/symposium/pdf/4/06.pdf">Nagoya University study</Out> gave 30 native speakers a
          speaking test. <Ja>They used short forms like ～てる and ～ちゃう 60% of the time.</Ja> Learners outside Japan used them 21% of the time.
        </p>
        <p>
          In <Out href="https://openscholar.uga.edu/record/4022/files/ankirskiy_rachel_a_202205_ma.pdf">recordings of local speech from four regions</Out>, <Ja>speakers left out を 62% of the time, が 29% and は 23%.</Ja>
        </p>
        <p>
          In a <Out href="https://repository.ninjal.ac.jp/record/2605/files/LRW2019_41_P-4-7.pdf">corpus of recorded daily conversation</Out>, <Ja>うん was by far the most common interjection,</Ja> which is why the path teaches short replies.
        </p>
        <p>
          A <Out href="https://www.kknews.co.jp/news/20261007o01">2026 government survey</Out> found that <Ja>most people in their 50s and younger say forms such as 見れた and 出れる.</Ja>
        </p>
        <p className="text-muted">The studies back up the forms they name. The rest of the list, and every sentence here, was chosen and written for NihoLearn.</p>
        </div>
      </Fold>
    </div>
  );
}

function Out({ href, children }: { href: string; children: string }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className="font-bold text-main underline underline-offset-4">
      {children}
    </a>
  );
}

function PointBody({ point }: { point: EverydayPoint }) {
  return (
    <>
      <div className="flex flex-col gap-1">
        {point.instead && <p className="text-muted">Textbook: <span lang="ja">{point.instead}</span></p>}
        <p className="max-w-[44em]"><Ja>{point.use}</Ja></p>
      </div>
      <Examples examples={point.examples} />
    </>
  );
}
