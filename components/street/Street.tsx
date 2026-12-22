import Link from "next/link";
import type { ReactNode } from "react";
import { BuildNewShops } from "@/components/street/BuildNewShops";
import { toHouses } from "@/components/street/walk/houses";
import { StreetDistance, StreetSky, StreetWorld } from "@/components/street/walk/StreetWorld";
import { TownWorld } from "@/components/street/walk/TownWorld";
import { Walk } from "@/components/street/walk/Walk";
import { Button } from "@/components/ui/Button";
import type { TownSave } from "@/lib/street/save";
import { listLetters, shopStatus, type ShopProgress, type StreetProgress } from "@/lib/street/progress";

/** The whole street: a town to walk through, with the same houses as a list behind a button. */
export function Street({ street, title, owner = null, town = null }: {
  street: StreetProgress;
  title: ReactNode;
  /** Whose money and friendships these are. Null in a copy without accounts. */
  owner?: string | null;
  town?: TownSave | null;
}) {
  return (
    <>
      <BuildNewShops open={street.shops.filter((s) => s.open).map((s) => s.shop.id)} />
      <div className="bleed relative -mt-6 border-b-[3px] border-edge lg:-mt-11 lg:border-b-0">
        <Walk
          houses={toHouses(street)}
          start={street.next?.shop.id ?? null}
          title={title}
          sky={<StreetSky />}
          distance={<StreetDistance />}
          street={<StreetWorld shops={street.shops} />}
          town={<TownWorld />}
          owner={owner}
          account={town}
          list={<HouseList street={street} />}
        />
      </div>
    </>
  );
}

function HouseList({ street: { next, openCount, shops } }: { street: StreetProgress }) {
  return (
    <>
      {next ? <NextLesson next={next} /> : <p className="text-[17px]">Every hiragana shop is open. You have written all 46 basic hiragana from memory.</p>}
      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-5">
        {shops.map((s) => <ShopCaption key={s.shop.id} progress={s} />)}
      </ul>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <p className="max-w-[34em] text-[17px] leading-relaxed">
          {openCount === 0
            ? "You can look around in every house. Write a row of letters from memory and its house gets its colours, with the sign in your own handwriting."
            : `${openCount} ${openCount === 1 ? "shop" : "shops"} open. The signs are in your own handwriting.`}
        </p>
        <div className="flex flex-wrap gap-3">
          <Button variant="second" href="/street?home=tama">Tama&apos;s house</Button>
          <Button variant="second" href="/progress">Progress</Button>
        </div>
      </div>
    </>
  );
}

function ShopCaption({ progress }: { progress: ShopProgress }) {
  const { shop, open } = progress;
  return (
    <li className={`px flex min-w-0 flex-col items-center px-2 py-2.5 text-center ${open ? "bg-sheet" : "bg-tint"}`}>
      <div className="text-[17px] leading-snug font-black">
        <span lang="ja" className="block font-kana text-[24px] leading-tight font-semibold">{shop.sign}</span>
        {shop.romaji !== shop.meaning && <span data-romaji>{shop.romaji}, </span>}
        {shop.meaning}
      </div>
      <div className="text-[15px] leading-snug text-muted">{shopStatus(progress)}</div>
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
function NextLesson({ next }: { next: ShopProgress }) {
  const { shop, missing } = next;
  const letters = listLetters(missing);
  return (
    <section className="px flex flex-col gap-4 bg-sheet p-5 sm:flex-row sm:items-center sm:justify-between sm:px-7 sm:py-6">
      <div className="flex flex-col gap-1">
        <h3 className="font-sign text-[24px] leading-tight">
          <span lang="ja" className="font-kana font-semibold">{shop.sign}</span> opens in {missing.length} {missing.length === 1 ? "letter" : "letters"}
        </h3>
        <p className="text-[17px] leading-relaxed">
          Write <span lang="ja">{letters}</span> from memory. Every sign spells a word you can read by then.
        </p>
      </div>
      <Button href={`/lesson?row=${shop.row}`} variant="start" className="shrink-0">
        Write&nbsp;<span lang="ja">{missing.length > 2 ? missing[0] : letters}</span>
      </Button>
    </section>
  );
}
