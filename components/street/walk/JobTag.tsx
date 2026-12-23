"use client";

import { useState } from "react";
import type { Job } from "@/components/street/walk/jobs";
import { Unseen, useUnseen } from "@/components/street/walk/listening";
import { SoundButton } from "@/components/ui/SoundButton";
import { askFor, findThing, PEOPLE } from "@/lib/street/people";

/** What Tama is out for, in the corner of the screen until it is done. */
export function JobTag({ job, friend, stop }: { job: Job; /** Asks casually. */ friend: boolean; stop: () => void }) {
  const [hint, setHint] = useState(false);
  const { thing, place } = findThing(job.word)!;
  const person = PEOPLE.find((p) => p.id === job.who)!;
  const { hidden, show, noSound } = useUnseen(false);
  const said = askFor(thing, friend).spoken;
  return (
    <section data-job aria-label="Your job" className="walk-job px absolute top-3 left-3 flex flex-col bg-sheet px-3 pt-2 pb-2.5 select-text lg:top-5 lg:left-5">
      <div className="flex items-center gap-2.5">
        <SoundButton small speaker={job.who} text={said} label={`Hear ${person.name} again`} />
        {hidden ? <Unseen who={job.who} text={said} show={show} noSound={noSound} /> : <p lang="ja" className="font-kana text-[26px] leading-none font-semibold">{job.word}</p>}
      </div>
      <div>
        <p role="status" className="text-[15px] leading-snug font-bold">
          {job.carrying ? `Take it to ${person.name}.` : `It is in ${place}.`}
          {hint && <span className="block font-normal">{`It means ${thing.meaning}.`}</span>}
        </p>
        <p className="-mb-1.5 flex gap-4 text-[15px]">
          {!hint && <button type="button" onClick={() => setHint(true)} className="min-h-11 min-w-9 text-left font-bold text-main underline underline-offset-4">Hint</button>}
          <button type="button" onClick={stop} className="min-h-11 text-left font-bold text-main underline underline-offset-4">Drop<span className="sr-only"> this job</span></button>
        </p>
      </div>
    </section>
  );
}
