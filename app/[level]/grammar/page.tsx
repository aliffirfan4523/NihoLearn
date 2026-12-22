import { StatusPicker } from "@/components/learn/StatusPicker";
import { PageHeading } from "@/components/ui/PageHeading";
import { SoundButton } from "@/components/ui/SoundButton";
import { requireUser } from "@/lib/auth";
import { ExamNote } from "@/components/exam/ExamNote";
import { grammarByLevel } from "@/lib/data/grammar";
import { readLevel } from "@/lib/learn/levels";
import { getGrammarMarks } from "@/lib/learn/server";

type Props = { params: Promise<{ level: string }> };

export async function generateMetadata({ params }: Props) {
  return { title: `${(await params).level.toUpperCase()} grammar | NihoLearn` };
}

export default async function GrammarPage({ params }: Props) {
  const { slug, label } = readLevel((await params).level);
  const user = await requireUser();

  const points = grammarByLevel[slug];
  const marks = await getGrammarMarks(user.id);
  return (
    <div className="flex flex-col gap-6">
      <PageHeading place="market" back={{ label: `Back to ${label}`, href: `/${slug}` }} intro={`${points.length} points, each with sentences you can hear.`}>{label} grammar</PageHeading>
      <ExamNote />
      <div className="flex flex-col gap-5">
        {points.map((point) => (
          <article key={point.id} id={point.id} className="flex scroll-mt-6 flex-col gap-4 px bg-sheet p-5 lg:p-7">
            <div className="flex flex-col gap-1">
              <h2 lang="ja" className="font-kana text-[28px] leading-tight font-semibold">
                {point.title}
              </h2>
              <p className="text-[17px]">{point.meaning}</p>
              <p className="text-muted">
                Pattern: <span lang="ja">{point.structure}</span>
              </p>
            </div>
            {point.spoken && <p className="px bg-tint px-4 py-2.5">{point.spoken}</p>}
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
            <StatusPicker target={{ kind: "grammar", id: point.id, level: label }} name={point.title} initial={marks.get(point.id) ?? "unlearned"} />
          </article>
        ))}
      </div>
    </div>
  );
}
