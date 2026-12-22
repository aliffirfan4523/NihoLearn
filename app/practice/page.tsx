import Link from "next/link";
import { Tama } from "@/components/street/Tama";
import { Button } from "@/components/ui/Button";
import { PageHeading } from "@/components/ui/PageHeading";
import { SegmentedLinks } from "@/components/ui/Segmented";
import { requireUser } from "@/lib/auth";
import { pick, type Query } from "@/lib/practice/links";
import { getReadyCounts } from "@/lib/practice/server";

export const metadata = { title: "Practice | NihoLearn" };

const ready = (count: number, one: string, many = `${one}s`) => (count === 0 ? "None ready yet" : `${count} ${count === 1 ? one : many} ready`);

const GAMES = [
  { name: "Missing stroke", character: "画", detail: "Draw the stroke that is gone", href: "/practice/missing-stroke" },
  { name: "Shop till", character: "円", detail: "Hear a price, hand over the money", href: "/practice/shop-till" },
  { name: "Quick reply", character: "返", detail: "Answer like a friend would", href: "/practice/quick-reply" },
  { name: "Pairs", character: "対", detail: "Match letters with sounds, words with meanings", href: "/practice/pairs" },
  { name: "Falling words", character: "落", detail: "Catch them before they land", href: "/practice/falling-words" },
];

export default async function PracticePage({ searchParams }: { searchParams: Promise<{ show?: Query }> }) {
  const user = await requireUser();
  const show = pick((await searchParams).show, ["games", "drills"]);
  const heading = (
    <PageHeading intro={show === "games" ? "Games with the letters and words you have reached on your path." : "Extra time, any time. A right answer here never delays your next review."}>
      Practice
    </PageHeading>
  );
  const tabs = <SegmentedLinks label="Practice" items={[{ label: "Games", href: "/practice" }, { label: "Drills", href: "/practice?show=drills" }]} current={show === "games" ? "/practice" : "/practice?show=drills"} />;
  if (show === "games") {
    return (
      <div className="flex flex-col gap-7">
        {heading}
        {tabs}
        <section className="flex max-w-[640px] items-center gap-5 rounded-md bg-tint p-5">
          <div className="w-20 shrink-0"><Tama decorative /></div>
          <div className="flex flex-1 flex-col gap-3">
            <div>
              <h2 className="text-xl font-bold">Shiritori with Tama</h2>
              <p>Start with the letter Tama&apos;s word ends on.</p>
            </div>
            <Button full href="/practice/shiritori">Play</Button>
          </div>
        </section>
        <ul className="max-w-[640px] border-b-[1.5px] border-line">
          {GAMES.map((game) => (
            <li key={game.href} className="border-t-[1.5px] border-line">
              <Link href={game.href} className="flex min-h-[84px] items-center gap-4 py-3 transition hover:bg-tint">
                <span aria-hidden lang="ja" className="flex size-14 shrink-0 items-center justify-center bg-cocoa font-kana text-3xl font-semibold text-on-cocoa">{game.character}</span>
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="text-lg leading-snug font-bold">{game.name}</span>
                  <span className="text-[15px] text-muted">{game.detail}</span>
                </span>
                <span className="shrink-0 font-bold text-main underline underline-offset-4">Play</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    );
  }
  const counts = await getReadyCounts(user.id);
  const groups = [
    {
      title: "Talk",
      character: "話",
      modes: [
        { name: "Everyday Japanese", detail: "How people really say it", href: "/practice/everyday" },
        { name: "Particles", detail: "は, が, を, に, で and more", href: "/practice/particles" },
        { name: "Sentence order", detail: "Build it from pieces", href: "/practice/sentence-scramble" },
        { name: "Verb forms", detail: "～てる, ～ちゃった, ～なきゃ and more", href: "/practice/conjugation" },
      ],
    },
    {
      title: "Words",
      character: "語",
      modes: [
        { name: "Word practice", detail: "N5 to N1, both ways", href: "/practice/vocabulary" },
        { name: "Fill in the word", detail: "N5", href: "/practice/vocab-cloze" },
      ],
    },
    {
      title: "Letters and kanji",
      character: "字",
      modes: [
        { name: "Kana quiz", detail: "Any rows you like", href: "/practice/kana-quiz" },
        { name: "Kana speed run", detail: "60 seconds", href: "/practice/kana-speed" },
        { name: "Kanji quiz", detail: "Meaning or reading, N5 to N1", href: "/practice/kanji-quiz" },
      ],
    },
    {
      title: "Write",
      character: "書",
      modes: [
        { name: "Kana from memory", detail: ready(counts.kana, "letter"), href: "/practice/kana" },
        { name: "Kanji from memory", detail: ready(counts.kanji, "kanji", "kanji"), href: "/practice/kanji" },
      ],
    },
    {
      title: "Listen",
      character: "聞",
      modes: [
        { name: "Repeat after me", detail: "Stories and conversations", href: "/practice/shadowing" },
        { name: "Dictation", detail: "Hear it, write it", href: "/practice/dictation" },
        { name: "Listening quiz", detail: "N5 words", href: "/practice/listening" },
      ],
    },
  ];

  return (
    <div className="flex flex-col gap-7">
      {heading}
      {tabs}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-md bg-start p-5 text-on-start sm:px-8 sm:py-7">
        <div className="flex-[1_1_260px]">
          <h2 className="text-[26px] leading-tight font-bold">Ten mixed questions</h2>
          <p className="mt-1 text-[17px]">{counts.mixed > 0 ? "From what you have learned, weakest first." : "They open after your first lesson."}</p>
        </div>
        <Link
          href={counts.mixed > 0 ? "/practice/mixed" : "/lesson"}
          className="inline-flex min-h-13 w-full items-center justify-center rounded-[10px] bg-cocoa px-7 text-[17px] font-bold text-on-cocoa transition hover:opacity-90 sm:w-auto"
        >
          {counts.mixed > 0 ? "Start" : "Go to your lesson"}
        </Link>
      </section>
      <div className="grid gap-9 md:grid-cols-2 xl:grid-cols-3">
        {groups.map((group) => (
          <section key={group.title} className="min-w-0">
            <div className="flex items-center gap-3.5 pb-3.5">
              <span aria-hidden lang="ja" className="flex size-14 items-center justify-center bg-main font-kana text-3xl font-semibold text-on-main">
                {group.character}
              </span>
              <h2 className="text-2xl font-bold">{group.title}</h2>
            </div>
            <ul>
              {group.modes.map((mode) => (
                <li key={mode.href} className="border-t-[1.5px] border-line">
                  <Link href={mode.href} className="flex min-h-[68px] items-center justify-between gap-4 py-2.5 transition hover:bg-tint">
                    <span className="flex flex-col gap-0.5">
                      <span className="text-lg leading-snug font-bold">{mode.name}</span>
                      <span className="text-[15px] text-muted">{mode.detail}</span>
                    </span>
                    <span className="shrink-0 font-bold text-main underline underline-offset-4">Start</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
