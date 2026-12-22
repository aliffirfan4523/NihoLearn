import Link from "next/link";
import { BigTama } from "@/components/street/BigTama";
import { Pixels } from "@/components/street/Pixels";
import { Button } from "@/components/ui/Button";
import { requireUser } from "@/lib/auth";
import { getReadyCounts } from "@/lib/practice/server";
import { gameArt, type GameArt } from "@/lib/street/scenery";

export const metadata = { title: "Practice | NihoLearn" };

const ready = (count: number, one: string, many = `${one}s`) => (count === 0 ? "None ready yet" : `${count} ${count === 1 ? one : many} ready`);

export default async function PracticePage() {
  const user = await requireUser();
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
    {
      title: "Play",
      character: "遊",
      modes: [{ name: "Falling words", detail: "Catch them before they land", href: "/practice/falling-words" }],
    },
  ];

  return (
    <div className="flex flex-col gap-10">
      <section className="bleed relative -mt-6 overflow-hidden border-b-[3px] border-edge bg-gold px-5 pt-8 pb-9 text-cocoa lg:-mt-11 lg:px-16 lg:pt-12 lg:pb-14">
        <Rays />
        <div className="relative mx-auto flex max-w-[1040px] items-end gap-3">
          <div className="flex min-w-0 flex-1 flex-col items-start gap-4">
            <h1 className="font-sign text-[34px] leading-[1.1] lg:text-[60px]">Practice</h1>
            <p className="text-[17px] leading-snug font-bold lg:text-xl">{counts.mixed > 0 ? "Ten mixed questions, weakest first." : "Ten mixed questions open after your first lesson."}</p>
            <Button variant="start" className="min-h-16 px-8 text-xl" href={counts.mixed > 0 ? "/practice/mixed" : "/lesson"}>{counts.mixed > 0 ? "Start" : "Go to your lesson"}</Button>
          </div>
          <BigTama pose="happy" className="-mr-3 w-[150px] shrink-0 lg:w-[240px]" />
        </div>
      </section>
      <div className="grid gap-x-10 gap-y-12 lg:grid-cols-2">
        {groups.map((group, i) => (
          <section key={group.title} className={`min-w-0 ${group.modes.length > 3 ? "lg:col-span-2" : ""}`}>
            <Awning colour={STALLS[i].awning} />
            <div className="px bg-[#C08A5A] px-3 pt-9 pb-5 lg:px-6">
              <h2 className="px mx-auto mb-5 w-fit bg-white px-5 py-1.5 font-sign text-xl text-cocoa"><span aria-hidden lang="ja" className="mr-2 font-kana font-semibold">{group.character}</span>{group.title}</h2>
              <ul className={`grid grid-cols-2 gap-4 ${group.modes.length > 3 ? "lg:grid-cols-4" : group.modes.length === 3 ? "lg:grid-cols-3" : ""}`}>
                {group.modes.map((mode) => (
                  <li key={mode.href} className={group.modes.length === 1 ? "col-span-2" : "max-lg:last:odd:col-span-2"}>
                    <Link href={mode.href} className="px-key flex h-full flex-col items-center bg-sheet pb-4 text-center">
                      <span className={`flex w-full justify-center border-b-[3px] border-edge py-3 ${STALLS[i].tile}`}><Pixels picture={gameArt(ART[mode.href])} className="w-20" /></span>
                      <span className="px-2 pt-2.5 text-[17px] leading-tight font-black">{mode.name}</span>
                      <span className="px-2 pt-1 text-[15px] leading-snug text-muted">{mode.detail}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

const ART: Record<string, GameArt> = {
  "/practice/everyday": "chat",
  "/practice/particles": "particle",
  "/practice/sentence-scramble": "order",
  "/practice/conjugation": "verbs",
  "/practice/vocabulary": "cards",
  "/practice/vocab-cloze": "gap",
  "/practice/kana-quiz": "quiz",
  "/practice/kana-speed": "speed",
  "/practice/kanji-quiz": "kanji",
  "/practice/kana": "brush",
  "/practice/kanji": "inkstone",
  "/practice/shadowing": "mic",
  "/practice/dictation": "dictation",
  "/practice/listening": "headphones",
  "/practice/falling-words": "falling",
};

const STALLS = [
  { awning: "#FF7F5C", tile: "bg-[#DCCEFC]" },
  { awning: "#A98BEB", tile: "bg-[#FFD98A]" },
  { awning: "#D63A4F", tile: "bg-[#FFC2CF]" },
  { awning: "#4B2A20", tile: "bg-[#FFE3D8]" },
  { awning: "#FFB938", tile: "bg-[#DCCEFC]" },
  { awning: "#7657B8", tile: "bg-[#FFC2CF]" },
];

/** A market stall's striped roof. */
function Awning({ colour }: { colour: string }) {
  return (
    <svg aria-hidden viewBox="0 0 120 12" preserveAspectRatio="none" shapeRendering="crispEdges" className="relative z-10 -mx-1.5 -mb-5 block h-14 w-[calc(100%+12px)]">
      {Array.from({ length: 12 }, (_, i) => (
        <g key={i}>
          <path fill="var(--edge)" d={`M${i * 10} 0h10v11h-1v1h-8v-1h-1z`} />
          <path fill={i % 2 ? "#FFFFFF" : colour} d={`M${i * 10} .7h10v9.6h-1v1h-8v-1h-1z`} />
          <path fill="#2A1C18" fillOpacity=".16" d={`M${i * 10} 7.6h10v2.7h-1v1h-8v-1h-1z`} />
        </g>
      ))}
    </svg>
  );
}

function Rays() {
  return (
    <svg aria-hidden viewBox="-50 -50 100 100" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full">
      {Array.from({ length: 12 }, (_, i) => <path key={i} fill="#FFFFFF" fillOpacity=".28" transform={`translate(28 14) rotate(${i * 30})`} d="M0 0L120 -15V15z" />)}
    </svg>
  );
}
