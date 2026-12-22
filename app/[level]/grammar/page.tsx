import { BackLink } from "@/components/learn/BackLink";
import { StatusPicker } from "@/components/learn/StatusPicker";
import { Tama } from "@/components/street/Tama";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { PageHeading } from "@/components/ui/PageHeading";
import { SoundButton } from "@/components/ui/SoundButton";
import { requireUser } from "@/lib/auth";
import { n5Grammar } from "@/lib/data/n5-grammar";
import { readLevel } from "@/lib/learn/levels";
import { getGrammarMarks } from "@/lib/learn/server";

type Props = { params: Promise<{ level: string }> };

export async function generateMetadata({ params }: Props) {
  return { title: `${(await params).level.toUpperCase()} grammar | NihoLearn` };
}

export default async function GrammarPage({ params }: Props) {
  const { slug, label } = readLevel((await params).level);
  const user = await requireUser();

  if (slug !== "n5") {
    return (
      <div className="flex flex-col gap-6">
        <BackLink href={`/${slug}`}>Back to {label}</BackLink>
        <Notice
          headingLevel="h1"
          picture={<Tama pose="yarn" decorative />}
          title={`${label} grammar is not written yet`}
          action={
            <Button variant="second" href={`/${slug}/kanji`}>
              Go to {label} kanji
            </Button>
          }
        >
          {label} kanji and words are ready. Grammar will appear here when it is done.
        </Notice>
      </div>
    );
  }

  const marks = await getGrammarMarks(user.id);
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <BackLink href="/n5">Back to N5</BackLink>
        <PageHeading intro={`${n5Grammar.length} points, each with sentences you can hear.`}>N5 grammar</PageHeading>
      </div>
      <div>
        {n5Grammar.map((point) => (
          <article key={point.id} id={point.id} className="flex scroll-mt-6 flex-col gap-4 border-t-[1.5px] border-line py-6">
            <div className="flex flex-col gap-1">
              <h2 lang="ja" className="font-kana text-[28px] leading-tight font-semibold">
                {point.title}
              </h2>
              <p className="text-[17px]">{point.meaning}</p>
              <p className="text-muted">
                Pattern: <span lang="ja">{point.structure}</span>
              </p>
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
            <StatusPicker target={{ kind: "grammar", id: point.id, level: label }} name={point.title} initial={marks.get(point.id) ?? "unlearned"} />
          </article>
        ))}
      </div>
    </div>
  );
}
