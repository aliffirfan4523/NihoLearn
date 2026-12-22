import { cookies } from "next/headers";
import { UserProfileView } from "@/components/profile/UserProfileView";
import { dailyActivity } from "@/lib/activity";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getLevelProgress } from "@/lib/services/level-progress";
import { calculateUserStreakAndStats } from "@/lib/stats-calc";

export const metadata = {
  title: "User Profile | NihoLearn",
  description: "Your study activity and your progress in each JLPT level.",
};

export default async function ProfilePage() {
  const user = await requireUser();
  const [sessions, levels, cookieStore] = await Promise.all([
    prisma.studySession.findMany({ where: { userId: user.id }, orderBy: { date: "desc" } }),
    getLevelProgress(user.id),
    cookies(),
  ]);
  const tzOffset = Number(cookieStore.get("x-timezone-offset")?.value) || 0;

  return (
    <UserProfileView
      user={user}
      levels={levels}
      activity={dailyActivity(sessions, { weeks: 48, tzOffset })}
      stats={calculateUserStreakAndStats(sessions, tzOffset)}
    />
  );
}
