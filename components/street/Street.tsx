import Link from "next/link";
import type { ReactNode } from "react";
import { Ja } from "@/components/path/Ja";
import { BuildNewShops } from "@/components/street/BuildNewShops";
import { ThemeMusic } from "@/components/street/ThemeMusic";
import { lessonOf, toHouses } from "@/components/street/walk/houses";
import { FarStreetWorld, StreetDistance, StreetSky, StreetWorld } from "@/components/street/walk/StreetWorld";
import { SeasideWorld, TownWorld } from "@/components/street/walk/TownWorld";
import { Walk } from "@/components/street/walk/Walk";
import { Button } from "@/components/ui/Button";
import { NewTownButton } from "@/components/street/NewTown";
import { addressOf, stopOf } from "@/lib/street/line";
import type { TownSave } from "@/lib/street/save";
import { STREET_IDS, type StreetId } from "@/lib/street/shops";
import { listLetters, shopStatus, type ShopProgress, type StreetProgress } from "@/lib/street/progress";

/** Every street of houses and the town, to walk through, with the same houses as a list behind a button. */
export function Street({ streets, title, owner = null, town = null }: {
  streets: Record<StreetId, StreetProgress>;
  title: ReactNode;
  /** Whose money and friendships these are. Null in a copy without accounts. */
  owner?: string | null;
  town?: TownSave | null;
}) {
  return (
    <>
      <ThemeMusic />
      <BuildNewShops open={STREET_IDS.flatMap((id) => streets[id].shops.filter((s) => s.open).map((s) => s.shop.id))} />
      <div className="bleed relative -mt-6 border-b-[3px] border-edge lg:-mt-11 lg:border-b-0">
        <Walk
          houses={STREET_IDS.flatMap((id) => toHouses(streets[id]))}
          start={streets.street.next?.shop.id ?? null}
          title={title}
          sky={<StreetSky />}
          distances={{ street: <StreetDistance />, town: <StreetDistance />, katakana: <StreetDistance behind="katakana" />, kanji: <StreetDistance behind="kanji" />, seaside: <StreetDistance behind="seaside" /> }}
          worlds={{
            street: <StreetWorld shops={streets.street.shops} />,
            town: <TownWorld />,
            seaside: <SeasideWorld />,
            katakana: <FarStreetWorld street="katakana" shops={streets.katakana.shops} />,
            kanji: <FarStreetWorld street="kanji" shops={streets.kanji.shops} />,
          }}
          owner={owner}
          account={town}
          way={<NewTownButton />}
          lists={{
            street: <HouseList id="street" street={streets.street} />,
            katakana: <HouseList id="katakana" street={streets.katakana} />,
            kanji: <HouseList id="kanji" street={streets.kanji} />,
          }}
        />
      </div>
    </>
  );
}

const WORDS: Record<StreetId, { all: string; none: string; some: string }> = {
  street: {
    all: "Every hiragana shop is open. You have written all 71 hiragana on this street from memory.",
    none: "You can look around in every house. Write a row of letters from memory and its house gets its colours, with the sign in your own handwriting.",
    some: "The signs are in your own handwriting.",
  },
  katakana: {
    all: "Every katakana shop is open. You have written all 71 katakana on this street from memory.",
    none: "You can look around in every shop. Write a row of katakana from memory and its shop gets its colours. The mark ー makes the sound before it long.",
    some: "The signs are in your own handwriting. The mark ー makes the sound before it long.",
  },
  kanji: {
    all: "Every house in the kanji town is open. You have written all of its kanji from memory.",
    none: "You can look around in every house. Write its kanji from memory and a house gets its colours.",
    some: "Every sign uses kanji you have written by then.",
  },
};

function HouseList({ id, street: { next, openCount, shops } }: { id: StreetId; street: StreetProgress }) {
  const { all, none, some } = WORDS[id];
  return (
    <>
      {next ? <NextLesson next={next} noun={id === "kanji" ? "kanji" : next.missing.length === 1 ? "letter" : "letters"} /> : <p className="text-[17px]">{all}</p>}
      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-5">
        {shops.map((s) => <ShopCaption key={s.shop.id} progress={s} />)}
      </ul>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <p className="max-w-[34em] text-[17px] leading-relaxed">
          {openCount === 0 ? none : `${openCount} ${openCount === 1 ? "shop" : "shops"} open. ${some}`}
        </p>
        <div className="flex flex-wrap gap-3">
          <Button variant="second" href="/street?home=tama">Tama&apos;s house</Button>
          <Button variant="second" href="/progress">Progress</Button>
        </div>
      </div>
      <nav aria-label="Other streets" className="flex flex-wrap gap-x-6">
        {STREET_IDS.filter((other) => other !== id).map((other) => (
          <Link key={other} href={addressOf(other)} className="inline-flex min-h-11 items-center font-bold text-main underline underline-offset-4">Go to {stopOf(other).name.replace(/^Your|^The/, (word) => word.toLowerCase())}</Link>
        ))}
      </nav>
    </>
  );
}

function ShopCaption({ progress }: { progress: ShopProgress }) {
  const { shop, open } = progress;
  return (
    <li className={`px flex min-w-0 flex-col items-center px-2 py-2.5 text-center ${open ? "bg-sheet" : "bg-tint"}`}>
      <div className="text-[17px] leading-snug font-black">
        <span lang="ja" className="block font-kana text-[24px] leading-tight font-semibold">{shop.sign}</span>
        {shop.reading && <span lang="ja" className="block font-kana text-[15px] font-semibold">{shop.reading}</span>}
        {shop.romaji !== shop.meaning && <span data-romaji>{shop.romaji}, </span>}
        {shop.meaning}
      </div>
      <div className="text-[15px] leading-snug text-muted"><Ja>{shopStatus(progress)}</Ja></div>
      <Link
        href={`/street?house=${shop.id}`}
        className="mt-auto inline-flex min-h-11 items-center text-[15px] font-bold text-main underline underline-offset-4"
      >
        Go in<span className="sr-only"> to {shop.place}</span>
      </Link>
      {open && shop.storyId && (
        <Link
          href={`/stories/${shop.storyId}`}
          aria-label={`Read the story in ${shop.place}`}
          className="inline-flex min-h-11 items-center text-[15px] font-bold text-main underline underline-offset-4"
        >
          Read its story
        </Link>
      )}
    </li>
  );
}

function NextLesson({ next, noun }: { next: ShopProgress; noun: string }) {
  const { shop, missing } = next;
  const letters = listLetters(missing);
  return (
    <section className="px flex flex-col gap-4 bg-sheet p-5 sm:flex-row sm:items-center sm:justify-between sm:px-7 sm:py-6">
      <div className="flex flex-col gap-1">
        <h3 className="font-sign text-[24px] leading-tight">
          <span lang="ja" className="font-kana font-semibold">{shop.sign}</span> opens in {missing.length} {noun}
        </h3>
        <p className="text-[17px] leading-relaxed">
          Write <span lang="ja">{letters}</span> from memory. Every sign spells a word you can read by then.
        </p>
      </div>
      <Button href={lessonOf(next)} variant="start" className="shrink-0">
        Write&nbsp;<span lang="ja">{missing.length > 2 || !shop.row ? missing[0] : letters}</span>
      </Button>
    </section>
  );
}
