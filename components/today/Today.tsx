import { cookies } from "next/headers";
import type { AuthedUser } from "@/lib/auth";
import { MainDashboardView } from "@/components/dashboard/MainDashboardView";
import { dailyActivity } from "@/lib/activity";
import { calculateUserStreakAndStats } from "@/lib/stats-calc";
import { BASIC_ROWS, COMBO_ROWS, DAKUTEN_ROWS, kanaByGroup } from "@/lib/kana-groups";
import { getDashboardData } from "@/lib/services/dashboard-data";

// The signed-in home page.
export async function Today({ user }: { user: AuthedUser }) {
  const [{ masteredKanaIds, allKana, allSessions, jlpt }, cookieStore] = await Promise.all([
    getDashboardData(user.id),
    cookies(),
  ]);
  const tzOffset = Number(cookieStore.get("x-timezone-offset")?.value) || 0;

  const mastered = new Set(masteredKanaIds);
  const percent = (kana: typeof allKana) =>
    kana.length === 0
      ? 0
      : Math.round((kana.filter((k) => mastered.has(k.id)).length / kana.length) * 100);

  return (
    <MainDashboardView
      user={user}
      activity={dailyActivity(allSessions, { weeks: 24, tzOffset })}
      stats={{
        ...calculateUserStreakAndStats(allSessions, tzOffset),
        jlpt,
        kanaPercent: {
          hiragana: percent(allKana.filter((k) => k.type === "hiragana")),
          katakana: percent(allKana.filter((k) => k.type === "katakana")),
          basic: percent(kanaByGroup(allKana, "hiragana", BASIC_ROWS)),
          dakuten: percent(kanaByGroup(allKana, "hiragana", DAKUTEN_ROWS)),
          combinations: percent(kanaByGroup(allKana, "hiragana", COMBO_ROWS)),
        },
      }}
    />
  );
}
