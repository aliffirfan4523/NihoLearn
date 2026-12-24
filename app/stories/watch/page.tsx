import Link from "next/link";
import { Notice } from "@/components/ui/Notice";
import { PageHeading } from "@/components/ui/PageHeading";
import { StoriesTabs } from "@/components/videos/StoriesTabs";
import { requireUser } from "@/lib/auth";
import { minutes, thumbnail } from "@/lib/videos/model";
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
        <ul className="grid gap-x-7 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
          {videos.map((video) => (
            <li key={video.id}>
              <Link href={`/stories/watch/${video.id}`} className="px-key hop flex h-full flex-col bg-sheet pb-4">
                {/* The maker's own picture, from YouTube. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={thumbnail(video.id)} alt="" width={320} height={180} className="aspect-video w-full border-b-[3px] border-edge object-cover" />
                <span className="flex flex-col gap-1 px-4 pt-3">
                  <span lang="ja" className="font-kana text-[19px] font-semibold leading-snug">{video.title}</span>
                  <span className="text-[15px] text-muted">
                    {video.level}, {minutes(video.seconds)}, by {video.maker}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
