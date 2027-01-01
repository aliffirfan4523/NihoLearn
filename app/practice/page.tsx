import { DrillBoard, GameCard, MistakesNote, MixedHero, ShiritoriHero, type DrillGroup, type Game } from "@/components/practice/Hub";
import { SegmentedLinks } from "@/components/ui/Segmented";
import { requireUser } from "@/lib/auth";
import { studyLevel } from "@/lib/level";
import { pick, type Query } from "@/lib/practice/links";
import { getMistakes } from "@/lib/practice/mistakes";
import { getReadyCounts } from "@/lib/practice/server";
import { learnerClock } from "@/lib/reviews/server";

export const metadata = { title: "Practice | NihoLearn" };

const ready = (count: number, one: string, many = `${one}s`) => (count === 0 ? "None ready yet" : `${count} ${count === 1 ? one : many} ready`);

const slug = (group: { title: string; short?: string }) => (group.short ?? group.title).toLowerCase();

const GAMES: Game[] = [
  { name: "Teach Tama", detail: "Spot the mistake in Tama's writing", href: "/practice/teach-tama", scene: "teach-tama" },
  { name: "Missing stroke", detail: "Draw the stroke that is gone", href: "/practice/missing-stroke", scene: "missing-stroke" },
  { name: "Shop till", detail: "Hear a price, hand over the money", href: "/practice/shop-till", scene: "shop-till" },
  { name: "Quick reply", detail: "Answer like a friend would", href: "/practice/quick-reply", scene: "quick-reply" },
  { name: "Pairs", detail: "Match letters with sounds, words with meanings", href: "/practice/pairs", scene: "pairs" },
  { name: "Falling words", detail: "Catch them before they land", href: "/practice/falling-words", scene: "falling-words" },
];

export default async function PracticePage({ searchParams }: { searchParams: Promise<{ show?: Query }> }) {
  const user = await requireUser();
  const show = pick((await searchParams).show, ["games", "drills"]);
  const tabs = <SegmentedLinks label="Practice" items={[{ label: "Games", href: "/practice" }, { label: "Drills", href: "/practice?show=drills" }]} current={show === "games" ? "/practice" : "/practice?show=drills"} />;

  const mistakes = (await getMistakes(user.id, await learnerClock())).length;
  const top = (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-4">
      <h1 className="font-sign text-[30px] leading-none lg:text-[44px]">Practice</h1>
      {tabs}
      {mistakes > 0 && <div className="flex max-sm:w-full sm:ml-auto"><MistakesNote count={mistakes} /></div>}
    </div>
  );

  if (show === "games") {
    return (
      <div className="flex flex-col gap-7">
        {top}
        <ShiritoriHero />
        <ul className="grid grid-cols-2 gap-4 lg:grid-cols-3 lg:gap-6">
          {GAMES.map((game) => <GameCard key={game.href} game={game} />)}
        </ul>
        <p className="text-muted">Games with the letters and words you have reached on your path.</p>
      </div>
    );
  }

  const counts = await getReadyCounts(user.id, user.japaneseLevel);
  const groups: (DrillGroup & { short?: string })[] = [
    {
      title: "Talk",
      character: "話",
      awning: "#FF7F5C",
      tile: "bg-[#DCCEFC]",
      drills: [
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
      tile: "bg-[#FFD98A]",
      drills: [
        { name: "Word practice", detail: "N5 to N1, both ways", href: "/practice/vocabulary", art: "cards" },
        { name: "Look up a word", detail: "Type it in English, romaji or Japanese", href: `/${studyLevel(user.japaneseLevel).toLowerCase()}/vocabulary`, art: "quiz" },
        { name: "Draw to look up", detail: "Write a letter or kanji you can't read", href: "/draw", art: "brush" },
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
      tile: "bg-[#FFC2CF]",
      drills: [
        { name: "Kana from memory", detail: ready(counts.kana, "letter"), href: "/practice/kana", art: "brush" },
        { name: "Kanji from memory", detail: ready(counts.kanji, "kanji", "kanji"), href: "/practice/kanji", art: "inkstone" },
      ],
    },
    {
      title: "Letters and kanji",
      short: "Letters",
      character: "字",
      awning: "#D63A4F",
      tile: "bg-[#FFE3D8]",
      drills: [
        { name: "Kana quiz", detail: "Any rows you like", href: "/practice/kana-quiz", art: "quiz" },
        { name: "Word test", detail: "Words from your letters", href: "/practice/word-test", art: "cards" },
        { name: "Kana speed run", detail: "Letters or words, 60 seconds", href: "/practice/kana-speed", art: "speed" },
        { name: "Kanji quiz", detail: "Meaning or reading, N5 to N1", href: "/practice/kanji-quiz", art: "kanji" },
      ],
    },
    {
      title: "Listen",
      character: "聞",
      awning: "#FFB938",
      tile: "bg-[#DCCEFC]",
      drills: [
        { name: "Repeat after me", detail: "Stories and conversations", href: "/practice/shadowing", art: "mic" },
        { name: "Dictation", detail: "Hear it, write it", href: "/practice/dictation", art: "dictation" },
        { name: "Listening quiz", detail: "Words and whole sentences", href: "/practice/listening", art: "headphones" },
      ],
    },
  ];

  return (
    <div className="flex flex-col gap-7">
      {top}
      <MixedHero ready={counts.mixed > 0} />
      <div className="flex flex-col gap-3">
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
      <div className="gap-x-8 lg:columns-2">
        {groups.map(({ short, ...group }) => <DrillBoard key={group.title} {...group} id={slug({ title: group.title, short })} />)}
      </div>
    </div>
  );
}
