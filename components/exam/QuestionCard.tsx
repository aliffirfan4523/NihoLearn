"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { Recording } from "@/components/exam/Recording";
import { RedCircle } from "@/components/ui/Marks";
import type { ExamQuestion } from "@/lib/exam/types";
import { cn } from "@/lib/utils";

const MARKED = /【([^】]+)】/;

/** Japanese text with the marked word underlined and gaps kept in one piece. */
function Marked({ text }: { text: string }) {
  const [before, word, after] = text.split(MARKED);
  const gaps = (part: string) => part.replace(/＿＿/g, "＿\u2060＿");
  if (word === undefined) return gaps(text);
  return <>{gaps(before)}<u className="decoration-[3px] underline-offset-[6px]">{word}</u>{gaps(after)}</>;
}

const isJapanese = (text: string) => /[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u.test(text);

/** One question. With `reveal` it shows which answer was right, and cannot be changed. */
export function QuestionCard({ question, picked, reveal, plays, onPick, children }: {
  question: ExamQuestion;
  picked?: number;
  reveal: boolean;
  /** How often the recording may be played. Left out, there is no limit. */
  plays?: number;
  onPick: (option: number) => void;
  /** What stands under the choices. */
  children?: ReactNode;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) first.current = false;
    else heading.current?.focus({ preventScroll: true });
  }, [question.id]);

  const { options, answer, passage, text, script, heardOptions } = question;
  const numbersOnly = heardOptions && !reveal;
  const short = numbersOnly || options.every((o) => o.length <= (isJapanese(o) ? 7 : 14));

  return (
    <section className="flex flex-col gap-4 playing:gap-2.5">
      <h2 ref={heading} tabIndex={-1} lang={isJapanese(question.ask) ? "ja" : undefined} className="text-xl leading-snug font-black outline-none playing:text-[17px]">{question.ask}</h2>
      {passage && (
        <div key={passage} tabIndex={0} role="region" aria-label="Text to read" className="px max-h-[46svh] overflow-y-auto bg-sheet px-4 py-3 playing:max-h-[max(120px,calc(100svh-500px))] lg:px-6 lg:py-5">
          <p lang="ja" className="text-[17px] leading-loose whitespace-pre-line playing:text-base playing:leading-relaxed">{passage}</p>
        </div>
      )}
      {script && <Recording key={question.id} id={question.id} plays={plays} />}
      {text && <p lang="ja" className="font-kana text-[26px] leading-snug font-semibold whitespace-pre-line playing:text-xl"><Marked text={text} /></p>}
      <div role="group" aria-label="Answers" className={cn("flex flex-col gap-3 pt-1 playing:gap-2", short && "playing:grid playing:grid-cols-2", numbersOnly && (options.length === 4 ? "playing:grid-cols-4" : "playing:grid-cols-3"))}>
        {options.map((option, i) => {
          const right = reveal && i === answer;
          const wrong = reveal && picked === i && i !== answer;
          return (
            <button
              key={option}
              type="button"
              disabled={reveal}
              aria-pressed={picked === i}
              lang={!numbersOnly && isJapanese(option) ? "ja" : undefined}
              onClick={() => onPick(i)}
              className={cn(
                "flex min-h-13 items-center justify-between gap-3 px-key bg-sheet px-4 pt-2 pb-3 text-left text-[17px] leading-snug font-bold playing:min-h-12 playing:px-3 playing:pt-1.5 playing:pb-2.5 playing:text-[15px]",
                !reveal && picked === i && "bg-gold text-cocoa",
                right && "bg-gold text-cocoa",
                wrong && "bg-mark-soft",
              )}
            >
              {numbersOnly ? <span aria-label={`Answer ${i + 1}`}>{i + 1}</span> : heardOptions ? `${i + 1}. ${option}` : option}
              {right && <RedCircle label="Right answer" animate className="size-6 shrink-0" />}
            </button>
          );
        })}
      </div>
      {children}
    </section>
  );
}
