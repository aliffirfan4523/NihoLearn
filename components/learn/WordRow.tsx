import type { ReactNode } from "react";
import { SoundButton } from "@/components/ui/SoundButton";

/** A word, how it is read, what it means and its sound. */
export function WordRow({
  word,
  children,
}: {
  word: { word: string; reading: string; meaning: string };
  /** Controls at the end of the row. */
  children?: ReactNode;
}) {
  const text = word.word.split(/;\s*/)[0];
  const reading = word.reading.split(/;\s*/)[0];
  return (
    // One short line on a phone: the word and how it is read, its meaning under them, the keys at the side.
    <li className="flex items-center gap-x-3 py-2 sm:gap-x-4 sm:py-3">
      <span className="flex min-w-0 flex-1 flex-col sm:flex-row sm:items-baseline sm:gap-x-4">
        <span className="flex min-w-0 flex-wrap items-baseline gap-x-2.5 sm:contents">
          <span lang="ja" className="font-kana text-[24px] leading-tight font-semibold sm:min-w-24 sm:text-[28px]">
            {text}
          </span>
          {reading !== text && (
            <strong lang="ja" className="text-[15px] sm:hidden">
              {reading}
            </strong>
          )}
        </span>
        <span className="min-w-0 text-[15px] leading-snug sm:flex-1 sm:text-[length:inherit]">
          {reading !== text && (
            <strong lang="ja" className="mr-3 hidden sm:inline">
              {reading}
            </strong>
          )}
          <span className="text-muted">{word.meaning.replace(/;\s*/g, ", ")}</span>
        </span>
      </span>
      <span className="flex shrink-0 items-center gap-2 sm:gap-3">
        {children}
        <SoundButton small text={reading} word={text} label={`Play ${text}`} />
      </span>
    </li>
  );
}
