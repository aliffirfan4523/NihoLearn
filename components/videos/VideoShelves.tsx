"use client";

import Link from "next/link";
import { create } from "zustand";
import { Notice } from "@/components/ui/Notice";
import { LevelLine } from "@/components/ui/LevelLine";
import { Segmented } from "@/components/ui/Segmented";
import { minutes, thumbnail, type VideoSummary } from "@/lib/videos/model";
import { TOPICS, VIDEO_TOPICS } from "@/lib/videos/topics";

const ALL = "All";

// Kept until the site is loaded again, so coming back from a video shows the same choice.
const useChoice = create<{ level: string; topic: string }>(() => ({ level: ALL, topic: ALL }));

/** The videos, with keys to show one JLPT level, one topic, or both. */
export function VideoShelves({ videos }: { videos: VideoSummary[] }) {
  const { level, topic } = useChoice();
  const levels = [...new Set(videos.map((v) => v.level))];
  const topics = TOPICS.filter((t) => videos.some((v) => VIDEO_TOPICS[v.id] === t));
  const shown = videos.filter((v) => (level === ALL || v.level === level) && (topic === ALL || VIDEO_TOPICS[v.id] === topic));
  const options = (all: string, values: readonly string[]) => [ALL, ...values].map((value) => ({ label: value === ALL ? all : value, value }));
  return (
    <div className="flex flex-col gap-6">
      <LevelLine
        label="JLPT level"
        stops={[{ label: "All", name: "All levels", value: ALL }, ...levels.map((value) => ({ label: value, value }))]}
        current={level}
        onChange={(next) => useChoice.setState({ level: next })}
      />
      <Segmented label="Topic" options={options("All topics", topics)} value={topic} onChange={(next) => useChoice.setState({ topic: next })} />
      <p role="status" className="text-[15px] text-muted">
        {shown.length} {shown.length === 1 ? "video" : "videos"}
      </p>
      {shown.length === 0 ? (
        <Notice title="No videos for both yet">Choose another level or topic.</Notice>
      ) : (
        <ul className="grid gap-x-7 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((video) => (
            <li key={video.id}>
              <Link href={`/stories/watch/${video.id}`} className="px-key hop flex h-full flex-col bg-sheet pb-4">
                {/* The maker's own picture, from YouTube. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={thumbnail(video.id)} alt="" width={320} height={180} loading="lazy" className="aspect-video w-full border-b-[3px] border-edge object-cover" />
                <span className="flex flex-col gap-1 px-4 pt-3">
                  <span lang="ja" className="font-kana text-[19px] font-semibold leading-snug break-words">{video.title}</span>
                  <span className="text-[15px] text-muted">
                    {[video.level, VIDEO_TOPICS[video.id], minutes(video.seconds)].filter(Boolean).join(", ")}, by {video.maker}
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
