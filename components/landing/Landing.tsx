import Link from "next/link";
import { cn } from "@/lib/utils";
import { kanaPaths } from "@/lib/strokes";
import { TryTracing } from "./TryTracing";

const STEPS = [
  { title: "Watch", text: "See the strokes drawn in order, one at a time.", drawn: 1 },
  { title: "Trace", text: "Draw over the pale line. Each mistake is explained.", drawn: 2 },
  { title: "Write from memory", text: "The line disappears. If you can still write it, you know it.", drawn: 3 },
];

const FIRST_LETTERS = [
  ["あ", "a"],
  ["い", "i"],
  ["う", "u"],
  ["え", "e"],
  ["お", "o"],
];

/** The signed-out home page: try the tracing square before making an account. */
export function Landing() {
  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink">
      <main>
        <section className="bg-main px-5 py-6 text-white dark:bg-tint md:px-[6vw] md:pb-16">
          <header className="mb-7 flex items-center justify-between md:mb-14">
            <span className="flex items-center gap-2.5 text-xl font-black">
              <KanaBox character="に" className="w-[34px]" strokeWidth={8} decorative />
              NihoLearn
            </span>
            <Link
              href="/login"
              className="inline-flex min-h-11 items-center font-bold focus-visible:outline-3 focus-visible:outline-start"
            >
              Log in
            </Link>
          </header>
          <div className="grid gap-6 md:grid-cols-[1fr_minmax(0,440px)] md:gap-16">
            <div className="flex flex-col gap-4 md:pt-10">
              <h1 className="text-[38px] font-black leading-[1.15] text-balance md:text-[60px]">
                Write Japanese. Build your street.
              </h1>
              <p className="max-w-[32em] text-[17px] leading-relaxed md:text-xl">
                Every letter you can write from memory colours in part of a shop. Trace this one: NihoLearn checks each
                stroke and tells you what to fix.
              </p>
            </div>
            <TryTracing />
          </div>
        </section>

        <picture>
          <source media="(min-width: 768px)" srcSet="/landing/street-wide.svg" width={158} height={38} />
          <img
            src="/landing/street-narrow.svg"
            width={80}
            height={38}
            alt="A street of small shops on squared paper. Some are finished, one is still being coloured in."
            className="block h-auto w-full"
          />
        </picture>

        <div className="flex flex-col gap-10 px-5 py-10 md:gap-16 md:px-[6vw] md:py-[72px]">
          <section aria-label="How it works" className="grid gap-8 md:grid-cols-3">
            {STEPS.map(({ title, text, drawn }) => (
              <div key={title} className="flex flex-col gap-2.5">
                <KanaBox character="あ" drawn={drawn} className="w-[132px]" decorative />
                <h2 className="text-xl font-bold">{title}</h2>
                <p className="leading-relaxed text-muted">{text}</p>
              </div>
            ))}
          </section>

          <section className="grid items-center gap-8 md:grid-cols-2">
            <div className="flex flex-col items-start gap-4">
              <h2 className="text-[26px] font-bold leading-tight md:text-[32px]">Your first lesson is five letters</h2>
              <p className="text-[17px] leading-relaxed text-muted">
                They open your first shop. Then come the rest of the kana, short stories you can already read, and JLPT
                N5 kanji, words and grammar.
              </p>
              <Link
                href="/signup"
                className="inline-flex min-h-[52px] items-center rounded-[10px] bg-main px-6 py-3 text-[17px] font-bold text-on-main hover:bg-main-hover focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-start"
              >
                Create a free account
              </Link>
            </div>
            <div className="grid grid-cols-5">
              {FIRST_LETTERS.map(([character, romaji]) => (
                <div key={character} className="flex flex-col items-center gap-2">
                  <KanaBox character={character} strokeWidth={5} className="w-full" />
                  <span className="font-bold">{romaji}</span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>

      <footer className="mt-auto bg-tint px-5 py-6 text-sm leading-relaxed md:px-[6vw]">
        <p>
          Stroke data from{" "}
          <a href="https://kanjivg.tagaini.net" className="underline">
            KanjiVG
          </a>{" "}
          by Ulrich Apel,{" "}
          <a href="https://creativecommons.org/licenses/by-sa/3.0/" className="underline">
            CC BY-SA 3.0
          </a>
          . <Link href="/privacy" className="underline">Privacy</Link> and{" "}
          <Link href="/terms" className="underline">terms</Link>.
        </p>
      </footer>
    </div>
  );
}

function KanaBox({
  character,
  drawn,
  strokeWidth = 6,
  className,
  decorative = false,
}: {
  character: string;
  /** How many strokes are inked in; the rest stay pale. All of them if left out. */
  drawn?: number;
  strokeWidth?: number;
  className?: string;
  decorative?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 109 109"
      {...(decorative ? { "aria-hidden": true } : { role: "img", "aria-label": character })}
      className={cn("block aspect-square border-[1.5px] border-line bg-sheet", className)}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M54.5 0V109M0 54.5H109" className="stroke-line" strokeWidth={0.7} strokeDasharray="3 3" />
      {kanaPaths[character].map((d, i) => (
        <path
          key={i}
          d={d}
          className={drawn === undefined || i < drawn ? "stroke-ink" : "stroke-guide"}
          strokeWidth={strokeWidth}
        />
      ))}
    </svg>
  );
}
