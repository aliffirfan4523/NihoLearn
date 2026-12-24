import { Notice } from "@/components/ui/Notice";
import { PageHeading } from "@/components/ui/PageHeading";
import { StoriesTabs } from "@/components/videos/StoriesTabs";
import { VideoShelves } from "@/components/videos/VideoShelves";
import { requireUser } from "@/lib/auth";
import { listVideos } from "@/lib/videos/server";

export const metadata = {
  title: "Watch | NihoLearn",
  description: "Japanese videos with subtitles where you can tap any word.",
};

export default async function WatchPage() {
  await requireUser();
  const videos = await listVideos();
  return (
    <div className="flex flex-col gap-8">
      <PageHeading place="bookshop" intro="Videos in Japanese, with subtitles where you can tap any word.">Watch</PageHeading>
      <StoriesTabs current="/stories/watch" />
      {videos.length === 0 ? (
        <Notice title="No videos yet">Videos will show here when they are added.</Notice>
      ) : (
        <VideoShelves videos={videos} />
      )}
    </div>
  );
}
