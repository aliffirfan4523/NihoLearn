"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Play, Square } from "lucide-react";
import { StoryQuiz } from "@/components/stories/StoryQuiz";
import { StoryText } from "@/components/stories/StoryText";
import { button } from "@/components/stories/styles";
import { WordCard, type SaveState } from "@/components/stories/WordCard";
import { playJapaneseAudio, stopJapaneseAudio } from "@/lib/audio";
import { lineAudioText, newWords, textOf, usageKey, type Story, type StoryWord } from "@/lib/stories/model";
import type { StoryProgress } from "@/lib/stories/progress";

const SPEEDS = { Slow: 0.6, Normal: 0.95 } as const;
type Speed = keyof typeof SPEEDS;

export function StoryReader({ story, progress }: { story: Story; progress: StoryProgress }) {
  const [selected, setSelected] = useState<{ word: StoryWord; button: HTMLButtonElement } | null>(null);
  const [saves, setSaves] = useState<Record<string, SaveState>>({});
  const [openLines, setOpenLines] = useState<ReadonlySet<number>>(new Set([0]));
  const [speed, setSpeed] = useState<Speed>("Slow");
  const [playing, setPlaying] = useState<number | null>(null);
  const [soundFailed, setSoundFailed] = useState(false);
  const [repeat, setRepeat] = useState<{ line: number; phase: "listen" | "speak" } | null>(null);
  const lineRefs = useRef<(HTMLLIElement | null)[]>([]);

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
      const response = await fetch("/api/reviews", {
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

  function play(i: number, done?: () => void) {
    openLine(i);
    setSoundFailed(false);
    setPlaying(i);
    const finish = () => {
      setPlaying(null);
      done?.();
    };
    playJapaneseAudio(lineAudioText(story.lines[i]), {
      rate: SPEEDS[speed],
      onEnd: finish,
      onError: () => {
        setSoundFailed(true);
        finish();
      },
    });
  }

  function stop() {
    stopJapaneseAudio();
    setPlaying(null);
    setRepeat(null);
  }

  function repeatLine(line: number) {
    setRepeat({ line, phase: "listen" });
    lineRefs.current[line]?.scrollIntoView({ block: "center" });
    play(line, () => setRepeat({ line, phase: "speak" }));
  }

  function closeCard() {
    selected?.button.focus();
    setSelected(null);
  }

  const textProps = { knownKanji, learned, met, selected: selected?.word ?? null };

  return (
    <div
      className="font-sans font-medium text-ink"
      onKeyDown={(e) => {
        if (e.key === "Escape" && selected) closeCard();
      }}
    >
      <Link href="/stories" className="inline-flex min-h-11 items-center text-[16px] font-bold text-main underline underline-offset-4">
        All stories
      </Link>

      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-x-11">
        <div className="flex min-w-0 flex-col gap-5">
          <header className="flex flex-col gap-3">
            <h1 lang="ja" className="text-[30px] font-black leading-[1.5] lg:text-[40px]">
              <StoryText tokens={story.title} {...textProps} onSelect={(word, el) => setSelected({ word, button: el })} />
            </h1>
            <p className="text-[17px]">
              {story.titleEnglish}. {story.level}, {story.lines.length} lines.{" "}
              {newCount === 0
                ? "You have met every word here."
                : `${newCount} ${newCount === 1 ? "word" : "words"} here ${newCount === 1 ? "is" : "are"} new to you.`}
            </p>
            {!story.checkedBy && (
              <p className="border-l-4 border-start bg-tint px-4 py-3 text-[15px]">
                This story has not been checked by a fluent speaker yet, so a reading or meaning may be wrong.
              </p>
            )}
          </header>

          <div className="flex flex-wrap items-center gap-3">
            <div role="group" aria-label="Voice speed" className="flex">
              {(Object.keys(SPEEDS) as Speed[]).map((name) => (
                <button
                  key={name}
                  type="button"
                  aria-pressed={speed === name}
                  onClick={() => setSpeed(name)}
                  className={`-mr-[1.5px] min-h-12 cursor-pointer border-[1.5px] border-main px-4 text-[16px] font-bold ${
                    speed === name ? "bg-main text-on-main" : "bg-paper text-main"
                  }`}
                >
                  {name}
                </button>
              ))}
            </div>
            <button type="button" className={button.second} onClick={() => (repeat ? stop() : repeatLine(0))}>
              {repeat ? "Stop repeating" : "Repeat after me"}
            </button>
          </div>

          <p className="text-[15px] text-muted">
            <span className="border-b-[3px] border-start">Coral line</span>: a word that is new to you. Tap any word.
            Small kana appear only over kanji you don’t know yet.
          </p>
          <p role="status" className={soundFailed ? "text-[16px] font-bold" : "sr-only"}>
            {soundFailed && "We could not play the sound. You can still read the story, or try the line again."}
          </p>

          <ol>
            {story.lines.map((line, i) => {
              const open = openLines.has(i);
              const isPlaying = playing === i;
              return (
                <li
                  key={i}
                  ref={(el) => {
                    lineRefs.current[i] = el;
                  }}
                  className="flex items-start gap-3 border-t-[1.5px] border-line py-3.5"
                >
                  <button
                    type="button"
                    aria-label={isPlaying ? `Stop line ${i + 1}` : `Play line ${i + 1}`}
                    onClick={() => {
                      if (isPlaying) return stop();
                      setRepeat(null);
                      play(i);
                    }}
                    className={`mt-2 flex h-11 w-11 flex-none cursor-pointer items-center justify-center rounded-full border-[1.5px] border-main ${
                      isPlaying ? "bg-main text-on-main" : "bg-paper text-main"
                    }`}
                  >
                    {isPlaying ? <Square size={16} fill="currentColor" /> : <Play size={18} fill="currentColor" />}
                  </button>
                  <div className="min-w-0">
                    <p lang="ja" className="font-kana text-[24px] font-semibold leading-[2.1] lg:text-[30px]">
                      <StoryText
                        tokens={line.tokens}
                        {...textProps}
                        onSelect={(word, el) => {
                          setSelected({ word, button: el });
                          openLine(i);
                        }}
                      />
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
                      <button
                        type="button"
                        aria-label={`Show line ${i + 1} in English`}
                        onClick={() => openLine(i)}
                        className="min-h-11 cursor-pointer text-[15px] font-bold text-main underline underline-offset-4"
                      >
                        Show English
                      </button>
                    )}
                    {repeat?.line === i && repeat.phase === "speak" && (
                      <div className="mt-3 flex flex-wrap items-center gap-3 bg-tint p-4">
                        <p role="status" className="w-full text-[17px] font-bold">
                          Your turn. Say it out loud.
                        </p>
                        <button
                          type="button"
                          autoFocus
                          className={button.main}
                          onClick={() => (i + 1 < story.lines.length ? repeatLine(i + 1) : stop())}
                        >
                          {i + 1 < story.lines.length ? "Next line" : "Finish"}
                        </button>
                        <button type="button" className={button.second} onClick={() => repeatLine(i)}>
                          Hear it again
                        </button>
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </div>

        {/* On a phone the card stays above the navigation, next to the word that was tapped. */}
        <section
          ref={cardRef}
          aria-label="Word"
          aria-live="polite"
          className={`flex-col gap-3 bg-tint p-4 lg:sticky lg:top-24 lg:flex lg:self-start lg:border-0 lg:p-[22px] ${
            selected ? "sticky bottom-20 z-10 flex border-t-[3px] border-main" : "hidden"
          }`}
        >
          {selected ? (
            <WordCard
              key={usageKey(selected.word)}
              word={selected.word}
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

      <div className="mt-10 border-t-[1.5px] border-line pt-8">
        <StoryQuiz story={story} />
      </div>
    </div>
  );
}
