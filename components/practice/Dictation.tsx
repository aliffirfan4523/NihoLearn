"use client";

import { useEffect, useRef, useState, type SubmitEvent } from "react";
import { useOutbox } from "@/components/lesson/useOutbox";
import { logPractice } from "@/components/practice/log-practice";
import { RoundSummary } from "@/components/practice/RoundSummary";
import { TamaAsks } from "@/components/street/TamaAsks";
import { ActionBar } from "@/components/ui/ActionBar";
import { Button } from "@/components/ui/Button";
import { SlipButtons } from "@/components/practice/SlipButtons";
import { RedCircle } from "@/components/ui/Marks";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { playJapaneseAudio } from "@/lib/audio";
import type { DictationSentence } from "@/lib/practice/dictation";
import { matchesSentence } from "@/lib/practice/typing";
import { useStudyTimer } from "@/lib/use-study-timer";

export function Dictation({ sentences, userId }: { sentences: DictationSentence[]; userId: string }) {
  const { save, unsaved } = useOutbox(userId);
  const studiedMinutes = useStudyTimer();
  const [index, setIndex] = useState(0);
  const [results, setResults] = useState<boolean[]>([]);
  const sentence = sentences[index];

  if (!sentence) {
    return (
      <RoundSummary
        right={results.filter(Boolean).length}
        total={sentences.length}
        toReview={sentences.filter((_, i) => !results[i]).map((s) => `${s.japanese} ${s.translation}`)}
        unsaved={unsaved}
      />
    );
  }
  return (
    <div data-play className="flex max-w-[560px] flex-col gap-6 playing:gap-2.5">
      <ProgressBar ride label="Sentence" value={index + 1} total={sentences.length} />
      <Sentence
        key={sentence.id}
        sentence={sentence}
        last={index + 1 === sentences.length}
        follows={index > 0}
        onAnswer={(correct) => {
          const next = [...results, correct];
          setResults(next);
          // So that a missed sentence comes back under "My mistakes".
          save({ kind: "sentence", itemId: sentence.id, mode: "read", correct });
          if (next.length === sentences.length) {
            logPractice({ activity: "dictation", minutes: studiedMinutes(), right: next.filter(Boolean).length, total: next.length });
          }
        }}
        onNext={() => setIndex(index + 1)}
      />
    </div>
  );
}

function Sentence({ sentence, last, follows, onAnswer, onNext }: {
  sentence: DictationSentence;
  last: boolean;
  /** Came from "Next sentence", whose button has gone and taken the focus with it. */
  follows: boolean;
  onAnswer: (correct: boolean) => void;
  onNext: () => void;
}) {
  const [typed, setTyped] = useState("");
  const [correct, setCorrect] = useState<boolean | null>(null);
  const nextButton = useRef<HTMLDivElement>(null);
  const sound = sentence.sound ?? sentence.reading;
  const box = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    if (follows) box.current?.focus({ preventScroll: true });
  }, [follows]);
  useEffect(() => playJapaneseAudio(sound), [sound]);
  useEffect(() => {
    if (correct !== null) nextButton.current?.querySelector("button")?.focus();
  }, [correct]);

  // Something typed and not right counts on "Next sentence", so that a typing slip can be put right first.
  const [slip, setSlip] = useState(false);

  function answer(result: boolean, typedIt = false) {
    if (correct !== null) return;
    setCorrect(result);
    setSlip(typedIt && !result);
    if (result || !typedIt) onAnswer(result);
  }

  function retry() {
    setCorrect(null);
    box.current?.focus();
  }

  function submit(event: SubmitEvent) {
    event.preventDefault();
    if (typed.trim()) answer(matchesSentence(typed, sentence), true);
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4 playing:gap-3">
      <TamaAsks right={correct}>
        <div className="flex flex-wrap gap-3 pb-1">
          <Button variant="second" onClick={() => playJapaneseAudio(sound)}>
            Play
          </Button>
          <Button variant="second" onClick={() => playJapaneseAudio(sound, { rate: 0.6 })}>
            Play slowly
          </Button>
        </div>
      </TamaAsks>
      <label className="flex flex-col gap-1.5 font-bold">
        What did you hear?
        <textarea
          ref={box}
          lang="ja"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          rows={3}
          value={typed}
          readOnly={correct !== null}
          onChange={(event) => setTyped(event.target.value)}
          aria-describedby="dictation-help"
          className="px-field bg-sheet px-3.5 py-3 font-kana text-2xl font-semibold playing:h-24"
        />
      </label>
      <p id="dictation-help" className="text-muted">
        Type kana, or how it sounds in English letters, such as neko desu. Spaces and punctuation do not count.
      </p>
      {correct === null ? (
        <ActionBar>
          <Button type="submit">Check</Button>
          {/* A sentence that can't be made out must not end the round. */}
          <Button variant="quiet" onClick={() => answer(false)}>
            Show me
          </Button>
        </ActionBar>
      ) : (
        <>
          <div role="status" className={`px slip flex flex-col gap-2 p-4 ${correct ? "bg-gold text-cocoa" : "bg-mark-soft"}`}>
            <p className="flex items-center gap-2 text-xl font-bold">
              {correct ? "Every sound is right" : typed.trim() ? "Compare it with the sentence" : "Here is the sentence"}
              {correct && <RedCircle label="" animate className="size-7" />}
            </p>
            <p lang="ja" className="font-kana text-2xl leading-snug font-semibold">
              {sentence.japanese}
            </p>
            <p lang="ja">
              {sentence.reading}
            </p>
            <p>{sentence.translation}</p>
          </div>
          <div ref={nextButton} className="action-bar">
            {slip ? (
              <SlipButtons onRetry={retry} onNext={() => { onAnswer(false); onNext(); }} next={last ? "See how it went" : "Next sentence"} />
            ) : (
              <Button full onClick={onNext}>
                {last ? "See how it went" : "Next sentence"}
              </Button>
            )}
          </div>
        </>
      )}
    </form>
  );
}
