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
    <li className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t-[1.5px] border-line py-3">
      <span className="flex min-w-0 flex-1 basis-52 flex-wrap items-baseline gap-x-4 gap-y-0.5">
        <span lang="ja" className="min-w-24 font-kana text-[28px] leading-tight font-semibold">
          {text}
        </span>
        <span className="min-w-0 flex-1 basis-40">
          {reading !== text && (
            <strong lang="ja" className="mr-3">
              {reading}
            </strong>
          )}
          <span className="text-muted">{word.meaning.replace(/;\s*/g, ", ")}</span>
        </span>
      </span>
      <span className="flex items-center gap-3">
        {children}
        <SoundButton small text={reading} label={`Play ${text}`} />
      </span>
    </li>
  );
}
