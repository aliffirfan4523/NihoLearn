import Link from "next/link";
import { Ja } from "@/components/path/Ja";
import { StageSquare } from "@/components/path/StageSquare";
import { Button } from "@/components/ui/Button";
import { RedCircle } from "@/components/ui/Marks";
import type { StageProgress } from "@/lib/path/progress";
import { PARTS } from "@/lib/path/stages";
import { cn } from "@/lib/utils";

export function PathList({ path }: { path: StageProgress[] }) {
  return PARTS.map((part, i) => {
    const stages = path.filter(({ stage }) => stage.number >= part.from && stage.number <= part.to);
    const done = stages.filter((s) => s.state === "done").length;
    return (
      <section key={part.title} className="flex flex-col gap-5">
        <div>
          <h2 className="text-2xl font-bold">{i + 1}. {part.title}</h2>
          <p className="text-muted">{done === stages.length ? `All ${done} stages done` : `${done} of ${stages.length} stages done`}</p>
        </div>
        <ol className="grid grid-flow-row gap-x-12 md:grid-flow-col md:grid-cols-2 md:grid-rows-4">
          {stages.map((s, at) => <StageItem key={s.stage.number} progress={s} last={at === stages.length - 1} endsColumn={at === 3} />)}
        </ol>
      </section>
    );
  });
}

function StageItem({ progress: { stage, state, lessons }, last, endsColumn }: { progress: StageProgress; last: boolean; endsColumn: boolean }) {
  const next = lessons.find((lesson) => !lesson.done);
  return (
    <li className="relative flex gap-4 pb-5">
      {!last && <span aria-hidden className={cn("absolute top-14 bottom-0 left-[27px] border-l-2 border-dashed border-line", endsColumn && "md:hidden")} />}
      <StageSquare character={stage.character} state={state} />
      <div className="min-w-0 flex-1">
        <Link href={`/path/${stage.number}`} className="group block min-h-14">
          <span className="flex items-center gap-2">
            <h3 className="text-[19px] leading-snug font-bold group-hover:underline group-hover:underline-offset-4">
              <span className="sr-only">Stage {stage.number}: </span><Ja>{stage.title}</Ja>
            </h3>
            {state === "done" && <RedCircle label="Done" />}
          </span>
          <span className="block text-[15px] leading-snug text-muted"><Ja>{stage.goal}</Ja></span>
        </Link>
        {state === "current" && (
          <div className="mt-3 flex flex-col gap-3 rounded-md bg-tint p-4">
            <p>
              <strong>{lessons.filter((l) => l.done).length} of {lessons.length} lessons done</strong>
              <span className="block text-[15px]">Next: {next ? <Ja>{next.title}</Ja> : "the stage check"}</span>
            </p>
            <Button variant="start" full href={next?.href ?? `/path/${stage.number}/check`}>{next ? "Continue" : "Take the check"}</Button>
          </div>
        )}
      </div>
    </li>
  );
}
