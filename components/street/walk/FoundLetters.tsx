import { yen } from "@/lib/practice/till";
import { countFound, HIDING_PLACES } from "@/lib/street/hidden";
import { FOUND_PAY, FOUND_ROW_PAY, type TownSave } from "@/lib/street/save";

/** Every hidden letter, row by row, with a gap for each that is still out there. */
export function FoundLetters({ save }: { save: TownSave }) {
  const { found, all } = countFound(save);
  return (
    <section>
      <h3 className="text-[16px] font-black">Hidden letters: {found} of {all}</h3>
      <p className="text-[15px] leading-snug">Look on roofs and behind trees. Each one you write brings {yen(FOUND_PAY)}, and a full row {yen(FOUND_ROW_PAY)} more. New ones come out every day.</p>
      <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-2">
        {HIDING_PLACES.map(({ id, letters }) => (
          <li key={id} className="flex gap-1">
            {letters.map((letter) => save.found.includes(letter)
              ? <span key={letter} lang="ja" className="flex size-8 items-center justify-center border-2 border-edge bg-gold font-kana text-[19px] leading-none font-semibold text-cocoa">{letter}</span>
              : <span key={letter} className="size-8 border-2 border-line bg-tint"><span className="sr-only">Not found yet</span></span>)}
          </li>
        ))}
      </ul>
    </section>
  );
}
