import { Fragment } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { BuildNewShops } from "@/components/street/BuildNewShops";
import { StreetScene } from "@/components/street/StreetScene";
import { listLetters, shopStatus, type ShopProgress, type StreetProgress } from "@/lib/street/progress";
import { cn } from "@/lib/utils";

/** The whole street: pairs of shops on a phone, two rows of five on wider screens. */
export function Street({ street }: { street: StreetProgress }) {
  const lessonSlot = street.next && <NextLesson next={street.next} />;
  return (
    <>
      <BuildNewShops open={street.shops.filter((s) => s.open).map((s) => s.shop.id)} />
      <StreetRows className="sm:hidden" street={street} perRow={2} catAt={22} lessonSlot={lessonSlot} />
      <StreetRows className="hidden sm:flex" street={street} perRow={5} catAt={74} lessonSlot={lessonSlot} />
    </>
  );
}

function StreetRows({
  street,
  perRow,
  catAt,
  lessonSlot,
  className,
}: {
  street: StreetProgress;
  perRow: number;
  catAt: number;
  lessonSlot: React.ReactNode;
  className: string;
}) {
  const rows: ShopProgress[][] = [];
  for (let i = 0; i < street.shops.length; i += perRow) rows.push(street.shops.slice(i, i + perRow));
  const buildingRow = street.next ? Math.floor(street.shops.indexOf(street.next) / perRow) : rows.length - 1;

  return (
    <div className={cn("flex flex-col gap-7 sm:gap-8", className)}>
      {rows.map((shops, i) => (
        <Fragment key={shops[0].shop.id}>
          <div>
            <StreetScene shops={shops} sun={i === 0} catAt={i === buildingRow ? catAt : undefined} />
            <ul className="grid" style={{ gridTemplateColumns: `repeat(${perRow}, minmax(0, 1fr))` }}>
              {shops.map((s) => (
                <ShopCaption key={s.shop.id} progress={s} />
              ))}
            </ul>
          </div>
          {i === buildingRow && lessonSlot}
        </Fragment>
      ))}
    </div>
  );
}

function ShopCaption({ progress }: { progress: ShopProgress }) {
  const { shop, open } = progress;
  return (
    <li className="min-w-0 px-1 pt-2.5 text-center">
      <div className="text-[17px] leading-snug font-bold">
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
    <section className="flex flex-col gap-4 bg-tint p-5 sm:flex-row sm:items-center sm:justify-between sm:px-7 sm:py-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-[22px] leading-tight font-bold">
          <span lang="ja">{shop.sign}</span> opens in {missing.length} {missing.length === 1 ? "letter" : "letters"}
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
