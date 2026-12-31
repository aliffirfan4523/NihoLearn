import { KanaSpeedRun } from "@/components/practice/KanaSpeedRun";
import { PracticeFrame } from "@/components/practice/PracticeFrame";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { kanaToRomaji } from "@/lib/japanese-utils";
import { getStatusLookup } from "@/lib/learn/server";
import { wordsWith } from "@/lib/learn/ways";
import { getKanaWords, getReadableKana } from "@/lib/learn/ways-server";
import { pick, type Query } from "@/lib/practice/links";

export const metadata = { title: "Kana speed run | NihoLearn" };

export default async function KanaSpeedPage({ searchParams }: { searchParams: Promise<{ pick?: Query }> }) {
  const user = await requireUser();
  const [kana, statusOf, { reached }, words] = await Promise.all([
    prisma.kana.findMany({ orderBy: { id: "asc" } }),
    getStatusLookup(user.id, "kana"),
    getReadableKana(user),
    getKanaWords(),
  ]);
  return (
    <PracticeFrame art="speed" title="Kana speed run" intro="Type the sound of as many letters or words as you can in 60 seconds.">
      <KanaSpeedRun
        startWith={pick((await searchParams).pick, ["letters", "words"]) === "words" ? "words" : undefined}
        words={wordsWith(reached, reached, words, 5).map((w) => ({ character: w.reading, romaji: kanaToRomaji(w.reading), type: "word", started: true, meaning: w.meaning }))}
        kana={kana.map(({ id, character, romaji, type }) => ({ character, romaji, type, started: statusOf(id) !== "new" }))}
      />
    </PracticeFrame>
  );
}
