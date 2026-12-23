"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { logPractice } from "@/components/practice/log-practice";
import { Verdict } from "@/components/street/TamaAsks";
import { Conversation } from "@/components/street/walk/Conversation";
import { GameResult } from "@/components/street/walk/GamePanel";
import { Unseen, useUnseen } from "@/components/street/walk/listening";
import { SpeakReply } from "@/components/street/walk/SpeakReply";
import { Button } from "@/components/ui/Button";
import { SoundButton } from "@/components/ui/SoundButton";
import { playJapaneseAudio } from "@/lib/audio";
import { dealTalk, type ChatTurn, type OpenTurn, type Said, type TalkLine } from "@/lib/street/neighbours";
import type { Gain } from "@/lib/street/save";
import { cameFrom, COUNTRIES, thanksFor, WHERE_FROM } from "@/lib/street/townsfolk";
import { useStudyTimer } from "@/lib/use-study-timer";
import { cn } from "@/lib/utils";
import type { Speaker } from "@/lib/voices/cast";

/** A few lines from someone. Most have one reply that fits; to some every reply does, and they say something back. */
export function TalkPanel({ who, name, talk, activity, wrongText = "That does not fit.", askCountry, finish, href, more, close }: {
  who: Speaker;
  name: string;
  talk: TalkLine[];
  /** What the round is logged as. */
  activity: string;
  wrongText?: string;
  /** Asks a newcomer where they are from first, and hears the answer's id. */
  askCountry?: (id: string) => void;
  finish: (right: number, all: boolean) => Gain;
  /** The long version of the game. */
  href?: string;
  /** Back to the other things to talk about. */
  more?: () => void;
  close: () => void;
}) {
  // The talk stays the same while it is open, also when the round makes them friends.
  const [exchanges] = useState(talk);
  const [round, setRound] = useState(() => dealTalk(exchanges));
  const [asking, setAsking] = useState(askCountry !== undefined);
  const [turn, setTurn] = useState(0);
  const [said, setSaid] = useState<Said | null>(null);
  const [missed, setMissed] = useState<ChatTurn[]>([]);
  const [gain, setGain] = useState<Gain | null>(null);
  const minutes = useStudyTimer();
  const now = round[turn] as ChatTurn | OpenTurn | undefined;

  function reply(choice: Said) {
    setSaid(choice);
    if (now!.right && choice !== now!.right) setMissed([...missed, now!]);
  }
  function goOn() {
    if (turn + 1 === round.length) {
      const right = round.length - missed.length;
      logPractice({ activity, minutes: minutes(), right, total: round.length });
      setGain(finish(right, right === round.length));
    }
    setTurn(turn + 1);
    setSaid(null);
  }
  function again() {
    setRound(dealTalk(exchanges));
    setMissed([]);
    setTurn(0);
  }

  const frame = { title: name, turn, turns: asking ? 0 : round.length, close };
  if (asking) {
    return (
      <Conversation {...frame} balloon={<Spoken who={who} line={WHERE_FROM} open={said !== null} />}>
          {said ? (
            <Answered next="Next" goOn={() => { setAsking(false); setSaid(null); }}><Verdict right><strong>Nice!</strong> <Kana>{said.japanese}</Kana> {said.english}</Verdict></Answered>
          ) : (
            <ul aria-label="Your country" className="walk-countries grid grid-cols-2 gap-x-2.5 gap-y-2 @[560px]:grid-cols-4">
              {COUNTRIES.map((country) => (
                <li key={country.id}>
                  <button type="button" onClick={() => { askCountry!(country.id); setSaid(cameFrom(country)); }} className="px-key flex min-h-10 w-full flex-col items-center bg-sheet px-1 pt-0.5 pb-1.5 text-[13px] leading-tight">
                    <span lang="ja" className="font-kana text-[16px] font-semibold">{country.kana}</span>{country.english}
                  </button>
                </li>
              ))}
            </ul>
          )}
      </Conversation>
    );
  }
  if (!now) {
    const pleased = missed.length === 0;
    return (
      <Conversation {...frame} balloon={pleased && <Spoken who={who} line={thanksFor(true)} open />}>
        <GameResult thanked={pleased} right={round.length - missed.length} turns={round.length} gain={gain} missed={missed.map(({ text, right }) => [`${text.japanese} ${right.japanese}`, right.english])} href={href} again={again} more={more} close={close} />
      </Conversation>
    );
  }
  // Whatever Tama said, they have something to say to it.
  const then = said && !now.right ? now.answers.find(({ reply }) => reply === said)!.then : null;
  return (
    <Conversation {...frame} balloon={<Spoken key={then ? `${turn} then` : turn} who={who} line={then ?? now.text} open={said !== null} />}>
      <TalkTurn now={now} said={said} reply={reply} next={turn + 1 === round.length ? "Finish" : "Next"} goOn={goOn} rightText="That fits." wrongText={wrongText} />
    </Conversation>
  );
}

/** The replies to a line, then what came of the one that was picked. */
export function TalkTurn({ now, said, reply, next, goOn, rightText, wrongText }: { now: ChatTurn | OpenTurn; said: Said | null; reply: (choice: Said) => void; next: string; goOn: () => void; rightText: string; wrongText: string }) {
  const right = !now.right || said === now.right;
  if (said) {
    return (
      <Answered next={next} goOn={goOn}>
        <Verdict right={right}>
          <strong>{!now.right ? "You said" : right ? rightText : wrongText}</strong> <Kana>{said.japanese}</Kana> {said.english}
          {now.right && !right && <span className="block">Say <Kana>{now.right.japanese}</Kana> {now.right.english}</span>}
        </Verdict>
      </Answered>
    );
  }
  return (
    <SpeakReply replies={now.choices.map((choice) => ({ japanese: choice.japanese, fits: !now.right || choice === now.right }))} pick={(i) => reply(now.choices[i])}>
    <ul aria-label="Your reply" className={cn("walk-replies grid gap-2.5", now.choices.length === 2 ? "@[560px]:grid-cols-2" : "@[560px]:grid-cols-3", now.choices.some(({ japanese }) => japanese.length > 9) && "walk-long")}>
      {now.choices.map((choice) => (
        <li key={choice.japanese}><button type="button" onClick={() => reply(choice)} className="px-key h-full min-h-12 w-full bg-sheet px-3 pt-1 pb-2.5 text-left"><Line said={choice} /></button></li>
      ))}
    </ul>
    </SpeakReply>
  );
}

/** What someone says, in their balloon. */
export function Spoken({ who, line, open }: { who: Speaker; line: Said; /** Whether its meaning is shown. */ open: boolean }) {
  const [hint, setHint] = useState(false);
  const { hidden, show, noSound } = useUnseen(open || Boolean(line.spoken));
  useEffect(() => {
    // Without a sound the words have to be read.
    playJapaneseAudio(line.spoken ?? line.japanese, { speaker: who, onError: noSound });
  }, [who, line, noSound]);
  // A line that is read another way is there to be read, so it is never hidden.
  return (
    <div className={cn("walk-spoken flex items-center gap-3", line.japanese.length > 13 && "walk-long-words")}>
      <SoundButton small speaker={who} text={line.spoken ?? line.japanese} label="Hear it again" />
      {hidden ? <Unseen who={who} text={line.japanese} show={show} /> : (
        <div className="walk-words min-w-0">
          <Line said={line} />
          {open || hint ? <p className="text-[16px] leading-snug">{line.english}</p> : <button type="button" onClick={() => setHint(true)} className="min-h-11 text-[16px] font-bold underline underline-offset-4">What does it mean?</button>}
        </div>
      )}
    </div>
  );
}

function Answered({ next, goOn, children }: { next: string; goOn: () => void; children: ReactNode }) {
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => button.current?.focus(), []);
  return (
    <div className="walk-said flex flex-col gap-2.5 @[560px]:flex-row @[560px]:items-center @[560px]:gap-4 @[560px]:[&>[role=status]]:flex-1 [&>[role=status]]:py-2 [&>[role=status]]:leading-snug">
      {children}
      <Button ref={button} className="min-h-12 shrink-0 self-end px-5 pt-2 pb-3" onClick={goOn}>{next}</Button>
    </div>
  );
}

const Kana = ({ children }: { children: string }) => <span lang="ja" className="font-kana font-semibold">{children}</span>;

export const Line = ({ said }: { said: Said }) => (
  <span className="flex flex-wrap items-baseline gap-x-2.5 leading-tight">
    <span lang="ja" className="font-kana text-[20px] font-semibold">{said.japanese}</span>
    <span data-romaji className="text-[15px]">{said.romaji}</span>
  </span>
);
