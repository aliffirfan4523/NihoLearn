import Link from "next/link";

/** The licences of the word lists and stroke drawings ask to be named near where they are used. */
export function SourcesLink() {
  return (
    <Link href="/sources" className="inline-flex min-h-11 items-center self-start font-bold text-main underline underline-offset-4">
      Where the words and stroke drawings come from
    </Link>
  );
}
