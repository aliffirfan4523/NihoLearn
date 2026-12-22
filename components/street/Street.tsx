import Link from "next/link";
import type { ReactNode } from "react";
import { BuildNewShops } from "@/components/street/BuildNewShops";
import { toHouses } from "@/components/street/walk/houses";
import { StreetDistance, StreetSky, StreetWorld } from "@/components/street/walk/StreetWorld";
import { Walk } from "@/components/street/walk/Walk";
import { Button } from "@/components/ui/Button";
import { listLetters, shopStatus, type ShopProgress, type StreetProgress } from "@/lib/street/progress";

/** The whole street: a town to walk through, then the same houses as a list. */
export function Street({ street, title }: { street: StreetProgress; title: ReactNode }) {
  return (
    <>
      <BuildNewShops open={street.shops.filter((s) => s.open).map((s) => s.shop.id)} />
      <div className="bleed relative -mt-6 border-b-[3px] border-edge lg:-mt-11">
        <Walk
          houses={toHouses(street)}
          start={street.next?.shop.id ?? null}
          title={title}
          sky={<StreetSky />}
          distance={<StreetDistance />}
          street={<StreetWorld shops={street.shops} />}
        />
      </div>
      {street.next && <NextLesson next={street.next} />}
      <section className="flex flex-col gap-4">
        <h2 className="font-sign text-[24px] leading-tight">All the houses</h2>
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-5">
          {street.shops.map((s) => <ShopCaption key={s.shop.id} progress={s} />)}
        </ul>
      </section>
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
        <h2 className="font-sign text-[24px] leading-tight">
          <span lang="ja" className="font-kana font-semibold">{shop.sign}</span> opens in {missing.length} {missing.length === 1 ? "letter" : "letters"}
        </h2>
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
