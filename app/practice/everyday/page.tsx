import { PracticeFrame } from "@/components/practice/PracticeFrame";
import { Round } from "@/components/practice/Round";
import { SegmentedLinks } from "@/components/ui/Segmented";
import { requireUser } from "@/lib/auth";
import { EVERYDAY_GROUPS, everydayPoints, type EverydayGroup } from "@/lib/everyday/points";
import { everydayRound } from "@/lib/practice/grammar";
import { pick, type Query } from "@/lib/practice/links";
import { ROUND } from "@/lib/practice/server";

export const metadata = { title: "Everyday Japanese practice | NihoLearn" };

const GROUPS = ["all", ...(Object.keys(EVERYDAY_GROUPS) as EverydayGroup[])] as const;
const link = (group: string) => `/practice/everyday?group=${group}`;

export default async function EverydayPracticePage({ searchParams }: { searchParams: Promise<{ group?: Query }> }) {
  const user = await requireUser();
  const group = pick((await searchParams).group, GROUPS);
  const points = everydayPoints.filter((point) => group === "all" || point.group === group);

  return (
    <PracticeFrame art="chat" title="Everyday Japanese" intro="Finish the line the way a friend would say it." back={{ href: "/everyday", label: "All the points" }}>
      <SegmentedLinks
        label="Which points"
        items={GROUPS.map((g) => ({ label: g === "all" ? "All" : EVERYDAY_GROUPS[g], href: link(g) }))}
        current={link(group)}
      />
      <Round key={crypto.randomUUID()} steps={everydayRound(points, ROUND)} userId={user.id} activity="everyday" />
    </PracticeFrame>
  );
}
