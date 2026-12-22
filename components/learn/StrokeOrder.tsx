import { KanaSquare } from "@/components/ui/KanaSquare";

/** Small squares that add one stroke at a time. */
export function StrokeOrder({ character, strokes }: { character: string; strokes: string[] }) {
  return (
    <ol className="grid grid-cols-4 gap-2" aria-label={`Stroke order for ${character}`}>
      {strokes.map((_, i) => (
        <li key={i}>
          <KanaSquare character={character} strokes={strokes} upTo={i + 1} weight={7} label={`Stroke ${i + 1}`} />
        </li>
      ))}
    </ol>
  );
}
