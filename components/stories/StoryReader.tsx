"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { StoryPlayer } from "@/components/stories/StoryPlayer";
import { StoryQuiz } from "@/components/stories/StoryQuiz";
import { useStorySong } from "@/components/stories/StorySong";
import { StoryText } from "@/components/stories/StoryText";
import { WordCard, type SaveState } from "@/components/stories/WordCard";
import { Button } from "@/components/ui/Button";
import { Segmented } from "@/components/ui/Segmented";
import { playJapaneseAudio, stopJapaneseAudio } from "@/lib/audio";
import { chaptersOf, clock, lineAudioText, newWords, textOf, usageKey, type Story, type StoryToken, type StoryWord } from "@/lib/stories/model";
import type { StoryProgress } from "@/lib/stories/progress";
import { SONG_KEY } from "@/lib/music";
import { useStore } from "@/lib/store";
import { patience } from "@/lib/patience";
import { lineAt, performanceOf } from "@/lib/stories/performances";
import { openTake, type Take } from "@/lib/stories/take";
import { BackLink } from "@/components/learn/BackLink";

const SPEEDS = { Slow: 0.6, Normal: 0.95 } as const;
type Speed = keyof typeof SPEEDS;
const SPEED_OPTIONS = (Object.keys(SPEEDS) as Speed[]).map((name) => ({ label: name, value: name }));
/** A reader takes a breath after a line, and a longer one before a new part. In ms, on top of the quiet at the ends of a recording. */
const BREATH = 700;
const PART_BREATH = 1600;
const GLOSS_OPTIONS = [
  { label: "Romaji", value: "romaji" },
  { label: "Meaning", value: "meaning" },
  { label: "Off", value: "off" },
] as const;
const never = () => () => {};
/** A moment before the line, so that its first sound is not cut. In seconds, as are the next two. */
const RUN_UP = 0.4;
const RUN_OUT = 0.25;
/** How far the song may stray from the voice before it is brought back. */
const ADRIFT = 2;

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
  /** For the lines that are read after the tap that started them. */
  const speedNow = useRef(speed);
  useEffect(() => {
    speedNow.current = speed;
  }, [speed]);
  const [playing, setPlaying] = useState<number | null>(null);
  const [soundFailed, setSoundFailed] = useState(false);
  /** Reading on by itself, line after line. */
  const [all, setAll] = useState(false);
  const player = useRef<HTMLAudioElement | undefined>(undefined);
  /** The pause before the next line. */
  const breath = useRef<ReturnType<typeof setTimeout>>(undefined);
  /** The line last read, where Play carries on from. */
  const [current, setCurrent] = useState(0);
  const [repeat, setRepeat] = useState<{ line: number; phase: "listen" | "speak" } | null>(null);
  const lineRefs = useRef<(HTMLLIElement | null)[]>([]);
  const song = useStorySong(story);
  const performance = useMemo(() => performanceOf(story.id), [story]);
  const take = useRef<Take>(undefined);
  // A story read in one take has its parts where the voice comes to them, which may not be where the song has them.
  const chapters = useMemo(() => {
    const found = chaptersOf(story);
    if (!performance) return found;
    const begins = found.map((chapter) => (chapter.first === 0 ? 0 : performance.lines[chapter.first][0]));
    return found.map((chapter, i) => ({ ...chapter, at: begins[i], until: begins[i + 1] ?? chapter.until }));
  }, [story, performance]);
  const songPlaying = useSyncExternalStore(song?.subscribe ?? never, () => song?.state().playing ?? false, () => false);
  const chosenGloss = useStore((s) => s.storyGloss);
  const showRomaji = useStore((s) => s.showRomaji);
  const setPreference = useStore((s) => s.setPreference);
  const gloss = chosenGloss ?? (showRomaji ? "romaji" : "meaning");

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
  const englishShown = openLines.size === story.lines.length;

  const cardRef = useRef<HTMLElement>(null);

  useEffect(
    () => () => {
      clearTimeout(breath.current);
      stopJapaneseAudio();
      take.current?.pause();
    },
    [],
  );

  const voiceVolume = useStore((s) => s.voiceVolume);
  useEffect(() => take.current?.volume(voiceVolume), [voiceVolume]);

  // The card floats over the story on a phone. Keep the tapped word in sight above it.
  useEffect(() => {
    if (!selected || !cardRef.current) return;
    cardRef.current.scrollTop = 0;
    const card = cardRef.current.getBoundingClientRect();
    // The romaji or meaning under the word belongs to it, so that is kept in sight too.
    const word = selected.button.getBoundingClientRect();
    const bottom = selected.button.nextElementSibling?.getBoundingClientRect().bottom ?? word.bottom;
    const covered = word.right > card.left && word.left < card.right ? bottom + 16 - card.top : 0;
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

  function play(i: number, done: () => void, failed = done) {
    clearTimeout(breath.current);
    setSoundFailed(false);
    setPlaying(i);
    setCurrent(i);
    playJapaneseAudio(lineAudioText(story.lines[i]), {
      story: true,
      rate: SPEEDS[speedNow.current],
      volume: useStore.getState().voiceVolume,
      player: player.current,
      onEnd: done,
      onError: () => {
        setSoundFailed(true);
        failed();
      },
    });
  }

  function stop() {
    take.current?.pause();
    song?.reading(false);
    clearTimeout(breath.current);
    stopJapaneseAudio();
    setPlaying(null);
    setRepeat(null);
    setAll(false);
  }

  // Reads on from this line, as a person would. It is to listen to, so the English stays shut.
  function readFrom(line: number) {
    // One player for the whole reading: an iPhone lets a player that a tap once started carry on.
    player.current ??= new Audio();
    setRepeat(null);
    setAll(true);
    lineRefs.current[line]?.scrollIntoView({ block: "nearest" });
    const end = () => {
      song?.reading(false);
      setPlaying(null);
      setAll(false);
    };
    play(
      line,
      () => {
        const next = line + 1;
        if (next === story.lines.length) {
          setCurrent(0);
          return end();
        }
        breath.current = setTimeout(() => readFrom(next), story.lines[next].part ? PART_BREATH : BREATH);
      },
      end,
    );
  }

  const runUp = (line: number) => (line === 0 ? 0 : performance!.lines[line][0] - RUN_UP);

  /** Marks a line as the one being read, and brings it into sight. */
  function show(line: number) {
    setPlaying(line);
    setCurrent(line);
    lineRefs.current[line]?.scrollIntoView({ block: "nearest" });
  }

  /** Plays the take from a line: on to the end of the story, or that line only. */
  function playTake(line: number, once: boolean, done: () => void) {
    // The player of single words and this one are never heard at once.
    stopJapaneseAudio();
    setSoundFailed(false);
    take.current ??= openTake(performance!.voice);
    let shown = line;
    show(line);
    take.current.play(
      runUp(line),
      useStore.getState().voiceVolume,
      {
        time: (seconds) => {
          if (once) return;
          const now = lineAt(performance!.lines, seconds);
          if (now !== shown) show((shown = now));
          const { playing: heard, at } = song!.state();
          if (heard && Math.abs(at - seconds) > ADRIFT) song!.play(seconds);
        },
        end: done,
        stopped: pause,
        failed: () => {
          setSoundFailed(true);
          pause();
        },
      },
      once ? performance!.lines[line][1] + RUN_OUT : undefined,
    );
  }

  /** Reads on from a line, with the song at that line's part. */
  function start(line: number) {
    if (performance) {
      setRepeat(null);
      setAll(true);
      song!.reading(false);
      song!.play(runUp(line));
      return playTake(line, false, () => {
        setPlaying(null);
        setCurrent(0);
        setAll(false);
      });
    }
    if (song) {
      const part = chapters.findLast((chapter) => chapter.first <= line)!;
      const { at } = song.state();
      song.reading(true);
      // Where the song is in this part already, it carries on.
      song.play(at >= part.at && at < part.until ? undefined : part.at);
    }
    readFrom(line);
  }

  function pause() {
    stop();
    song?.pause();
  }

  // Paused from the lock screen or headphones, the reading stops with the song, and a take can be started there too.
  const outside = useRef({ stop, resume: () => {} });
  useEffect(() => {
    outside.current = { stop, resume: () => performance && !all && !repeat && start(current) };
  });
  useEffect(() => song?.onPausedOutside(() => outside.current.stop()), [song]);
  useEffect(() => song?.onPlayedOutside(() => outside.current.resume()), [song]);

  function repeatLine(line: number) {
    song?.reading(false);
    setAll(false);
    openLine(line);
    setRepeat({ line, phase: "listen" });
    lineRefs.current[line]?.scrollIntoView({ block: "center" });
    if (performance) {
      // The song plays on while it is the learner's turn, and goes round if it must.
      song!.reading(true);
      if (!song!.state().playing) song!.play(runUp(line));
      return playTake(line, true, () => {
        setPlaying(null);
        setRepeat({ line, phase: "speak" });
      });
    }
    player.current ??= new Audio();
    play(
      line,
      () => {
        setPlaying(null);
        setRepeat({ line, phase: "speak" });
      },
    );
  }

  function closeCard() {
    selected?.button.focus();
    setSelected(null);
  }

  const textProps = (tokens: StoryToken[]) => ({ tokens, knownKanji, learned, met, onSelect: openWord, selected: selected && tokens.includes(selected.word) ? selected.word : null });

  return (
    <div
      className="mx-auto w-full max-w-[820px]"
      onKeyDown={(e) => {
        if (e.key === "Escape" && selected) closeCard();
      }}
    >
      <BackLink href={story.song ? "/stories/songs" : "/stories"} className="mb-3">{story.song ? "All songs" : "All stories"}</BackLink>

      {/* The player sticks to the foot of the screen for as long as this box is in sight. */}
      <div className="flex flex-col gap-5">
          <header className="flex flex-col gap-3">
            <div className="flex items-center gap-4 lg:gap-6">
              <div className={`px relative w-24 shrink-0 overflow-hidden lg:w-[150px] ${song ? "aspect-square" : ""}`}>{picture}</div>
              <div className="min-w-0">
                <h1 lang="ja" className="font-kana text-[28px] font-semibold leading-[1.6] lg:text-[40px]">
                  <StoryText {...textProps(story.title)} />
                </h1>
                <p className="text-[16px]">
                  {story.titleEnglish}. {story.level}, {story.lines.length} lines.{" "}
                  {newCount === 0
                    ? "You have met every word here."
                    : `${newCount} ${newCount === 1 ? "word" : "words"} here ${newCount === 1 ? "is" : "are"} new to you.`}
                </p>
              </div>
            </div>
            {(story.note || !story.checkedBy) && (
              <div className="flex flex-col gap-1.5 px bg-start-soft px-4 py-3 text-[15px]">
                {story.note && <p className="font-bold">{story.note}</p>}
                {!story.checkedBy && <p>This story has not been checked by a fluent speaker yet, so a reading or meaning may be wrong.</p>}
              </div>
            )}
          </header>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="text-[15px] font-bold">Under each word</span>
            <Segmented label="Under each word" options={[...GLOSS_OPTIONS]} value={gloss} onChange={(storyGloss) => setPreference({ storyGloss })} />
          </div>

          <p className="text-[15px] text-muted">
            <span className="border-b-[3px] border-start">Coral line</span>: a word that is new to you. Tap a word for more,
            or anywhere else on a line to hear the story from there. Small kana appear only over kanji you don’t know yet.
          </p>
          <p role="status" className={soundFailed ? "text-[16px] font-bold" : "sr-only"}>
            {soundFailed && "We could not play the sound. You can still read the story, or try the line again."}
          </p>

          <div className="flex flex-col gap-8">
            {chapters.map((chapter) => (
              <section key={chapter.index} aria-labelledby={chapter.title && `part-${chapter.index}`}>
                {song && (
                  <div className="mb-2 flex items-baseline justify-between gap-3 px-1">
                    <h2 id={`part-${chapter.index}`} className="text-[18px] leading-tight font-black text-balance">{chapter.title}</h2>
                    <span className="text-[14px] text-muted tabular-nums">{clock(chapter.at)}</span>
                  </div>
                )}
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
                        {...{ [SONG_KEY]: "" }}
                        onClick={(e) => {
                          // A word, a key or a marked passage has its own meaning.
                          if ((e.target as Element).closest("button, a, input") || window.getSelection()?.toString()) return;
                          if (isPlaying) return pause();
                          start(i);
                        }}
                        className={`relative cursor-pointer scroll-mt-20 scroll-mb-[calc(216px+env(safe-area-inset-bottom))] py-4 transition-colors md:scroll-mb-[180px] lg:scroll-mb-[110px] ${isPlaying ? "bg-pink" : ""}`}
                      >
                        {/* For keys and screen readers: it shows itself when it is reached. */}
                        <button
                          type="button"
                          onClick={() => (isPlaying ? pause() : start(i))}
                          className="sr-only focus:not-sr-only focus:absolute focus:top-1 focus:right-1 focus:z-[1] focus:px-key focus:bg-gold focus:px-3 focus:py-1 focus:text-[14px] focus:font-bold focus:text-cocoa"
                        >
                          {isPlaying ? `Stop line ${i + 1}` : `Play line ${i + 1}`}
                        </button>
                        <div className="min-w-0">
                          <p lang="ja" className={`font-kana text-[24px] font-semibold lg:text-[30px] ${gloss === "off" ? "leading-[2.1]" : "leading-[1.9]"}`}>
                            <StoryText {...textProps(line.tokens)} gloss={gloss === "off" ? null : gloss} />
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
                                onClick={() => (i + 1 < story.lines.length ? repeatLine(i + 1) : performance ? pause() : stop())}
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

          {/* Above the bottom bar on a phone, at the very foot where the menu is at the side. */}
          <div className="sticky bottom-[calc(66px+env(safe-area-inset-bottom))] z-10 flex flex-col gap-2 lg:bottom-2">
          <section
            ref={cardRef}
            aria-label="Word"
            aria-live="polite"
            className={`px slip flex-col gap-3 bg-sheet p-4 lg:p-[22px] ${
              // Never so tall that it leaves no room for the word above it.
              selected ? "flex max-h-[40svh] overflow-y-auto lg:max-h-[50svh]" : "hidden"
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
                    volume: useStore.getState().voiceVolume,
                    onError: () => setSoundFailed(true),
                  });
                }}
                onClose={closeCard}
              />
            ) : null}
          </section>
            <StoryPlayer
              song={song}
              seconds={story.song?.seconds ?? 0}
              chapters={chapters}
              line={current}
              lines={story.lines.length}
              reading={all}
              repeating={repeat !== null}
              active={all || repeat !== null || songPlaying}
              onToggle={() => (all || repeat || songPlaying ? pause() : start(current))}
              onRepeat={() => {
                // A take's song was started for the repeating, and stops with it.
                if (repeat) return performance ? pause() : stop();
                stop();
                repeatLine(current);
              }}
              speeds={performance ? [] : SPEED_OPTIONS}
              speed={speed}
              onSpeed={setSpeed}
              slim={selected !== null}
              english={englishShown}
              onEnglish={() => setOpenLines(new Set(englishShown ? [] : story.lines.keys()))}
            />
          </div>
      </div>

      <div className="px mt-12 bg-sheet p-5 lg:p-8">
        <StoryQuiz story={story} next={next} />
      </div>
    </div>
  );
}
