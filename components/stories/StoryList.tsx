import Link from "next/link";
import { StoryPicture } from "@/components/stories/StoryPicture";
import { StoryShelves } from "@/components/stories/StoryShelves";
import { PageHeading } from "@/components/ui/PageHeading";
import { StoriesTabs } from "@/components/videos/StoriesTabs";
import { newWords, tokensText, type Story } from "@/lib/stories/model";
import type { FinishedStories } from "@/lib/stories/finished";
import type { StoryProgress } from "@/lib/stories/progress";

const SPINES = ["bg-start", "bg-[#A98BEB]", "bg-gold", "bg-[#D63A4F]"];

/** One shelf for each JLPT level that has stories. A new shelf also gets its own key in the filter. */
const SHELVES = [
  { level: "N5", title: "First stories", about: "Polite Japanese in short lines, with spaces between the words." },
  { level: "N4", title: "Everyday stories", about: "Mostly casual Japanese, the way friends talk and text. No spaces." },
  { level: "N3", title: "Longer stories", about: "Written Japanese with longer sentences, the way a book or a blog tells a story." },
  { level: "N2", title: "Columns and essays", about: "Written Japanese for grown-up readers, with the grammar of columns and essays." },
  { level: "N1", title: "Advanced reading", about: "Formal notices, proverbs and literary turns, as in a novel or a newspaper." },
] as const;

export function StoryList({ stories, progress, finished }: { stories: Story[]; progress: StoryProgress; finished: FinishedStories }) {
  const met = new Set([...progress.inReviews, ...progress.learned]);
  return (
    <div className="flex flex-col gap-10">
      <PageHeading place="bookshop" intro="Short stories where you can tap any word. Keep the ones you want to remember.">Stories</PageHeading>
      <StoriesTabs current="/stories" />
      <StoryShelves
        shelves={SHELVES.map(({ level, title, about }) => ({
          level,
          count: stories.filter((story) => story.level === level).length,
          shelf: (
            <section aria-labelledby={`shelf-${level}`} className="flex flex-col gap-5">
              <div className="flex flex-col gap-1">
                <h2 id={`shelf-${level}`} className="font-sign text-[24px] leading-tight">{title}</h2>
                <p className="text-[17px] text-muted">{about}</p>
                {stories.some((story) => story.level === level && finished[story.id]) && (
                  <p className="text-[15px] font-bold">
                    {stories.filter((story) => story.level === level && finished[story.id]).length} of {stories.filter((story) => story.level === level).length} finished
                  </p>
                )}
              </div>
              <ul className="grid gap-x-7 gap-y-4 sm:gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
                {stories.filter((story) => story.level === level).map((story, at) => {
                  const fresh = newWords(story, met).length;
                  const done = finished[story.id];
                  return (
                    // Off screen, a cover isn't drawn and its letters aren't fetched until it is nearly in view.
                    <li key={story.id} className="when-near [contain-intrinsic-size:auto_170px] sm:[contain-intrinsic-size:auto_420px]">
                      <Link href={`/stories/${story.id}`} className="px-key hop relative flex h-full bg-sheet pb-1 sm:flex-col sm:pb-4">
                        {/* The spine of the book, and its picture for a cover. */}
                        <span aria-hidden className={`absolute inset-y-0 left-0 w-3 border-r-[3px] border-edge ${SPINES[at % SPINES.length]}`} />
                        <span className="hop-up ml-3 flex w-[36%] shrink-0 flex-col justify-end border-r-[3px] border-edge bg-[var(--scene-sky-2)] sm:block sm:w-auto sm:border-r-0 sm:border-b-[3px]">
                          <StoryPicture storyId={story.id} alone />
                        </span>
                        <span className="flex min-w-0 flex-col gap-0.5 px-3 py-2.5 sm:ml-3 sm:gap-1 sm:px-4 sm:pt-3.5 sm:pb-0">
                        <span lang="ja" className="font-kana text-[21px] font-semibold leading-snug sm:text-[24px]">
                          {tokensText(story.title)}
                        </span>
                        <span className="text-[17px] font-black">{story.titleEnglish}</span>
                        <span className="text-[16px] text-muted">{story.description}</span>
                        <span className="text-[15px] text-muted">
                          {story.level}, {story.lines.length} lines, {fresh === 0 ? "no new words" : `${fresh} new ${fresh === 1 ? "word" : "words"}`}
                        </span>
                        {done && (
                          <span className="mt-1 self-start border-[3px] border-edge bg-gold px-2 text-[15px] font-black text-cocoa">
                            Finished, {done.score} of {done.total} right
                          </span>
                        )}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          ),
        }))}
      />
    </div>
  );
}
