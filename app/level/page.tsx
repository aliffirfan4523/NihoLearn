import { Logo } from "@/components/layout/Logo";
import { LevelChoice } from "@/components/level/LevelChoice";
import { LevelTestRound } from "@/components/level/LevelTestRound";
import { requireUser } from "@/lib/auth";
import { LEVELS, passedLevel } from "@/lib/level";
import { loadLevelTest } from "@/lib/level-server";

export const metadata = { title: "Your level | NihoLearn" };

export default async function LevelPage({ searchParams }: { searchParams: Promise<{ test?: string }> }) {
  const user = await requireUser();
  const { test } = await searchParams;
  const target = LEVELS.find((l) => l === test);
  return (
    <main className="mx-auto flex min-h-dvh max-w-[620px] flex-col gap-[18px] bg-paper px-5 pt-4 pb-3 text-ink md:px-10 md:py-14">
      <Logo />
      {target
        ? <LevelTestRound key={target} target={target} test={await loadLevelTest(target)} userId={user.id} />
        : <LevelChoice passed={passedLevel(user.japaneseLevel)} />}
    </main>
  );
}
