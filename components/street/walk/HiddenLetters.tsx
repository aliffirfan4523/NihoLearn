import { Prop } from "@/components/street/Pixels";
import { TILE_HEIGHT, TILE_WIDTH, type HiddenLetter } from "@/lib/street/hidden";
import { DEPTH } from "@/lib/street/street-map";
import { letterTile } from "@/lib/street/town-art";

const PEEK = { up: "0 -3px", left: "-2px 0" };

/** Letters on tiles, drawn behind the street, so roofs and trees cover part of them. */
export function HiddenLetters({ letters, known, width }: { letters: HiddenLetter[]; /** These show no letter: the learner can write them. */ known: string[]; width: number }) {
  return (
    <svg aria-hidden viewBox={`0 0 ${width} ${DEPTH}`} shapeRendering="crispEdges" className="absolute top-0 left-0 -z-1 block h-full" style={{ width: `calc(var(--u) * ${width})` }}>
      {letters.map(({ place, character, x, y, leans }, i) => {
        const secret = known.includes(character);
        return (
          <g key={`${place} ${character}`} data-hidden={place} className="walk-peek" style={{ "--peek": PEEK[leans], animationDelay: `${-i * 1.3}s` } as React.CSSProperties}>
            <Prop picture={letterTile(secret)} x={x - TILE_WIDTH / 2} foot={y + TILE_HEIGHT} />
            <text x={x} y={y + 5} dy=".36em" textAnchor="middle" fontSize={7.6} fill="#2A1C18" shapeRendering="auto" className={secret ? "font-sans font-black" : "font-kana font-semibold"}>{secret ? "?" : character}</text>
          </g>
        );
      })}
    </svg>
  );
}
