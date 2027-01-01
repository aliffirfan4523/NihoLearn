import Link from "next/link";
import { LevelTabs } from "@/components/learn/LevelTabs";
import { Ja } from "@/components/path/Ja";
import { TownRoad } from "@/components/path/TownRoad";
import { SongStoriesLink } from "@/components/stories/SongStoriesLink";
import { Button } from "@/components/ui/Button";
import { RedCircle } from "@/components/ui/Marks";
import { PageHeading } from "@/components/ui/PageHeading";
import { requireUser } from "@/lib/auth";
import { currentStage } from "@/lib/path/progress";
import { loadPath } from "@/lib/path/server";

export const metadata = { title: "Your path | NihoLearn" };

type Props = { searchParams: Promise<{ show?: string | string[] }> };

export default async function PathPage({ searchParams }: Props) {
  const user = await requireUser();
  const showAll = (await searchParams).show === "all";
  const path = await loadPath(user);
  const current = currentStage(path);
  // Finished stages fold away, so the one being studied is always near the top.
  const finished = current ? path.indexOf(current) : 0;
  const next = current?.lessons.find((lesson) => !lesson.done);
  return (
    <div className="flex flex-col gap-7">
      <PageHeading place="station" intro={current ? <>Stage {current.stage.number} of {path.length}. <Ja>{current.stage.title}</Ja> is next.</> : "You have finished every stage. Your daily lesson carries on with more words."}>
        Your path
      </PageHeading>
      <LevelTabs current="/path" />
      {current && (
        <Button ahead variant="start" className="self-start" href={next?.href ?? `/path/${current.stage.number}/check`}>
          {next ? <span>Continue: <Ja>{next.title}</Ja></span> : "Take the check"}
        </Button>
      )}
      <SongStoriesLink />
      {finished > 0 && (
        <Link
          href={showAll ? "/path" : "/path?show=all"}
          scroll={false}
          className="px-key flex min-h-14 max-w-[640px] items-center gap-3 bg-sheet px-4 pt-2 pb-3.5 font-bold"
        >
          <RedCircle label="" className="size-6 shrink-0" />
          <span className="flex-1">{finished} {finished === 1 ? "stage" : "stages"} done</span>
          <span className="text-main underline underline-offset-4">{showAll ? "Hide" : "Show"}<span className="sr-only"> finished stages</span></span>
        </Link>
      )}
      <div className="-mb-32 lg:-mb-14"><TownRoad path={path} from={showAll ? 1 : finished + 1} at={current?.stage.number} /></div>
    </div>
  );
}
