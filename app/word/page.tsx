import { Ja } from "@/components/path/Ja";
import { WordAnswer } from "@/components/today/WordAnswer";
import { SoundButton } from "@/components/lesson/SoundButton";
import { StreetPicture } from "@/components/street/StreetPicture";
import { TownBand } from "@/components/street/TownBand";
import { KanaSquare } from "@/components/ui/KanaSquare";
import { requireUser } from "@/lib/auth";
import { longDate } from "@/lib/reviews/copy";
import { localDay } from "@/lib/reviews/schedule";
import { getDailyWord, learnerClock } from "@/lib/reviews/server";

export const metadata = { title: "Word of the day | NihoLearn" };

export default async function WordPage() {
  const [user, clock] = await Promise.all([requireUser(), learnerClock()]);
  const { word, itemId, answered } = await getDailyWord(user.id, clock, user.japaneseLevel);

  return (
    <div className="flex flex-col gap-5">
      <div className="bleed relative -mt-6 h-24 overflow-hidden border-b-[3px] border-edge lg:-mt-11 lg:h-44"><TownBand place="market" className="absolute inset-0 size-full" /></div>
      <p className="text-base text-muted">Word of the day, {longDate(localDay(clock.now, clock.offset))}</p>
      <div className="grid gap-6 md:grid-cols-[minmax(0,380px)_minmax(0,1fr)] md:gap-14">
        <div className="mx-auto flex w-full max-w-[380px] max-md:max-w-[min(100%,30svh)] flex-col gap-3.5">
          <KanaSquare character={word.word} />
          <div className="hidden px md:block"><StreetPicture signs={["いえ", "はな"]} cat /></div>
        </div>
        <div className="flex min-w-0 flex-col gap-5">
          <div className="flex items-center gap-5">
            <h1 className="min-w-0 text-2xl leading-tight font-bold">
              <span lang="ja" className="font-kana text-[40px] font-semibold">{word.reading}</span> <span data-romaji>{word.romaji}, </span>{word.meaning}
            </h1>
            <SoundButton text={word.reading} word={word.word} />
          </div>
          <section className="flex flex-col gap-1.5">
            <h2 className="font-sign text-xl leading-tight">{word.sentenceReading ? "The kanji in it" : "Remember it"}</h2>
            <p className="text-lg leading-relaxed"><Ja>{word.hint}</Ja></p>
          </section>
          <section className="flex flex-col gap-1">
            <h2 className="font-sign text-xl leading-tight">In a sentence</h2>
            <p lang="ja" className="font-kana text-[26px] leading-relaxed font-semibold">{word.sentence}</p>
            {word.sentenceReading && <p lang="ja" className="font-kana text-[17px] leading-relaxed">{word.sentenceReading}</p>}
            <p className="text-[17px]">{word.translation}</p>
          </section>
          {itemId && <WordAnswer userId={user.id} itemId={itemId} answered={answered} />}
        </div>
      </div>
    </div>
  );
}
