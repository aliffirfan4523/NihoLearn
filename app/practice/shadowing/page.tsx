import Link from "next/link";
import { PracticeFrame } from "@/components/practice/PracticeFrame";
import { RepeatAfterMe, type SpokenLine } from "@/components/practice/RepeatAfterMe";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { EVERYDAY_CHECKED_BY } from "@/lib/everyday/points";
import { talks as ownTalks } from "@/lib/path/talks";
import type { StorySentence } from "@/lib/practice/cloze";
import { storyLines } from "@/lib/practice/spoken";

export const metadata = { title: "Repeat after me | NihoLearn" };

export default async function RepeatAfterMePage({ searchParams }: { searchParams: Promise<{ lines?: string | string[] }> }) {
  await requireUser();
  const asked = (await searchParams).lines;
  const [stories, talks] = await Promise.all([
    prisma.readingStory.findMany({ select: { id: true, titleEnglish: true, level: true, sentences: true }, orderBy: [{ level: "desc" }, { id: "asc" }] }),
    prisma.shadowingExercise.findMany({ select: { id: true, title: true, level: true, lines: true }, orderBy: { id: "asc" } }),
  ]);
  const groups = [
    { title: "Stories", items: stories.map((s) => ({ id: s.id, title: s.titleEnglish, level: s.level, lines: storyLines(JSON.parse(s.sentences) as StorySentence[]) })) },
    { title: "Conversations", items: [...ownTalks, ...talks.map((t) => ({ id: t.id, title: t.title, level: t.level, lines: JSON.parse(t.lines) as SpokenLine[] }))] },
  ].filter((group) => group.items.length > 0);

  const picked = groups.flatMap((g) => g.items).find((item) => item.id === asked);
  if (picked) {
    return (
      <PracticeFrame art="mic" title={picked.title} back={{ href: "/practice/shadowing", label: "Back to the list" }}>
        {!EVERYDAY_CHECKED_BY && ownTalks.some((talk) => talk.id === picked.id) && (
          <p className="px max-w-[640px] bg-start-soft px-4 py-3 text-[15px]">
            This conversation has not been checked by a fluent speaker yet, so a line may sound a little off.
          </p>
        )}
        <RepeatAfterMe title={picked.title} lines={picked.lines} />
      </PracticeFrame>
    );
  }
  return (
    <PracticeFrame art="mic" title="Repeat after me" intro="Listen to a line, say it, and record yourself if you want to compare.">
      <div className="grid gap-8 lg:grid-cols-2 lg:gap-14">
        {groups.map((group) => (
          <section key={group.title}>
            <h2 className="pb-4 font-sign text-[22px] leading-tight lg:text-[26px]">{group.title}</h2>
            <ul className="board">
              {group.items.map((item) => (
                <li key={item.id}>
                  <Link href={`/practice/shadowing?lines=${item.id}`} className="flex min-h-[68px] items-center justify-between gap-4 py-2.5 hover:bg-tint">
                    <span className="flex flex-col">
                      <span className="text-lg font-bold">{item.title}</span>
                      <span className="text-[15px] text-muted">
                        {item.level}, {item.lines.length} lines
                      </span>
                    </span>
                    <span className="font-bold text-main underline underline-offset-4">Start</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </PracticeFrame>
  );
}
