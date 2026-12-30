import { StoryCard } from "@/components/stories/StoryCard";
import { PageHeading } from "@/components/ui/PageHeading";
import { StoriesTabs } from "@/components/videos/StoriesTabs";
import { requireUser } from "@/lib/auth";
import { getFinishedStories } from "@/lib/stories/finished";
import { getStoryProgress } from "@/lib/stories/progress";
import { storiesWithSong } from "@/lib/stories/stories";

export const metadata = {
  title: "Song stories | NihoLearn",
  description: "Longer Japanese stories that play with a song of their own.",
};

export default async function SongStoriesPage() {
  const user = await requireUser();
  const [progress, finished] = await Promise.all([getStoryProgress(user.id, storiesWithSong), getFinishedStories(user.id)]);
  const met = new Set([...progress.inReviews, ...progress.learned]);
  return (
    <div className="flex flex-col gap-10">
      <PageHeading place="bookshop" intro="Longer stories, each with a song of its own. The song plays while you read and turns down when a line is read out.">Song stories</PageHeading>
      <StoriesTabs current="/stories/songs" />
      <ul className="grid gap-x-7 gap-y-4 sm:grid-cols-2 sm:gap-y-9 lg:grid-cols-3">
        {storiesWithSong.map((story, at) => (
          <StoryCard key={story.id} story={story} at={at} met={met} done={finished[story.id]} square />
        ))}
      </ul>
    </div>
  );
}
