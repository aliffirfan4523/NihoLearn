"use client";

import { useEffect, useState } from "react";
import { storySong, type StorySong } from "@/lib/music";
import type { Story } from "@/lib/stories/model";
import { performanceOf } from "@/lib/stories/performances";

/** The song of a story, for as long as the story is open. It starts when the story is played. */
export function useStorySong(story: Story): StorySong | null {
  const [song] = useState(() => (story.song ? storySong(story.song.file, story.titleEnglish, performanceOf(story.id)?.songLevel) : null));
  useEffect(() => song?.close, [song]);
  return song;
}
