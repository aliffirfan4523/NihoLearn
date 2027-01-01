import { StoryCard } from "@/components/stories/StoryCard";
import { StoryShelves } from "@/components/stories/StoryShelves";
import { PageHeading } from "@/components/ui/PageHeading";
import { StoriesTabs } from "@/components/videos/StoriesTabs";
import type { Story } from "@/lib/stories/model";
import type { FinishedStories } from "@/lib/stories/finished";
import type { StoryProgress } from "@/lib/stories/progress";

/** One shelf for each JLPT level that has stories. A new shelf also gets its own key in the filter. */
const SHELVES = [
  { level: "N5", title: "First stories", about: "Polite Japanese in short lines, with spaces between the words." },
  { level: "N4", title: "Everyday stories", about: "Mostly casual Japanese, the way friends talk and text. No spaces." },
  { level: "N3", title: "Longer stories", about: "Written Japanese with longer sentences, the way a book or a blog tells a story." },
  { level: "N2", title: "Columns and essays", about: "Written Japanese for grown-up readers, with the grammar of columns and essays." },
  { level: "N1", title: "Advanced reading", about: "Formal notices, proverbs and literary turns, as in a novel or a newspaper." },
] as const;

/** A shut shelf shows this many: the first ones not finished yet. */
const ON_SHOW = 3;

export function StoryList({ stories, progress, finished }: { stories: Story[]; progress: StoryProgress; finished: FinishedStories }) {
  const met = new Set([...progress.inReviews, ...progress.learned]);
  const onShow = new Set(
    SHELVES.flatMap(({ level }) => {
      const shelf = stories.filter((story) => story.level === level);
      return [...shelf.filter((story) => !finished[story.id]), ...shelf.filter((story) => finished[story.id])].slice(0, ON_SHOW);
    }).map((story) => story.id),
  );
  return (
    <div className="flex flex-col gap-10">
      <PageHeading place="bookshop" intro="Short stories where you can tap any word. Keep the ones you want to remember.">Stories</PageHeading>
      <StoriesTabs current="/stories" />
      <StoryShelves
        shelves={SHELVES.map(({ level, title, about }) => ({
          level,
          count: stories.filter((story) => story.level === level).length,
          more: stories.filter((story) => story.level === level && !onShow.has(story.id)).length,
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
              <ul className="grid gap-x-7 gap-y-3 sm:gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
                {stories.filter((story) => story.level === level).map((story, at) => (
                  <StoryCard key={story.id} story={story} at={at} met={met} done={finished[story.id]} extra={!onShow.has(story.id)} />
                ))}
              </ul>
            </section>
          ),
        }))}
      />
    </div>
  );
}
