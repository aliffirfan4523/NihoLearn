import Link from "next/link";
import { CornerCircle } from "@/components/ui/Marks";
import { KanaSquare } from "@/components/ui/KanaSquare";
import { STATUS_LABEL, type LearnStatus } from "@/lib/learn/status";
import { cn } from "@/lib/utils";

/** One character on a chart, coloured by how well it is known. */
export function StatusTile({
  character,
  strokes,
  name,
  status,
  href,
}: {
  character: string;
  strokes?: string[];
  /** Read out after the character: its sound or meaning. */
  name: string;
  status: LearnStatus;
  href: string;
}) {
  return (
    <Link href={href} aria-label={`${character}, ${name}, ${STATUS_LABEL[status].toLowerCase()}`} className="group relative block focus-visible:z-10">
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
