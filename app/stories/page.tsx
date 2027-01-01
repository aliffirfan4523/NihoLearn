import { StoryList } from "@/components/stories/StoryList";
import { requireUser } from "@/lib/auth";
import { getFinishedStories } from "@/lib/stories/finished";
import { getStoryProgress } from "@/lib/stories/progress";
import { stories } from "@/lib/stories/stories";

export const metadata = {
  title: "Stories | NihoLearn",
  description: "Short Japanese stories where you can tap any word.",
};

export default async function StoriesPage() {
  const user = await requireUser();
  const [progress, finished] = await Promise.all([getStoryProgress(user.id, stories), getFinishedStories(user.id)]);
  return <StoryList stories={stories} progress={progress} finished={finished} />;
}
