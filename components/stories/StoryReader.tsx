"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Play, Square } from "lucide-react";
import { StoryQuiz } from "@/components/stories/StoryQuiz";
import { PartHeading, SongCard, useStorySong } from "@/components/stories/StorySong";
import { StoryText } from "@/components/stories/StoryText";
import { WordCard, type SaveState } from "@/components/stories/WordCard";
import { Button } from "@/components/ui/Button";
import { Segmented } from "@/components/ui/Segmented";
import { playJapaneseAudio, stopJapaneseAudio } from "@/lib/audio";
import { chaptersOf, lineAudioText, newWords, textOf, usageKey, type Story, type StoryToken, type StoryWord } from "@/lib/stories/model";
import type { StoryProgress } from "@/lib/stories/progress";
import { patience } from "@/lib/patience";
import { BackLink } from "@/components/learn/BackLink";

const SPEEDS = { Slow: 0.6, Normal: 0.95 } as const;
type Speed = keyof typeof SPEEDS;
const SPEED_OPTIONS = (Object.keys(SPEEDS) as Speed[]).map((name) => ({ label: name, value: name }));

export function StoryReader({
  story,
  progress,
  kanjiStrokes,
  picture,
  next,
}: {
  /** The story to offer after the questions, if the shelf has one left. */
  next: { id: string; title: string } | null;
  story: Story;
  progress: StoryProgress;
  kanjiStrokes: Record<string, string[]>;
  picture: ReactNode;
}) {
  const [selected, setSelected] = useState<{ word: StoryWord; button: HTMLButtonElement } | null>(null);
  const [saves, setSaves] = useState<Record<string, SaveState>>({});
  const [openLines, setOpenLines] = useState<ReadonlySet<number>>(new Set([0]));
  const [speed, setSpeed] = useState<Speed>("Slow");
  const [playing, setPlaying] = useState<number | null>(null);
  const [soundFailed, setSoundFailed] = useState(false);
  /** Playing the whole story through. */
  const [all, setAll] = useState(false);
  const player = useRef<HTMLAudioElement | undefined>(undefined);
  const [repeat, setRepeat] = useState<{ line: number; phase: "listen" | "speak" } | null>(null);
  const lineRefs = useRef<(HTMLLIElement | null)[]>([]);
  const song = useStorySong(story);
  const chapters = useMemo(() => chaptersOf(story), [story]);

  const knownKanji = useMemo(() => new Set(progress.knownKanji), [progress]);
  const learned = useMemo(() => new Set(progress.learned), [progress]);
  const met = useMemo(
    () =>
      new Set([
        ...progress.inReviews,
        ...progress.learned,
        ...Object.keys(saves).filter((key) => saves[key] === "saved"),
      ]),
    [progress, saves]
  );
  const newCount = newWords(story, met).length;

  const cardRef = useRef<HTMLElement>(null);

  useEffect(() => stopJapaneseAudio, []);

  // The card floats over the story on a phone. Keep the tapped word in sight above it.
  useEffect(() => {
    if (!selected || !cardRef.current) return;
    cardRef.current.scrollTop = 0;
    const card = cardRef.current.getBoundingClientRect();
    const word = selected.button.getBoundingClientRect();
    const covered = word.right > card.left && word.left < card.right ? word.bottom + 16 - card.top : 0;
    if (covered > 0) window.scrollBy({ top: covered });
  }, [selected]);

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

  const openLine = (i: number) => setOpenLines((lines) => new Set(lines).add(i));

  /** Shows a word's card, and the English of the line it was tapped in. */
  const openWord = useCallback((word: StoryWord, button: HTMLButtonElement) => {
    setSelected({ word, button });
    const line = lineRefs.current.findIndex((li) => li?.contains(button));
    if (line >= 0) setOpenLines((lines) => (lines.has(line) ? lines : new Set(lines).add(line)));
  }, []);

  function play(i: number, done?: () => void, failed = done) {
    setSoundFailed(false);
    setPlaying(i);
    const finish = (then?: () => void) => {
      setPlaying(null);
      then?.();
    };
    playJapaneseAudio(lineAudioText(story.lines[i]), {
      story: true,
      rate: SPEEDS[speed],
      player: player.current,
      onEnd: () => finish(done),
      onError: () => {
        setSoundFailed(true);
        finish(failed);
      },
    });
  }

  function stop() {
    stopJapaneseAudio();
    setPlaying(null);
    setRepeat(null);
    setAll(false);
  }

  // To listen to, so the English stays shut.
  function playAll(line: number) {
    if (line === 0) player.current = new Audio();
    setRepeat(null);
    setAll(true);
    lineRefs.current[line]?.scrollIntoView({ block: "nearest" });
    const next = () => (line + 1 < story.lines.length ? playAll(line + 1) : setAll(false));
    play(line, next, () => setAll(false));
  }

  function repeatLine(line: number) {
    setAll(false);
    player.current = undefined;
    openLine(line);
    setRepeat({ line, phase: "listen" });
    lineRefs.current[line]?.scrollIntoView({ block: "center" });
    play(line, () => setRepeat({ line, phase: "speak" }));
  }

  function closeCard() {
    selected?.button.focus();
    setSelected(null);
  }

  const beside = (folded = false) =>
    song ? <SongCard song={song} seconds={story.song!.seconds} chapters={chapters} cover={picture} folded={folded} /> : <div className="px">{picture}</div>;
  const textProps = (tokens: StoryToken[]) => ({ tokens, knownKanji, learned, met, onSelect: openWord, selected: selected && tokens.includes(selected.word) ? selected.word : null });

  return (
    <div
      onKeyDown={(e) => {
        if (e.key === "Escape" && selected) closeCard();
      }}
    >
      <BackLink href="/stories" className="mb-3">All stories</BackLink>

      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-x-11">
        <div className="flex min-w-0 flex-col gap-5">
          <header className="flex flex-col gap-3">
            <h1 lang="ja" className="font-kana text-[32px] font-semibold leading-[1.5] lg:text-[40px]">
              <StoryText {...textProps(story.title)} />
            </h1>
            <p className="text-[17px]">
              {story.titleEnglish}. {story.level}, {story.lines.length} lines.{" "}
              {newCount === 0
                ? "You have met every word here."
                : `${newCount} ${newCount === 1 ? "word" : "words"} here ${newCount === 1 ? "is" : "are"} new to you.`}
            </p>
            {(story.note || !story.checkedBy) && (
              <div className="flex flex-col gap-1.5 px bg-start-soft px-4 py-3 text-[15px]">
                {story.note && <p className="font-bold">{story.note}</p>}
                {!story.checkedBy && <p>This story has not been checked by a fluent speaker yet, so a reading or meaning may be wrong.</p>}
              </div>
            )}
          </header>

          <div className="lg:hidden">{beside()}</div>

          <div className="flex flex-wrap items-center gap-3">
            <Segmented label="Voice speed" options={SPEED_OPTIONS} value={speed} onChange={setSpeed} />
            <Button variant="second" className="min-h-12 px-[18px] py-2" onClick={() => (all ? stop() : playAll(0))}>
              {all ? "Stop" : "Play all"}
            </Button>
            <Button variant="second" className="min-h-12 px-[18px] py-2" onClick={() => (repeat ? stop() : repeatLine(0))}>
              {repeat ? "Stop repeating" : "Repeat after me"}
            </Button>
          </div>

          <p className="text-[15px] text-muted">
            <span className="border-b-[3px] border-start">Coral line</span>: a word that is new to you. Tap any word.
            Small kana appear only over kanji you don’t know yet.
          </p>
          <p role="status" className={soundFailed ? "text-[16px] font-bold" : "sr-only"}>
            {soundFailed && "We could not play the sound. You can still read the story, or try the line again."}
          </p>

          <div className="flex flex-col gap-8">
            {chapters.map((chapter) => (
              <section key={chapter.index} aria-labelledby={chapter.title && `part-${chapter.index}`}>
                {song && <PartHeading id={`part-${chapter.index}`} chapter={chapter} song={song} />}
                <ol className="board" start={chapter.first + 1}>
                  {chapter.lines.map((line, at) => {
                    const i = chapter.first + at;
                    const open = openLines.has(i);
                    const isPlaying = playing === i;
                    return (
                      <li
                        key={i}
                        ref={(el) => {
                          lineRefs.current[i] = el;
                        }}
                        className={`flex scroll-mt-20 scroll-mb-[calc(var(--under-bar,0px)+8px)] items-start gap-4 py-4 transition-colors ${isPlaying ? "bg-pink" : ""}`}
                      >
                        <button
                          type="button"
                          aria-label={isPlaying ? `Stop line ${i + 1}` : `Play line ${i + 1}`}
                          onClick={() => {
                            if (isPlaying) return stop();
                            setRepeat(null);
                            setAll(false);
                            player.current = undefined;
                            openLine(i);
                            play(i);
                          }}
                          className={`mt-2 flex h-11 w-11 flex-none cursor-pointer items-center justify-center px-key pb-1 ${
                            isPlaying ? "bg-start text-on-start" : "bg-gold text-cocoa"
                          }`}
                        >
                          {isPlaying ? <Square size={16} fill="currentColor" /> : <Play size={18} fill="currentColor" />}
                        </button>
                        <div className="min-w-0">
                          <p lang="ja" className="font-kana text-[24px] font-semibold leading-[2.1] lg:text-[30px]">
                            <StoryText {...textProps(line.tokens)} />
                          </p>
                          {open ? (
                            <>
                              <p className="text-[16px] text-muted">{line.english}</p>
                              {line.grammar && (
                                <p className="mt-2 text-[16px]">
                                  <strong>{line.grammar.title}</strong> {line.grammar.text}
                                </p>
                              )}
                            </>
                          ) : (
                            <Button variant="quiet" small className="mt-1 ml-[3px]" aria-label={`Show English for line ${i + 1}`} onClick={() => openLine(i)}>
                              Show English
                            </Button>
                          )}
                          {repeat?.line === i && repeat.phase === "speak" && (
                            <div className="mt-3 flex flex-wrap items-center gap-3 px bg-tint p-4">
                              <p role="status" className="w-full text-[17px] font-bold">
                                Your turn. Say it out loud.
                              </p>
                              <Button
                                autoFocus
                                onClick={() => (i + 1 < story.lines.length ? repeatLine(i + 1) : stop())}
                              >
                                {i + 1 < story.lines.length ? "Next line" : "Finish"}
                              </Button>
                              <Button variant="second" onClick={() => repeatLine(i)}>
                                Hear it again
                              </Button>
                            </div>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </section>
            ))}
          </div>
        </div>

        <div className="contents lg:sticky lg:top-11 lg:flex lg:flex-col lg:gap-6 lg:self-start">
          <div className="hidden lg:block">{beside(selected !== null)}</div>
          {/* On a phone the card stays above the navigation, next to the word that was tapped. */}
          <section
            ref={cardRef}
            aria-label="Word"
            aria-live="polite"
            className={`px slip flex-col gap-3 bg-sheet p-4 lg:static lg:flex lg:p-[22px] ${
              // Never so tall that it leaves no room for the word, between the card and the heading of the part.
              selected ? "sticky bottom-[calc(3.75rem+env(safe-area-inset-bottom))] z-10 flex max-h-[56svh] overflow-y-auto lg:max-h-none lg:overflow-visible" : "hidden"
            }`}
          >
            {selected ? (
              <WordCard
                key={usageKey(selected.word)}
                word={selected.word}
                strokes={kanjiStrokes}
                save={saveState(selected.word)}
                onSave={() => save(selected.word)}
                onHear={() => {
                  stop();
                  setSoundFailed(false);
                  playJapaneseAudio(textOf(selected.word), {
                    rate: SPEEDS[speed],
                    onError: () => setSoundFailed(true),
                  });
                }}
                onClose={closeCard}
              />
            ) : (
              <p className="text-[17px]">Tap a word to see how it is read and what it means.</p>
            )}
          </section>
        </div>
      </div>

      <div className="px mt-12 bg-sheet p-5 lg:p-8">
        <StoryQuiz story={story} next={next} />
      </div>
    </div>
  );
}
