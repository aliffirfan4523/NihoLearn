import Link from "next/link";
import { StoryPicture } from "@/components/stories/StoryPicture";
import { PageHeading } from "@/components/ui/PageHeading";
import { newWords, tokensText, type Story } from "@/lib/stories/model";
import type { StoryProgress } from "@/lib/stories/progress";

export function StoryList({ stories, progress }: { stories: Story[]; progress: StoryProgress }) {
  const met = new Set([...progress.inReviews, ...progress.learned]);
  return (
    <div className="flex max-w-[760px] flex-col gap-6">
      <PageHeading intro="Short stories where you can tap any word. Keep the ones you want to remember.">Stories</PageHeading>
      <ul>
        {stories.map((story) => {
          const fresh = newWords(story, met).length;
          return (
            <li key={story.id} className="border-t-[1.5px] border-line">
              <Link href={`/stories/${story.id}`} className="flex items-center gap-4 py-4 hover:bg-tint">
                <span className="w-24 flex-none border-[1.5px] border-line sm:w-32">
                  <StoryPicture storyId={story.id} alone />
                </span>
                <span className="flex min-w-0 flex-col gap-1">
                <span lang="ja" className="font-kana text-[24px] font-semibold leading-snug">
                  {tokensText(story.title)}
                </span>
                <span className="text-[17px] font-bold">{story.titleEnglish}</span>
                <span className="text-[16px] text-muted">{story.description}</span>
                <span className="text-[15px] text-muted">
                  {story.level}, {story.lines.length} lines, {fresh === 0 ? "no new words" : `${fresh} new ${fresh === 1 ? "word" : "words"}`}
                </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
