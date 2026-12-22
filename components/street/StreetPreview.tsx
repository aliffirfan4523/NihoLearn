import Link from "next/link";
import { StreetScene } from "@/components/street/StreetScene";
import { buildStreet, type StreetProgress, type WrittenRow } from "@/lib/street/progress";

/** The shops around the one being built, for the Today page. The picture links to the whole street. */
export function StreetPreview({ rows }: { rows: WrittenRow[] }) {
  const street = buildStreet(rows);
  return (
    <section aria-label="Your street" className="flex flex-col gap-3">
      <Link href="/street" className="block border-[1.5px] border-line">
        <span className="sr-only">Open your street. </span>
        <div className="sm:hidden">
          <StreetScene shops={around(street, 3)} catAt={48} sun />
        </div>
        <div className="hidden sm:block">
          <StreetScene shops={around(street, 5)} catAt={74} sun />
        </div>
      </Link>
      <p className="text-[17px] leading-relaxed">
        <NextShop street={street} />
      </p>
    </section>
  );
}

function NextShop({ street }: { street: StreetProgress }) {
  if (!street.next) return <strong>All ten hiragana shops are open.</strong>;
  const { shop, missing } = street.next;
  return (
    <>
      <strong>
        <span lang="ja">{shop.sign}</span>, {shop.place}, is next.
      </strong>{" "}
      Write {missing.length} more {missing.length === 1 ? "letter" : "letters"} from memory to open it.
    </>
  );
}

/** A window of shops with the next one towards its right, so finished shops lead up to it. */
function around(street: StreetProgress, count: number) {
  const next = street.next ? street.shops.indexOf(street.next) : street.shops.length - 1;
  const start = Math.min(Math.max(0, next - count + 2), street.shops.length - count);
  return street.shops.slice(start, start + count);
}
