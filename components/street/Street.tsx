import Link from "next/link";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { BuildNewShops } from "@/components/street/BuildNewShops";
import { StreetTerrace } from "@/components/street/StreetTerrace";
import { TownScene } from "@/components/street/TownScene";
import { listLetters, shopStatus, type ShopProgress, type StreetProgress } from "@/lib/street/progress";

const GROUNDS = ["var(--ground-1)", "var(--ground-2)", "var(--paper)"];

/** The whole street, down the hill: pairs of shops on a phone, two rows of five on wider screens. */
export function Street({ street, title }: { street: StreetProgress; title: ReactNode }) {
  return (
    <>
      <BuildNewShops open={street.shops.filter((s) => s.open).map((s) => s.shop.id)} />
      <div className="bleed relative -mt-6 border-b-[3px] border-edge lg:-mt-11">
        <div className="absolute inset-x-5 top-0 z-10 lg:inset-x-16"><div className="mx-auto max-w-[1040px]">{title}</div></div>
        <StreetRows className="sm:hidden" street={street} perRow={2} width={76} />
        <StreetRows className="hidden sm:block" street={street} perRow={5} width={180} />
      </div>
    </>
  );
}

function StreetRows({ street, perRow, width, className }: { street: StreetProgress; perRow: number; width: number; className: string }) {
  const rows: ShopProgress[][] = [];
  for (let i = 0; i < street.shops.length; i += perRow) rows.push(street.shops.slice(i, i + perRow));
  const buildingRow = street.next ? Math.floor(street.shops.indexOf(street.next) / perRow) : rows.length - 1;

  return (
    <div className={className}>
      {rows.map((shops, i) => (
        <div key={shops[0].shop.id} className="border-edge not-first:border-t-[3px]" style={{ background: GROUNDS[i % GROUNDS.length] }}>
          {i === 0 ? <TownScene shops={shops} width={width} /> : <StreetTerrace shops={shops} width={width} at={i} cat={i === buildingRow} />}
          <ul className="mx-auto grid gap-2 px-3 pt-4 pb-6" style={{ gridTemplateColumns: `repeat(${perRow}, minmax(0, 1fr))`, maxWidth: `${(perRow * 27 * 100) / width + 8}%` }}>
            {shops.map((s) => <ShopCaption key={s.shop.id} progress={s} />)}
          </ul>
          {i === buildingRow && street.next && <div className="mx-auto max-w-[1040px] px-5 pb-8"><NextLesson next={street.next} /></div>}
        </div>
      ))}
    </div>
  );
}

function ShopCaption({ progress }: { progress: ShopProgress }) {
  const { shop, open } = progress;
  return (
    <li className={`px flex min-w-0 flex-col items-center px-2 py-2.5 text-center ${open ? "bg-sheet" : "bg-tint"}`}>
      <div className="text-[17px] leading-snug font-black">
        {shop.romaji !== shop.meaning && <span data-romaji>{shop.romaji}, </span>}
        {shop.meaning}
      </div>
      <div className="text-[15px] leading-snug text-muted">{shopStatus(progress)}</div>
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
