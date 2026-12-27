import Image from "next/image";
import Link from "next/link";
import { TryTracing } from "@/components/landing/TryTracing";
import { Logo } from "@/components/layout/Logo";
import { BigTama } from "@/components/street/BigTama";
import { MovementNote } from "@/components/street/MovementNote";
import { TownPicture } from "@/components/street/TownPicture";
import { Button } from "@/components/ui/Button";
import { KanaSquare } from "@/components/ui/KanaSquare";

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
    <div className="flex min-h-dvh flex-col overflow-x-hidden bg-paper text-ink">
      <main>
        <section className="relative border-b-[3px] border-edge">
          <TownPicture tama={false} className="absolute inset-0 size-full" />
          <header className="relative flex items-center justify-between px-5 py-5 md:px-[6vw] md:py-8">
            <span className="px bg-white px-3 py-1.5 text-cocoa"><Logo /></span>
            <Button href="/login" variant="second" className="min-h-12 px-4">Log in</Button>
          </header>
          <div className="relative mx-auto grid max-w-[1240px] gap-8 px-5 pt-4 pb-24 md:grid-cols-[1fr_minmax(0,420px)] md:gap-14 md:px-[4vw] md:pt-8 md:pb-40">
            <div className="flex flex-col items-start gap-5 md:pt-6">
              <h1 className="px bg-white px-5 py-4 font-sign text-[28px] leading-[1.15] text-cocoa min-[380px]:text-[31px] md:px-7 md:py-6 md:text-[40px] lg:text-[50px] xl:text-[58px]">
                <span className="block">Write Japanese.</span> <span className="block">Build your street.</span>
              </h1>
              <p className="px max-w-[32em] bg-sheet px-5 py-3.5 text-[17px] leading-relaxed md:text-xl">
                Write a row of letters from memory and its shop in your town gets its colours. Trace this one: NihoLearn
                checks each stroke and tells you what to fix.
              </p>
              {/* On a phone this waits until after the tracing square, which is what a first visitor came to try. */}
              <Button href="/whats-new" variant="second" className="min-h-12 px-4 max-md:hidden">
                What&apos;s new in NihoLearn
              </Button>
            </div>
            <div className="px bg-sheet p-4 md:p-5"><TryTracing /></div>
            <Button href="/whats-new" variant="second" className="min-h-12 justify-self-start px-4 md:hidden">
              What&apos;s new in NihoLearn
            </Button>
          </div>
        </section>

        <MovementNote className="mx-5 my-6 max-w-[1100px] md:mx-[6vw] xl:mx-auto" />

        <section aria-label="How it works" className="border-b-[3px] border-edge bg-gold px-5 py-12 text-cocoa md:px-[6vw] md:py-20">
          <ol className="mx-auto grid max-w-[1100px] gap-9 md:grid-cols-3 md:gap-12">
            {STEPS.map(({ title, text, drawn }) => (
              <li key={title} className="flex items-center gap-5 md:flex-col md:items-start">
                <KanaSquare character="あ" label="" upTo={drawn} animate={drawn === 3} className="w-28 shrink-0 md:w-48" />
                <div className="flex flex-col gap-1.5">
                  <h2 className="font-sign text-[22px] leading-tight md:text-[28px]">{title}</h2>
                  <p className="text-[17px] leading-relaxed font-bold">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="border-b-[3px] border-edge" style={{ background: "var(--ground-1)" }}>
          <div className="mx-auto grid max-w-[1100px] items-center gap-9 px-5 pt-12 pb-10 md:grid-cols-2 md:gap-14 md:pt-20">
            <div className="flex flex-col items-start gap-4">
              <h2 className="font-sign text-[28px] leading-[1.12] md:text-[42px]">Your first lesson is five letters</h2>
              <p className="text-[17px] leading-relaxed">
                They open your first house. Then come the rest of the kana, short stories you can already read, and JLPT
                N5 kanji, words and grammar.
              </p>
              <div className="flex items-end gap-2">
                <Button href="/signup" variant="start" className="min-h-16 px-7 text-xl">Create a free account</Button>
                <BigTama className="-mb-1 w-[104px] shrink-0 max-[380px]:hidden md:w-[140px]" />
              </div>
            </div>
            <div className="grid grid-cols-5 gap-3 md:gap-4">
              {FIRST_LETTERS.map(([character, romaji]) => (
                <div key={character} className="flex flex-col items-center gap-2">
                  <KanaSquare character={character} weight={7} />
                  <span className="font-bold">{romaji}</span>
                </div>
              ))}
            </div>
          </div>
          <figure className="mx-auto flex max-w-[1100px] flex-col gap-3 px-5 pb-12 md:pb-20">
            <Image
              src="/landing/town.png"
              width={1200}
              height={630}
              sizes="(min-width: 1140px) 1100px, 100vw"
              alt="The town seen from above: a sushi shop in colour between shops that are still grey."
              className="px h-auto w-full [image-rendering:pixelated] max-sm:aspect-[4/3] max-sm:object-cover max-sm:object-left"
            />
            <figcaption className="px self-start bg-sheet px-4 py-2.5 leading-relaxed">
              Your town. The sushi shop has its colours because さしすせそ are written; the others are waiting.
            </figcaption>
          </figure>
        </section>
      </main>

      <footer className="mt-auto bg-cocoa px-5 py-7 text-sm leading-relaxed text-on-cocoa md:px-[6vw]">
        <p>
          Stroke data from{" "}
          <a href="https://kanjivg.tagaini.net" className="underline">
            KanjiVG
          </a>{" "}
          by Ulrich Apel,{" "}
          <a href="https://creativecommons.org/licenses/by-sa/3.0/" className="underline">
            CC BY-SA 3.0
          </a>
          . <Link href="/suggest" className="underline">Suggest something</Link>,{" "}
          <Link href="/whats-new" className="underline">What&apos;s new</Link>,{" "}
          <Link href="/privacy" className="underline">privacy</Link> and{" "}
          <Link href="/terms" className="underline">terms</Link>.
        </p>
      </footer>
    </div>
  );
}
