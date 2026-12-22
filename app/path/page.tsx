import { LevelTabs } from "@/components/learn/LevelTabs";
import { Ja } from "@/components/path/Ja";
import { TownRoad } from "@/components/path/TownRoad";
import { PageHeading } from "@/components/ui/PageHeading";
import { requireUser } from "@/lib/auth";
import { currentStage } from "@/lib/path/progress";
import { loadPath } from "@/lib/path/server";

export const metadata = { title: "Your path | NihoLearn" };

export default async function PathPage() {
  const user = await requireUser();
  const path = await loadPath(user);
  const current = currentStage(path);
  return (
    <div className="flex flex-col gap-7">
      <PageHeading place="station" intro={current ? <>Stage {current.stage.number} of {path.length}. <Ja>{current.stage.title}</Ja> is next.</> : "You have finished every stage. Your daily lesson carries on with more words."}>
        Your path
      </PageHeading>
      <LevelTabs current="/path" />
      <div className="-mb-32 lg:-mb-14"><TownRoad path={path} /></div>
    </div>
  );
}
