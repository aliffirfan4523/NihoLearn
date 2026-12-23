import { LevelTabs } from "@/components/learn/LevelTabs";
import { StatusPicker } from "@/components/learn/StatusPicker";
import { Ja } from "@/components/path/Ja";
import { Button } from "@/components/ui/Button";
import { PageHeading } from "@/components/ui/PageHeading";
import { SoundButton } from "@/components/ui/SoundButton";
import { requireUser } from "@/lib/auth";
import { EVERYDAY_CHECKED_BY, EVERYDAY_GROUPS, everydayPoints, type EverydayGroup, type EverydayPoint } from "@/lib/everyday/points";
import { getGrammarMarks } from "@/lib/learn/server";
import type { Marked } from "@/lib/learn/status";

export const metadata = { title: "Everyday Japanese | NihoLearn" };

const GROUPS = Object.entries(EVERYDAY_GROUPS) as [EverydayGroup, string][];

export default async function EverydayPage() {
  const user = await requireUser();
  const marks = await getGrammarMarks(user.id);

  return (
    <div className="flex flex-col gap-7">
      <PageHeading place="market" intro={`${everydayPoints.length} things people say all the time when they talk, with the textbook form beside each one.`}>Everyday Japanese</PageHeading>
      <LevelTabs current="/everyday" />
      {!EVERYDAY_CHECKED_BY && (
        <p className="px bg-start-soft px-4 py-3 text-[15px]">
          These sentences have not been checked by a fluent speaker yet, so one may sound a little off.
        </p>
      )}
      <div>
        <Button variant="start" href="/practice/everyday">
          Practise ten
        </Button>
      </div>
      <nav aria-label="Jump to" className="flex flex-wrap gap-x-5">
        {GROUPS.map(([group, name]) => (
          <a key={group} href={`#${group}`} className="inline-flex min-h-11 items-center font-bold text-main underline underline-offset-4">
            {name}
          </a>
        ))}
      </nav>
      {GROUPS.map(([group, name]) => (
        <section key={group} id={group} className="scroll-mt-24">
          <div className="flex flex-wrap items-center justify-between gap-x-4 pb-3">
            <h2 className="font-sign text-[22px] leading-tight lg:text-[26px]">{name}</h2>
            <Button variant="quiet" href={`/practice/everyday?group=${group}`} className="px-0">
              Practise these
            </Button>
          </div>
          <div className="flex flex-col gap-5">
            {everydayPoints
              .filter((point) => point.group === group)
              .map((point) => (
                <div key={point.id} className="when-near"><Point point={point} mark={marks.get(point.id) ?? "unlearned"} /></div>
              ))}
          </div>
        </section>
      ))}
      <section className="flex max-w-[44em] flex-col px gap-3 bg-sheet p-5 lg:p-7">
        <h2 className="font-sign text-[22px] leading-tight lg:text-[26px]">Why these ones?</h2>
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
        <p className="text-muted">The studies back up the forms they name. The rest of the list, and every sentence here, was chosen and written for NihoLearn.</p>
      </section>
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

function Point({ point, mark }: { point: EverydayPoint; mark: Marked }) {
  return (
    <article id={point.id} className="flex scroll-mt-24 flex-col gap-3.5 px bg-sheet p-5 lg:p-7">
      <div className="flex flex-col gap-1">
        <h3 lang="ja" className="font-kana text-[28px] leading-tight font-semibold">
          {point.title}
        </h3>
        <p className="text-[17px] font-bold"><Ja>{point.meaning}</Ja></p>
        {point.instead && (
          <p className="text-muted">
            Textbook: <span lang="ja">{point.instead}</span>
          </p>
        )}
        <p className="max-w-[44em]"><Ja>{point.use}</Ja></p>
      </div>
      <ul className="flex flex-col gap-3">
        {point.examples.map((example) => (
          <li key={example.japanese} className="flex items-center gap-4">
            <SoundButton small text={example.japanese} />
            <div>
              <p lang="ja" className="font-kana text-xl font-semibold">
                {example.japanese}
              </p>
              <p lang="ja" className="text-muted">
                {example.reading}
              </p>
              <p>{example.english}</p>
            </div>
          </li>
        ))}
      </ul>
      <StatusPicker target={{ kind: "grammar", id: point.id, level: "Everyday" }} name={point.title} initial={mark} />
    </article>
  );
}
