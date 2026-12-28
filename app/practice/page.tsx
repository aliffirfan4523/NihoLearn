import { GoldBand, Stall, type Mode } from "@/components/practice/Stall";
import { Button } from "@/components/ui/Button";
import { SegmentedLinks } from "@/components/ui/Segmented";
import { requireUser } from "@/lib/auth";
import { studyLevel } from "@/lib/level";
import { pick, type Query } from "@/lib/practice/links";
import { getMistakes } from "@/lib/practice/mistakes";
import { getReadyCounts } from "@/lib/practice/server";
import { plural } from "@/lib/reviews/copy";
import { learnerClock } from "@/lib/reviews/server";

export const metadata = { title: "Practice | NihoLearn" };

const ready = (count: number, one: string, many = `${one}s`) => (count === 0 ? "None ready yet" : `${count} ${count === 1 ? one : many} ready`);

const slug = (group: { title: string; short?: string }) => (group.short ?? group.title).toLowerCase();

const GAMES: Mode[] = [
  { name: "Teach Tama", detail: "Spot the mistake in Tama's writing", href: "/practice/teach-tama", art: "brush" },
  { name: "Missing stroke", detail: "Draw the stroke that is gone", href: "/practice/missing-stroke", art: "missing" },
  { name: "Shop till", detail: "Hear a price, hand over the money", href: "/practice/shop-till", art: "till" },
  { name: "Quick reply", detail: "Answer like a friend would", href: "/practice/quick-reply", art: "chat" },
  { name: "Pairs", detail: "Match letters with sounds, words with meanings", href: "/practice/pairs", art: "pairs" },
  { name: "Falling words", detail: "Catch them before they land", href: "/practice/falling-words", art: "falling" },
];

export default async function PracticePage({ searchParams }: { searchParams: Promise<{ show?: Query }> }) {
  const user = await requireUser();
  const show = pick((await searchParams).show, ["games", "drills"]);
  const heading = <h1 className="font-sign text-[34px] leading-[1.1] lg:text-[60px]">Practice</h1>;
  const tabs = <SegmentedLinks label="Practice" items={[{ label: "Games", href: "/practice" }, { label: "Drills", href: "/practice?show=drills" }]} current={show === "games" ? "/practice" : "/practice?show=drills"} />;

  const mistakes = (await getMistakes(user.id, await learnerClock())).length;
  const fix = mistakes > 0 && (
    <section className="px flex flex-wrap items-center justify-between gap-3 bg-pink p-4">
      <p className="font-bold">{plural(mistakes, "mistake")} to put right.</p>
      <Button variant="second" href="/practice/mistakes">My mistakes</Button>
    </section>
  );

  if (show === "games") {
    return (
      <div className="flex flex-col gap-10">
        <GoldBand title={heading} text="Play shiritori with Tama. Start with the letter Tama's word ends on.">
          <Button variant="start" className="min-h-16 px-8 text-xl" href="/practice/shiritori">Play shiritori</Button>
        </GoldBand>
        <div className="flex flex-col gap-3">
          {tabs}
          <p>Games with the letters and words you have reached on your path.</p>
        </div>
        {fix}
        <Stall title="Games" character="遊" awning="#FF7F5C" modes={GAMES} />
      </div>
    );
  }

  const counts = await getReadyCounts(user.id, user.japaneseLevel);
  const groups: { title: string; short?: string; character: string; awning: string; modes: Mode[] }[] = [
    {
      title: "Talk",
      character: "話",
      awning: "#FF7F5C",
      modes: [
        { name: "Everyday Japanese", detail: "How people really say it", href: "/practice/everyday", art: "chat" },
        { name: "N5 grammar", detail: "Fill the gap in 15 points", href: "/practice/grammar", art: "particle" },
        { name: "Particles", detail: "は, が, を, に, で and more", href: "/practice/particles", art: "particle" },
        { name: "Sentence order", detail: "Build it from pieces", href: "/practice/sentence-scramble", art: "order" },
        { name: "Verb forms", detail: "～てる, ～ちゃった, ～なきゃ and more", href: "/practice/conjugation", art: "verbs" },
      ],
    },
    {
      title: "Words",
      character: "語",
      awning: "#A98BEB",
      modes: [
        { name: "Word practice", detail: "N5 to N1, both ways", href: "/practice/vocabulary", art: "cards" },
        { name: "Look up a word", detail: "Type it in English, romaji or Japanese", href: `/${studyLevel(user.japaneseLevel).toLowerCase()}/vocabulary`, art: "quiz" },
        { name: "Fill in the word", detail: studyLevel(user.japaneseLevel), href: "/practice/vocab-cloze", art: "gap" },
        { name: "Numbers and time", detail: "Prices, clocks, dates and counting", href: "/practice/numbers", art: "till" },
        { name: "Read your own text", detail: "Paste Japanese, tap any word", href: "/read", art: "gap" },
        { name: "Your word lists", detail: "Make your own and practise them", href: "/words", art: "cards" },
      ],
    },
    {
      title: "Write",
      character: "書",
      awning: "#4B2A20",
      modes: [
        { name: "Kana from memory", detail: ready(counts.kana, "letter"), href: "/practice/kana", art: "brush" },
        { name: "Kanji from memory", detail: ready(counts.kanji, "kanji", "kanji"), href: "/practice/kanji", art: "inkstone" },
      ],
    },
    {
      title: "Letters and kanji",
      short: "Letters",
      character: "字",
      awning: "#D63A4F",
      modes: [
        { name: "Kana quiz", detail: "Any rows you like", href: "/practice/kana-quiz", art: "quiz" },
        { name: "Kana speed run", detail: "60 seconds", href: "/practice/kana-speed", art: "speed" },
        { name: "Kanji quiz", detail: "Meaning or reading, N5 to N1", href: "/practice/kanji-quiz", art: "kanji" },
      ],
    },
    {
      title: "Listen",
      character: "聞",
      awning: "#FFB938",
      modes: [
        { name: "Repeat after me", detail: "Stories and conversations", href: "/practice/shadowing", art: "mic" },
        { name: "Dictation", detail: "Hear it, write it", href: "/practice/dictation", art: "dictation" },
        { name: "Listening quiz", detail: "Words and whole sentences", href: "/practice/listening", art: "headphones" },
      ],
    },
  ];

  return (
    <div className="flex flex-col gap-10">
      <GoldBand title={heading} text={counts.mixed > 0 ? "Ten mixed questions, weakest first." : "Ten mixed questions open after your first lesson."}>
        <Button variant="start" className="min-h-16 px-8 text-xl" href={counts.mixed > 0 ? "/practice/mixed" : "/lesson"}>{counts.mixed > 0 ? "Start" : "Go to your lesson"}</Button>
      </GoldBand>
      <div className="flex flex-col gap-3">
        {tabs}
        <p>Extra time, any time. A right answer here never delays your next review.</p>
        {/* The stalls run well past a phone screen, so each can be jumped to. */}
        <nav aria-label="Jump to" className="flex flex-wrap gap-3 pt-1">
          {groups.map((group) => (
            <a key={group.title} href={`#${slug(group)}`} className="px-key flex min-h-11 items-center gap-2 bg-sheet px-3 font-black">
              <span aria-hidden className="size-3 border-2 border-edge" style={{ background: group.awning }} />
              {group.short ?? group.title}
            </a>
          ))}
        </nav>
      </div>
      {fix}
      <div className="grid gap-x-10 gap-y-12 lg:grid-cols-2">
        {groups.map((group, i) => <Stall key={group.title} {...group} id={slug(group)} tile={i} />)}
      </div>
    </div>
  );
}
