"use client";

import { useMemo, useState } from "react";
import { Conversation } from "@/components/street/walk/Conversation";
import { Hearts } from "@/components/street/walk/Reward";
import { Spoken, TalkPanel } from "@/components/street/walk/TalkPanel";
import type { LookId } from "@/lib/street/people-art";
import type { TalkLine } from "@/lib/street/neighbours";
import { heardTalk, pointsOf, levelOf, type Gain, type Level, type Talked, type TownSave } from "@/lib/street/save";
import { talksOf } from "@/lib/street/talks/read";
import { askTopic } from "@/lib/street/townsfolk";
import { cn } from "@/lib/utils";

export interface TalkMenuProps {
  who: LookId;
  name: string;
  /** How they speak. */
  manner?: { rough?: boolean; formal?: boolean };
  /** What they start with, for those who have a talk or a game of their own. */
  first?: { title: string; lines: TalkLine[]; href?: string };
  save: TownSave;
  /** What they say about the sky just now, for those who stand out in it. */
  weather?: TalkLine[];
  /** The talk about nice weather would be wrong just now. */
  stale?: boolean;
  activity: string;
  wrongText?: string;
  askCountry?: (id: string) => void;
  finish: (talk: Talked) => Gain;
  close: () => void;
}

const TOPIC = "px-key flex h-full min-h-12 w-full flex-col items-start justify-center px-3 pt-1 pb-2.5 text-left leading-tight";

/** Something they only tell better friends. */
const Locked = ({ title, level }: { title: string; level: Level }) => (
  <li>
    <button type="button" disabled className={`${TOPIC} bg-tint text-muted`}>
      <span className="text-[17px] font-bold">{title}</span>
      <span className="inline-flex items-center gap-1.5 text-[14px]">When you have <Hearts level={level} className="h-3" /></span>
    </button>
  </li>
);

/** What to talk about with someone. Better friends have more to say; a stranger starts with their first talk at once. */
export function TalkMenu({ who, name, manner, first, save, weather, stale, activity, wrongText, askCountry, finish, close }: TalkMenuProps) {
  const level = levelOf(save, who);
  const friend = level >= 2;
  const others = useMemo(() => talksOf(who), [who]);
  const topics = [
    ...(first ? [{ id: friend ? "first-friend" : "first", title: first.title, from: 0 as Level, lines: first.lines, href: first.href }] : []),
    ...others.filter(({ from, id }) => from >= 2 === friend && !(stale && id === "the-weather")).map((talk) => ({ ...talk, href: undefined })),
    // Last, so that someone new still starts with their own first talk.
    ...(weather ? [{ id: "outside", title: "Outside right now", from: 0 as Level, lines: weather, href: undefined }] : []),
  ];
  const ready = topics.filter(({ from }) => from <= level);
  const [talk, setTalk] = useState<(typeof topics)[number] | null>(() => (ready.length === 1 || askCountry || (pointsOf(save, who) === 0 && !topics.some(({ id }) => heardTalk(save, who, id))) ? ready[0] : null));

  if (talk) {
    return (
      <TalkPanel
        key={talk.id}
        who={who}
        name={name}
        talk={talk.lines}
        activity={activity}
        wrongText={wrongText}
        askCountry={askCountry}
        finish={(right, all) => finish({ right, all, topic: talk.id })}
        href={talk.href}
        more={ready.length > 1 ? () => setTalk(null) : undefined}
        close={close}
      />
    );
  }
  return (
    <Conversation title={name} turn={0} turns={0} balloon={<Spoken who={who} line={askTopic(friend, manner)} open />} close={close}>
      <ul aria-label="Things to talk about" className={cn("walk-replies walk-topics grid gap-2.5", topics.length + (friend ? 0 : 1) === 4 ? "@[560px]:grid-cols-4" : "@[560px]:grid-cols-3")}>
        {topics.map((topic) => {
          if (topic.from > level) return <Locked key={topic.id} title={topic.title} level={topic.from} />;
          return (
            <li key={topic.id}>
              <button type="button" onClick={() => setTalk(topic)} className={`${TOPIC} bg-sheet`}>
                <span className="text-[17px] font-bold">{topic.title}</span>
                <span className="text-[14px]">{heardTalk(save, who, topic.id) ? "\u2713 Done" : "New"}</span>
              </button>
            </li>
          );
        })}
        {!friend && <Locked title="Talk like friends" level={2} />}
      </ul>
    </Conversation>
  );
}
