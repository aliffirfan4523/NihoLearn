import Link from "next/link";
import { CornerCircle, RedCircle } from "@/components/ui/Marks";
import { KanaSquare } from "@/components/ui/KanaSquare";
import { STATUS_LABEL, type LearnStatus } from "@/lib/learn/status";
import { cn } from "@/lib/utils";

interface TileProps {
  character: string;
  strokes?: string[];
  /** Read out after the character: its sound or meaning. */
  name: string;
  status: LearnStatus;
  href: string;
}

const readOut = ({ character, name, status }: TileProps) => `${character}, ${name}, ${STATUS_LABEL[status].toLowerCase()}`;

/** One character on a chart, coloured by how well it is known. */
export function StatusTile(props: TileProps) {
  const { character, strokes, status, href } = props;
  return (
    <Link href={href} aria-label={readOut(props)} className="group relative block focus-visible:z-10">
      <KanaSquare
        character={character}
        strokes={strokes}
        label=""
        weight={5.5}
        tone={status === "new" ? "soft" : "ink"}
        className={cn("transition group-hover:bg-tint", status === "learning" && "bg-start-soft")}
      >
        {status === "known" && <CornerCircle />}
      </KanaSquare>
    </Link>
  );
}

/** The same in type, for sounds written with two letters. */
export function StatusTextTile(props: TileProps) {
  const { character, status, href } = props;
  return (
    <Link
      href={href}
      aria-label={readOut(props)}
      className={cn(
        "relative -mt-[1.5px] -ml-[1.5px] flex h-[72px] items-center justify-center border-[1.5px] border-line font-kana text-[32px] font-semibold transition hover:bg-tint focus-visible:z-10",
        status === "learning" ? "bg-start-soft" : "bg-sheet",
        status === "new" && "text-letter-soft",
      )}
    >
      {character}
      {status === "known" && <RedCircle label="" className="absolute top-1.5 right-1.5 size-4" />}
    </Link>
  );
}
