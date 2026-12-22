import { notFound } from "next/navigation";
import { StoryPicture } from "@/components/stories/StoryPicture";
import { StoryReader } from "@/components/stories/StoryReader";
import { requireUser } from "@/lib/auth";
import { getStoryProgress } from "@/lib/stories/progress";
import { getStory } from "@/lib/stories/stories";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props) {
  const story = getStory((await params).id);
  return { title: `${story?.titleEnglish ?? "Stories"} | NihoLearn` };
}

export default async function StoryPage({ params }: Props) {
  const story = getStory((await params).id);
  if (!story) notFound();
  const user = await requireUser();
  const progress = await getStoryProgress(user.id, [story]);
  return <StoryReader story={story} progress={progress} picture={<StoryPicture storyId={story.id} />} />;
}
