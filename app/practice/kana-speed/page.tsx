import { KanaSpeedRun } from "@/components/practice/KanaSpeedRun";
import { PracticeFrame } from "@/components/practice/PracticeFrame";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getStatusLookup } from "@/lib/learn/server";

export const metadata = { title: "Kana speed run | NihoLearn" };

export default async function KanaSpeedPage() {
  const user = await requireUser();
  const [kana, statusOf] = await Promise.all([prisma.kana.findMany({ orderBy: { id: "asc" } }), getStatusLookup(user.id, "kana")]);
  return (
    <PracticeFrame art="speed" title="Kana speed run" intro="Type the sound of as many letters as you can in 60 seconds.">
      <KanaSpeedRun
        kana={kana.map(({ id, character, romaji, type }) => ({ character, romaji, type, started: statusOf(id) !== "new" }))}
      />
    </PracticeFrame>
  );
}
