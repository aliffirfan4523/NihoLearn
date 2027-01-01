import Link from "next/link";
import { StoryPicture } from "@/components/stories/StoryPicture";
import { clock, newWords, tokensText, type Story } from "@/lib/stories/model";
import type { FinishedStories } from "@/lib/stories/finished";
import { cn } from "@/lib/utils";

const SPINES = ["bg-start", "bg-[#A98BEB]", "bg-gold", "bg-[#D63A4F]"];

/** A story as a book on a shelf: its picture on the cover, and what is inside. `square` shows the whole cover of a song. */
export function StoryCard({ story, at, met, done, square = false, extra = false }: { story: Story; at: number; met: ReadonlySet<string>; done?: FinishedStories[string]; square?: boolean; /** Left out while its shelf is shut. */ extra?: boolean }) {
  const fresh = newWords(story, met).length;
  return (
    // Off screen, a cover isn't drawn and its letters aren't fetched until it is nearly in view.
    <li className={cn("when-near [contain-intrinsic-size:auto_100px] sm:[contain-intrinsic-size:auto_420px]", extra && "group-data-shut/shelf:hidden")}>
      <Link href={`/stories/${story.id}`} className="px-key hop relative flex h-full bg-sheet pb-1 sm:flex-col sm:pb-4">
        {/* The spine of the book, and its picture for a cover. */}
        <span aria-hidden className={`absolute inset-y-0 left-0 w-3 border-r-[3px] border-edge ${SPINES[at % SPINES.length]}`} />
        <span
          className={cn(
            "hop-up relative ml-3 flex w-[27%] shrink-0 flex-col justify-end border-r-[3px] border-edge bg-[var(--scene-sky-2)] sm:block sm:w-auto sm:border-r-0 sm:border-b-[3px]",
            story.song && (square ? "sm:aspect-square" : "sm:aspect-[66/44]"),
          )}
        >
          <StoryPicture story={story} alone />
        </span>
        <span className="flex min-w-0 flex-col px-3 py-2 sm:ml-3 sm:gap-1 sm:px-4 sm:pt-3.5 sm:pb-0">
          <span lang="ja" className="font-kana text-[19px] font-semibold leading-snug sm:text-[24px]">
            {tokensText(story.title)}
          </span>
          <span className="text-[16px] leading-snug font-black sm:text-[17px]">{story.titleEnglish}</span>
          <span className="text-[16px] text-muted max-sm:hidden">{story.description}</span>
          {story.note && <span className="text-[14px] leading-snug font-bold sm:text-[15px]">{story.note}</span>}
          <span className="text-[14px] leading-snug text-muted sm:text-[15px]">
            {story.level}, {story.lines.length} lines, {fresh === 0 ? "no new words" : `${fresh} new ${fresh === 1 ? "word" : "words"}`}
            {story.song && `, with a song (${clock(story.song.seconds)})`}
          </span>
          {done && (
            <span className="mt-1 self-start border-[3px] border-edge bg-gold px-2 text-[15px] font-black text-cocoa">
              Finished, {done.score} of {done.total} right
            </span>
          )}
        </span>
      </Link>
    </li>
  );
}
