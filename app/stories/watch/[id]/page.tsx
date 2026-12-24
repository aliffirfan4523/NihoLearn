import { notFound } from "next/navigation";
import { VideoWatcher } from "@/components/videos/VideoWatcher";
import { requireUser } from "@/lib/auth";
import { findKanjiStrokes } from "@/lib/learn/kanji";
import { getVideo, getVideoProgress } from "@/lib/videos/server";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props) {
  await requireUser();
  const video = await getVideo((await params).id);
  return { title: `${video?.title ?? "Watch"} | NihoLearn` };
}

export default async function VideoPage({ params }: Props) {
  const user = await requireUser();
  const video = await getVideo((await params).id);
  if (!video) notFound();
  const [progress, kanjiStrokes] = await Promise.all([
    getVideoProgress(user.id, video),
    findKanjiStrokes(JSON.stringify(video.lines).match(/\p{Script=Han}/gu) ?? []),
  ]);
  return <VideoWatcher video={video} progress={progress} kanjiStrokes={kanjiStrokes} />;
}
