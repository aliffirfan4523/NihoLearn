import { StatusTextTile, StatusTile } from "@/components/learn/StatusTile";
import type { LearnStatus } from "@/lib/learn/status";

export interface ChartLetter {
  id: string;
  character: string;
  romaji: string;
  row: string;
  status: LearnStatus;
}

const VOWELS = ["a", "i", "u", "e", "o"];
const GLIDES = ["a", "u", "o"];

/** Rows down the side, vowels across the top, gaps where Japanese has no letter. */
export function KanaChart({ title, rows, letters, glides = false }: { title: string; rows: string[]; letters: ChartLetter[]; glides?: boolean }) {
  const columns = glides ? GLIDES : VOWELS;
  const grid = glides
    ? "grid grid-cols-[40px_repeat(3,minmax(0,1fr))] sm:grid-cols-[48px_repeat(3,minmax(0,1fr))]"
    : "grid grid-cols-[28px_repeat(5,minmax(0,1fr))] sm:grid-cols-[48px_repeat(5,minmax(0,1fr))]";
  return (
    <section aria-label={title}>
      <div aria-hidden className={`${grid} pb-2 text-center text-[17px] font-bold`}>
        <span />
        {columns.map((vowel) => (
          <span key={vowel}>{vowel}</span>
        ))}
      </div>
      {rows.map((row) => {
        const inRow = letters.filter((letter) => letter.row === row);
        const n = inRow.find((letter) => letter.romaji === "n");
        return (
          <div key={row} className={`${grid} items-center`}>
            <span aria-hidden className="text-[17px] font-bold">
              {rowLabel(row)}
            </span>
            {columns.map((vowel) => {
              // ん has no vowel. It sits in the empty middle of the w row.
              const letter = inRow.find((l) => l !== n && l.romaji.endsWith(vowel)) ?? (vowel === "u" ? n : undefined);
              if (!letter) return <span key={vowel} />;
              const Tile = glides ? StatusTextTile : StatusTile;
              return (
                <Tile
                  key={vowel}
                  character={letter.character}
                  name={letter.romaji}
                  status={letter.status}
                  href={`/kana/${letter.character}`}
                />
              );
            })}
          </div>
        );
      })}
    </section>
  );
}

const rowLabel = (row: string) => (row === "a" ? "" : row.replace(/a$/, ""));
