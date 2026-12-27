"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Play } from "lucide-react";
import { StoryText } from "@/components/stories/StoryText";
import { WordCard, type SaveState } from "@/components/stories/WordCard";
import { Button } from "@/components/ui/Button";
import { playJapaneseAudio, stopJapaneseAudio } from "@/lib/audio";
import { textOf, usageKey, type StoryWord } from "@/lib/stories/model";
import type { StoryProgress } from "@/lib/stories/progress";
import { lineAt, minutes, type Video } from "@/lib/videos/model";
import { useYouTube } from "./use-youtube";
import { patience } from "@/lib/patience";

export function VideoWatcher({
  video,
  progress,
  kanjiStrokes,
}: {
  video: Video;
  progress: StoryProgress;
  kanjiStrokes: Record<string, string[]>;
}) {
  const [time, setTime] = useState(0);
  const [english, setEnglish] = useState(true);
  const [selected, setSelected] = useState<{ word: StoryWord; button: HTMLButtonElement } | null>(null);
  const [saves, setSaves] = useState<Record<string, SaveState>>({});
  const { holder, ready, failed, pause, playFrom } = useYouTube(video.id, video.title, setTime);
  const cardRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const knownKanji = useMemo(() => new Set(progress.knownKanji), [progress]);
  const learned = useMemo(() => new Set(progress.learned), [progress]);
  const met = useMemo(
    () => new Set([...progress.inReviews, ...progress.learned, ...Object.keys(saves).filter((key) => saves[key] === "saved")]),
    [progress, saves]
  );
  const at = lineAt(video.lines, time);
  const now = video.lines[at];

  useEffect(() => stopJapaneseAudio, []);

  // Beside the video the lines scroll by themselves and follow what is being said, unless a word is open.
  const reading = selected !== null;
  useEffect(() => {
    const list = listRef.current;
    const line = list?.querySelector('[aria-current="true"]');
    if (!list || !line || reading || getComputedStyle(list).overflowY !== "auto") return;
    list.scrollTop += line.getBoundingClientRect().top - list.getBoundingClientRect().top - list.clientHeight / 3;
  }, [at, reading]);

  // The card floats over the lines on a phone. Keep the tapped word in sight above it.
  useEffect(() => {
    if (!selected || !cardRef.current) return;
    const card = cardRef.current.getBoundingClientRect();
    const word = selected.button.getBoundingClientRect();
    const covered = word.right > card.left && word.left < card.right ? word.bottom + 16 - card.top : 0;
    if (covered > 0) window.scrollBy({ top: covered });
  }, [selected]);

  const select = useCallback(
    (word: StoryWord, button: HTMLButtonElement) => {
      pause();
      setSelected({ word, button });
    },
    [pause]
  );

  const saveState = (word: StoryWord): SaveState => {
    const key = usageKey(word);
    return learned.has(key) ? "learned" : met.has(key) ? "saved" : (saves[key] ?? "none");
  };

  async function save(word: StoryWord) {
    const key = usageKey(word);
    setSaves((s) => ({ ...s, [key]: "saving" }));
    let state: SaveState = "failed";
    try {
      const response = await fetch("/api/reviews", { signal: patience(),
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "word", itemId: progress.itemIds[key] }),
      });
      if (response.ok) state = "saved";
    } catch {
      // Offline: the card says so and offers another try.
    }
    setSaves((s) => ({ ...s, [key]: state }));
  }

  function closeCard() {
    selected?.button.focus();
    setSelected(null);
  }

  const textProps = { knownKanji, learned, met, selected: selected?.word ?? null, onSelect: select };

  // On a wide screen the video takes most of the width and the lines scroll in their own column beside it.
  // On a narrower computer window the page is as wide as the video, with the lines below.
  return (
    <div
      data-wide
      className="lg:mx-auto lg:max-w-[max(30rem,calc((100svh-17.5rem)*16/9))] xl:max-w-none"
      onKeyDown={(e) => {
        if (e.key === "Escape" && selected) closeCard();
      }}
    >
      <div className="flex flex-col gap-5 lg:gap-2 xl:grid xl:grid-cols-[minmax(0,1fr)_clamp(20rem,28%,29rem)] xl:grid-rows-[auto_1fr] xl:gap-x-4">
        <header className="flex flex-col gap-2 lg:flex-row lg:flex-wrap lg:items-baseline lg:gap-x-4 lg:gap-y-0 xl:col-start-1 xl:row-start-2 xl:self-start">
          <Link href="/stories/watch" className="inline-flex min-h-11 items-center self-start text-[16px] font-bold text-main underline underline-offset-4 lg:self-auto">
            All videos
          </Link>
          <h1 lang="ja" className="font-kana text-[24px] font-semibold leading-snug lg:text-[20px]">
            {video.title}
          </h1>
          <p className="text-[16px] lg:text-[15px]">
            {video.level}, {minutes(video.seconds)}. A video by {video.maker}.{" "}
            <a href={`https://www.youtube.com/watch?v=${video.id}`} target="_blank" rel="noreferrer" className="font-bold text-main underline underline-offset-4">
              Watch it on YouTube
            </a>
          </p>
        </header>

        {/* The video and the line being said stay in view while the rest scrolls, where the screen is tall enough. */}
        <div className="contents">
          <div className="flex flex-col gap-3 bg-paper pb-2 [@media(min-height:640px)]:sticky [@media(min-height:640px)]:top-0 [@media(min-height:640px)]:z-10 xl:col-start-1 xl:row-start-1 xl:mx-auto xl:w-full xl:max-w-[max(30rem,calc((100svh-16rem)*16/9))] xl:[@media(min-height:640px)]:static">
            <div className="px aspect-video w-full overflow-hidden bg-sheet">
              <div ref={holder} className="h-full w-full [&>iframe]:h-full [&>iframe]:w-full" />
            </div>
            <section aria-label="Line being said" className="px max-h-[26svh] overflow-y-auto bg-sheet px-4 py-2 lg:max-h-[11rem] lg:px-5 lg:py-3 lg:text-center">
              {now ? (
                <>
                  <p lang="ja" className="font-kana text-[21px] font-semibold leading-[2] lg:text-[26px]">
                    <StoryText tokens={now.tokens} {...textProps} />
                  </p>
                  {english && <p className="text-[15px] text-muted">{now.english}</p>}
                </>
              ) : (
                <p className="py-2 text-[16px]">
                  {failed ? "The video did not load. You can still read the lines below." : "Play the video. The line being said shows here."}
                </p>
              )}
            </section>
          </div>
        </div>

        {/* Room to scroll, so the floating card never hides the last lines for good. */}
        <div
          ref={listRef}
          className={`flex w-full min-w-0 flex-col gap-4 xl:relative xl:col-start-2 xl:row-span-2 xl:row-start-1 xl:h-[calc(100svh-1rem)] xl:overflow-y-auto xl:pr-1 ${selected ? "lg:pb-[55svh]" : ""}`}
        >
          <div className="flex flex-wrap items-center gap-3 xl:sticky xl:top-0 xl:z-10 xl:flex-none xl:bg-paper xl:pb-2">
            <Button variant="second" className="min-h-12 px-[18px] py-2" aria-pressed={english} onClick={() => setEnglish(!english)}>
              {english ? "Hide English" : "Show English"}
            </Button>
          </div>
          <p className="text-[15px] text-muted">
            Tap any word to pause and see what it means. The subtitles and English are the video maker’s own. The word meanings were
            looked up by computer and not checked, so some may be wrong.
          </p>
          <ol className="board xl:flex-none">
            {video.lines.map((line, i) => (
              <li key={i} aria-current={i === at ? "true" : undefined} className={`flex items-start gap-3 py-3 ${i === at ? "bg-pink" : ""}`}>
                <button
                  type="button"
                  disabled={!ready}
                  aria-label={`Play from line ${i + 1}, ${minutes(line.start)}`}
                  onClick={() => playFrom(line.start)}
                  className="mt-1 flex h-11 w-11 flex-none cursor-pointer items-center justify-center px-key bg-gold pb-1 text-cocoa disabled:opacity-50"
                >
                  <Play size={18} fill="currentColor" />
                </button>
                <div className="min-w-0">
                  <p lang="ja" className="font-kana text-[20px] font-semibold leading-[2.1] lg:text-[22px]">
                    <StoryText tokens={line.tokens} {...textProps} />
                  </p>
                  {english && <p className="text-[15px] text-muted">{line.english}</p>}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* The card floats above the navigation on a phone, and at the corner on a computer. */}
      <section
        ref={cardRef}
        aria-label="Word"
        aria-live="polite"
        className={`px slip z-20 flex-col gap-3 bg-sheet p-4 lg:fixed lg:right-6 lg:bottom-6 lg:w-[360px] lg:p-[22px] ${
          selected ? "sticky bottom-[calc(3.75rem+env(safe-area-inset-bottom))] flex max-h-[60svh] overflow-y-auto" : "hidden"
        }`}
      >
        {selected && (
          <WordCard
            key={usageKey(selected.word)}
            word={selected.word}
            strokes={kanjiStrokes}
            save={saveState(selected.word)}
            onSave={() => save(selected.word)}
            onHear={() => playJapaneseAudio(textOf(selected.word), { rate: 0.95 })}
            onClose={closeCard}
          />
        )}
      </section>
    </div>
  );
}
