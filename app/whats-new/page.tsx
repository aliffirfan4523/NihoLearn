import type { ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { Fold as FoldBox } from "@/components/ui/Fold";
import { PageHeading } from "@/components/ui/PageHeading";
import { isSignedIn } from "@/lib/auth";
import { calendarLeaf, releaseDate, releases, type Change, type Release } from "@/lib/whats-new";

export const metadata = {
  title: "What's new | NihoLearn",
  description: "New features and changes in NihoLearn.",
};

/** The newest day with something new shows some of it without a tap, and only the last few days are on the page. */
const SHOWN_PER_DAY = 3;
const DAYS = 3;

export default async function WhatsNewPage() {
  const signedIn = await isSignedIn();
  const open = releases.findIndex((release) => release.changes.some((change) => change.kind === "new"));
  const content = (
    <div className="flex flex-col gap-10">
      <PageHeading
        place="corner"
        back={signedIn ? undefined : { label: "NihoLearn home", href: "/" }}
        intro="Newest first. Press Show to see more features, smaller improvements and fixes from each day."
      >
        What&apos;s new
      </PageHeading>
      {releases.slice(0, DAYS).map((release, index) => (
        <Day key={release.date} release={release} signedIn={signedIn} open={index === open} />
      ))}
      {releases.length > DAYS && (
        <FoldBox title="Earlier days" about={`Back to ${releaseDate(releases.at(-1)!.date)}`}>
          <div className="flex flex-col gap-10 border-t-[3px] border-tint bg-paper pt-6">
            {releases.slice(DAYS).map((release) => (
              <Day key={release.date} release={release} signedIn={signedIn} open={false} />
            ))}
          </div>
        </FoldBox>
      )}
    </div>
  );
  // The menu and the page's <main> are only there for a signed-in learner.
  if (signedIn) return content;
  return (
    <main className="@container overflow-x-clip">
      <div className="px-5 pt-6 pb-14 lg:px-16 lg:pt-11">
        <div className="mx-auto max-w-[1040px]">{content}</div>
      </div>
    </main>
  );
}

function Day({ release: { date, changes }, signedIn, open }: { release: Release; signedIn: boolean; open: boolean }) {
  const added = changes.filter((change) => change.kind === "new");
  const better = changes.filter((change) => !change.kind);
  const fixed = changes.filter((change) => change.kind === "fix");
  const shown = added.slice(0, open ? SHOWN_PER_DAY : 0);
  const folded = added.slice(shown.length);
  return (
    <section className="grid items-start gap-4 md:grid-cols-[132px_minmax(0,1fr)] md:gap-7">
      <Leaf date={date} />
      <div className="flex min-w-0 flex-col gap-4">
        {shown.length > 0 && <Features features={shown} signedIn={signedIn} className="board" label={`New on ${releaseDate(date)}`} />}
        <Fold count={folded.length} one={shown.length ? "more new thing" : "new thing"} many={shown.length ? "more new things" : "new things"}>
          <Features features={folded} signedIn={signedIn} className="border-t-[3px] border-tint px-4 [&>li+li]:border-t-[3px] [&>li+li]:border-tint" />
        </Fold>
        <Fold count={better.length} one="improvement" many="improvements">
          <Notes changes={better} />
        </Fold>
        <Fold count={fixed.length} one="fix" many="fixes">
          <Notes changes={fixed} />
        </Fold>
      </div>
    </section>
  );
}

function Features({ features, signedIn, className, label }: { features: Change[]; signedIn: boolean; className: string; label?: string }) {
  return (
    <ul className={className} aria-label={label}>
      {features.map(({ title, text, href }) => (
        <li key={title}>
          <div className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:gap-5">
            <div className="min-w-0 flex-1">
              <h3 className="font-sign text-[18px] leading-snug">{title}</h3>
              <p className="mt-1 max-w-[60ch] leading-relaxed">{text}</p>
            </div>
            {href && signedIn && (
              <Button href={href} variant="second" className="min-h-11 shrink-0 self-start px-4 sm:self-center">
                Try it<span className="sr-only">: {title}</span>
              </Button>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}

/** One page of a tear-off calendar, the kind that hangs in a Japanese shop. */
function Leaf({ date }: { date: string }) {
  const { month, number, weekday, romaji } = calendarLeaf(date);
  return (
    <h2 className="px-raised flex items-stretch bg-sheet text-center md:sticky md:top-4 md:mb-[9px] md:flex-col">
      <span className="sr-only">{releaseDate(date)}</span>
      <span aria-hidden className="flex w-24 shrink-0 items-center justify-center bg-cocoa px-2 py-1.5 text-[13px] font-bold leading-tight text-on-cocoa md:w-auto">
        {month}
      </span>
      <span aria-hidden className="flex flex-1 items-center justify-center gap-3 px-3 py-2 md:flex-col md:gap-1 md:py-3">
        <span className="font-sign text-[40px] leading-none md:text-[60px]">{number}</span>
        <span className="leading-tight">
          <span lang="ja" className="block font-kana font-semibold">{weekday}</span>
          <span data-romaji className="block text-[13px] text-muted">{romaji}</span>
        </span>
      </span>
    </h2>
  );
}

function Fold({ count, one, many, children }: { count: number; one: string; many: string; children: ReactNode }) {
  if (count === 0) return null;
  return (
    <details className="px group bg-sheet">
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 font-bold [&::-webkit-details-marker]:hidden">
        {count} {count === 1 ? one : many}
        <span className="text-main underline underline-offset-4 group-open:hidden">Show</span>
        <span className="text-main underline underline-offset-4 not-group-open:hidden">Hide</span>
      </summary>
      {children}
    </details>
  );
}

function Notes({ changes }: { changes: Change[] }) {
  return (
    <ul className="border-t-[3px] border-tint px-4">
      {changes.map(({ title, text }) => (
        <li key={title} className="border-tint py-3 leading-relaxed not-first:border-t-2">
          <h3 className="font-bold">{title}</h3>
          <p className="max-w-[60ch] text-muted">{text}</p>
        </li>
      ))}
    </ul>
  );
}
