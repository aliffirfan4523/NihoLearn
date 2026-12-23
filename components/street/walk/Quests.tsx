"use client";

import { useState } from "react";
import { logPractice } from "@/components/practice/log-practice";
import { Verdict } from "@/components/street/TamaAsks";
import { Conversation } from "@/components/street/walk/Conversation";
import { GamePanel } from "@/components/street/walk/GamePanel";
import { Reward } from "@/components/street/walk/Reward";
import { Spoken, TalkTurn } from "@/components/street/walk/TalkPanel";
import { Button } from "@/components/ui/Button";
import { SoundButton } from "@/components/ui/SoundButton";
import { dealTalk, type ChatTurn, type OpenTurn, type Said } from "@/lib/street/neighbours";
import { HERALD, QUESTS, tilesOf, type Quest } from "@/lib/street/quests/quests";
import type { Gain, TownSave } from "@/lib/street/save";
import { purse } from "@/lib/street/town-art";
import type { TownspersonId } from "@/lib/street/townsfolk";
import { useStudyTimer } from "@/lib/use-study-timer";
import { cn } from "@/lib/utils";

export { questOf, whereIs } from "@/lib/street/quests/quests";

const PER_PAGE = 4;

/** Every story there is, and how far each has got. */
export function QuestBook({ save, follow, drop, close }: { save: TownSave; follow: (id: string, chapters: number) => void; drop: () => void; close: () => void }) {
  const { now, at, done } = save.story;
  const [page, setPage] = useState(() => Math.max(0, Math.floor(QUESTS.findIndex((quest) => quest.id === now) / PER_PAGE)));
  const pages = Math.ceil(QUESTS.length / PER_PAGE);
  const turn = (label: string, to: number, sign: string) => (
    <button type="button" aria-label={label} disabled={to < 0 || to >= pages} onClick={() => setPage(to)} className="px-key flex size-10 items-center justify-center bg-sheet pb-1 text-[22px] leading-none font-black disabled:opacity-40">{sign}</button>
  );
  return (
    <GamePanel
      look={purse()}
      title={`Quests: ${done.length} of ${QUESTS.length} done`}
      turn={0}
      turns={0}
      aside={<div className="flex items-center gap-2">{turn("Page before", page - 1, "\u2039")}<p className="text-[15px] font-bold whitespace-nowrap"><span className="sr-only">Page </span>{page + 1}<span aria-hidden>/</span><span className="sr-only"> of </span>{pages}</p>{turn("Next page", page + 1, "\u203a")}</div>}
      close={close}
    >
      <ul aria-label="Quests" className="grid auto-rows-fr grid-cols-1 gap-2.5 @[500px]:grid-cols-2">
        {QUESTS.slice(page * PER_PAGE, (page + 1) * PER_PAGE).map((quest) => {
          const chapters = quest.chapters.length;
          const here = quest.id === now;
          const got = at[quest.id] ?? 0;
          const action = here ? "Stop" : got > 0 && got < chapters ? "Go on" : done.includes(quest.id) ? "Again" : "Start";
          return (
            <li key={quest.id} className={`px flex items-center gap-2.5 px-2.5 pt-1.5 pb-2 ${here ? "bg-tint" : "bg-sheet"}`}>
              <div className="min-w-0 flex-1 leading-tight">
                <h3 className="text-[16px] font-black">{quest.title}</h3>
                <p lang="ja" className="font-kana text-[15px] font-semibold">{quest.sign}</p>
                <p className="text-[13px]">{quest.level}, {done.includes(quest.id) && got >= chapters ? "done" : `${got} of ${chapters} steps`}. {quest.about}</p>
              </div>
              <button type="button" onClick={() => (here ? drop() : follow(quest.id, chapters))} className={`px-key min-h-11 shrink-0 px-2.5 pb-1.5 text-[15px] font-black ${here ? "bg-sheet" : "bg-start text-on-start"}`}>{action}<span className="sr-only"> {quest.title}</span></button>
            </li>
          );
        })}
      </ul>
    </GamePanel>
  );
}

/** Where the story goes next, in the words of whoever said it. */
export function QuestTag({ quest, at, hinted, hint }: { quest: Quest; at: number; hinted: boolean; hint: () => void }) {
  const last = quest.chapters[at - 1];
  const who = last?.who ?? HERALD;
  const line = last?.next ?? quest.start;
  return (
    <section data-job aria-label="Your quest" className="walk-job walk-quest px absolute top-3 left-3 flex flex-col bg-sheet px-3 pt-2 pb-1 select-text lg:top-5 lg:left-5">
      <div className="flex items-center gap-2.5">
        <SoundButton small speaker={who} text={line.japanese} label="Hear where to go again" />
        <p lang="ja" className="font-kana text-[17px] leading-tight font-semibold">{line.japanese}</p>
      </div>
      <p role="status" className="text-[14px] leading-snug">
        {hinted ? <>{line.english} Follow the flag on the map.</> : <button type="button" onClick={hint} className="min-h-11 text-left font-bold text-main underline underline-offset-4">Hint</button>}
      </p>
    </section>
  );
}

/** One chapter: a talk, sometimes a word to spell, then where to go next. */
export function QuestScene({ quest, at, name, finish, close }: {
  quest: Quest;
  at: number;
  name: string;
  finish: (chapter: number, who: TownspersonId, clean: boolean) => Gain;
  close: () => void;
}) {
  // The chapter stays on the screen after it has counted.
  const [{ index, chapter, title }] = useState(() => ({ index: at, chapter: quest.chapters[at], title: name }));
  const [round, setRound] = useState<(ChatTurn | OpenTurn)[]>(() => dealTalk(chapter.lines));
  const [turn, setTurn] = useState(0);
  const [said, setSaid] = useState<Said | null>(null);
  const [missed, setMissed] = useState(0);
  const [spelled, setSpelled] = useState(!chapter.spell);
  const [gain, setGain] = useState<Gain | null>(null);
  const minutes = useStudyTimer();
  const who = chapter.who;
  const now = round[turn];
  const last = index + 1 >= quest.chapters.length;
  const frame = { title, turn, turns: chapter.lines.length, close };

  function end(misses: number) {
    logPractice({ activity: "street-quest", minutes: minutes(), right: Math.max(0, chapter.lines.length - misses), total: chapter.lines.length });
    setGain(finish(index, who, misses === 0));
  }
  function goOn() {
    // A reply that does not fit gets the same line again: the story waits for one that does.
    if (now.right && said !== now.right) {
      setRound(round.with(turn, dealTalk([chapter.lines[turn]])[0]));
      setSaid(null);
      return;
    }
    if (turn + 1 === round.length && spelled) end(missed);
    setTurn(turn + 1);
    setSaid(null);
  }

  if (gain) {
    return (
      <Conversation {...frame} turns={0} balloon={<Spoken who={who} line={chapter.next} open={false} />}>
        <div className="walk-end flex flex-col items-start gap-2.5">
          <div>
            {last && <p className="walk-sum font-sign text-[22px] leading-tight">Quest done: {quest.title}</p>}
            <Reward gain={gain} />
            {!last && <p className="text-[15px] leading-snug">Listen for where to go next.</p>}
          </div>
          <Button className="min-h-12 px-5 pt-2 pb-3" onClick={close}>{last ? "Done" : "Let's go"}</Button>
        </div>
      </Conversation>
    );
  }
  if (!now) {
    const { ask, answer } = chapter.spell!;
    return (
      <Conversation {...frame} turns={0} balloon={<Spoken who={who} line={ask} open={false} />}>
        <Spell answer={answer} done={(misses) => { setSpelled(true); end(missed + misses); }} />
      </Conversation>
    );
  }
  const then = said && !now.right ? now.answers.find(({ reply }) => reply === said)!.then : null;
  const fits = !now.right || said === now.right;
  return (
    <Conversation {...frame} balloon={<Spoken key={then ? `${turn} then` : turn} who={who} line={then ?? now.text} open={said !== null && fits} />}>
      {said && !fits ? (
        <div className="walk-said flex flex-col gap-2.5 @[560px]:flex-row @[560px]:items-center">
          <div className="flex-1"><Verdict right={false}><strong>That does not fit.</strong> <span lang="ja" className="font-kana font-semibold">{said.japanese}</span> {said.english}</Verdict></div>
          <Button autoFocus className="min-h-12 shrink-0 self-end px-5 pt-2 pb-3" onClick={() => { setMissed(missed + 1); goOn(); }}>Try again</Button>
        </div>
      ) : (
        <TalkTurn now={now} said={said} reply={setSaid} next="Next" goOn={goOn} rightText="That fits." wrongText="That does not fit." />
      )}
    </Conversation>
  );
}

/** A word that was said a moment ago, put together from its letters. */
function Spell({ answer, done }: { answer: string; done: (misses: number) => void }) {
  const letters = [...answer];
  const [tiles] = useState(() => tilesOf(answer));
  const [picked, setPicked] = useState<number[]>([]);
  const [misses, setMisses] = useState(0);

  function put(tile: number) {
    const now = [...picked, tile];
    if (now.length < letters.length) return setPicked(now);
    if (now.every((at, i) => tiles[at] === letters[i])) return done(misses);
    setPicked([]);
    setMisses(misses + 1);
  }

  return (
    <div className="flex flex-col gap-2">
      {/* Side by side where there is room, so the box stays low on a phone held sideways. */}
      <div className="flex flex-col gap-2 @[560px]:flex-row @[560px]:items-center @[560px]:gap-5">
        <ol aria-label="Your word" className="flex gap-1">
          {letters.map((_, i) => <li key={i} lang="ja" className="px flex size-9 items-center justify-center bg-sheet font-kana text-[22px] leading-none font-semibold">{picked[i] === undefined ? "" : tiles[picked[i]]}</li>)}
        </ol>
        <ul aria-label="Letters" className="flex flex-wrap gap-2">
          {tiles.map((letter, i) => (
            <li key={i}><button type="button" lang="ja" disabled={picked.includes(i)} onClick={() => put(i)} className="px-key flex size-11 items-center justify-center bg-start pb-1 font-kana text-[24px] leading-none font-semibold text-on-start disabled:opacity-25">{letter}</button></li>
          ))}
        </ul>
        {picked.length > 0 && <button type="button" onClick={() => setPicked(picked.slice(0, -1))} className="min-h-11 self-start font-bold underline underline-offset-4 @[560px]:self-center">Undo</button>}
      </div>
      <p role="status" className={cn("text-[15px] font-bold", misses === 0 && "sr-only")}>{misses > 1 ? <>It is <span lang="ja" className="font-kana text-[18px]">{answer}</span>.</> : misses > 0 ? "Not quite. Try again." : ""}</p>
    </div>
  );
}
