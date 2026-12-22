"use client";

import { useEffect, useRef, useState } from "react";
import { logPractice } from "@/components/practice/log-practice";
import { Verdict } from "@/components/street/TamaAsks";
import { GamePanel, GameResult, PANEL_SIDES } from "@/components/street/walk/GamePanel";
import type { WalkHouse } from "@/components/street/walk/houses";
import { Button } from "@/components/ui/Button";
import { SoundButton } from "@/components/ui/SoundButton";
import { playJapaneseAudio } from "@/lib/audio";
import { EVERYDAY_CHECKED_BY } from "@/lib/everyday/points";
import { dealTalk, HOSTS, type ChatTurn, type Host, type Said } from "@/lib/street/neighbours";
import { useStudyTimer } from "@/lib/use-study-timer";

/** Three lines from a neighbour, each with one reply that fits. */
export function RoomChat({ house, close }: { house: WalkHouse; close: () => void }) {
  const { talk, name } = HOSTS[house.id] as Extract<Host, { game: "chat" }>;
  const [round, setRound] = useState(() => dealTalk(talk));
  const [turn, setTurn] = useState(0);
  const [hint, setHint] = useState(false);
  const [said, setSaid] = useState<Said | null>(null);
  const [missed, setMissed] = useState<ChatTurn[]>([]);
  const next = useRef<HTMLButtonElement>(null);
  const minutes = useStudyTimer();
  const now = round[turn] as ChatTurn | undefined;
  const line = now?.text.japanese;

  useEffect(() => {
    // The line is on the screen too, so no message is needed when there is no sound.
    if (line) playJapaneseAudio(line, { onError: () => {} });
  }, [line]);
  useEffect(() => {
    if (said) next.current?.focus();
  }, [said]);

  function reply(choice: Said) {
    setSaid(choice);
    if (choice !== now!.right) setMissed([...missed, now!]);
  }
  function goOn() {
    if (turn + 1 === round.length) logPractice({ activity: "street-chat", minutes: minutes(), right: round.length - missed.length, total: round.length });
    setTurn(turn + 1);
    setSaid(null);
    setHint(false);
  }
  function again() {
    setRound(dealTalk(talk));
    setMissed([]);
    setTurn(0);
  }

  const frame = { look: `host-${house.id}` as const, title: name, turn, turns: round.length, close };
  if (!now) {
    return (
      <GamePanel {...frame}>
        <GameResult right={round.length - missed.length} turns={round.length} missed={missed.map(({ text, right }) => [`${text.japanese} ${right.japanese}`, right.english])} href="/practice/quick-reply" again={again} close={close} />
      </GamePanel>
    );
  }

  const right = said === now.right;
  return (
    <GamePanel {...frame}>
      <div className={PANEL_SIDES}>
        <div className="flex flex-col items-start gap-1">
          <div className="flex items-center gap-3">
            <SoundButton small text={now.text.japanese} label="Hear it again" />
            <Line said={now.text} />
          </div>
          {said || hint ? <p className="text-[16px]">{now.text.english}</p> : <button type="button" onClick={() => setHint(true)} className="min-h-11 text-[16px] font-bold text-main underline underline-offset-4">What does it mean?</button>}
          {!EVERYDAY_CHECKED_BY && <p className="text-[13px] leading-snug text-muted">Not checked by a fluent speaker yet.</p>}
        </div>
        {said ? (
          <div className="flex flex-col gap-2.5 [&>[role=status]]:py-2 [&>[role=status]]:leading-snug">
            <Verdict right={right}>
              <strong>{right ? "That fits." : "That does not fit."}</strong> <span lang="ja" className="font-kana font-semibold">{said.japanese}</span> {said.english}
              {!right && <span className="block">Say <span lang="ja" className="font-kana font-semibold">{now.right.japanese}</span> {now.right.english}</span>}
            </Verdict>
            <Button ref={next} className="min-h-12 self-end px-5 pt-2 pb-3" onClick={goOn}>{turn + 1 === round.length ? "Finish" : "Next"}</Button>
          </div>
        ) : (
          <ul aria-label="Your reply" className="flex flex-col gap-2">
            {now.choices.map((choice) => (
              <li key={choice.japanese}><button type="button" onClick={() => reply(choice)} className="px-key min-h-11 w-full bg-sheet px-3 pt-1 pb-2 text-left"><Line said={choice} /></button></li>
            ))}
          </ul>
        )}
      </div>
    </GamePanel>
  );
}

const Line = ({ said }: { said: Said }) => (
  <span className="flex flex-wrap items-baseline gap-x-2.5 leading-tight">
    <span lang="ja" className="font-kana text-[20px] font-semibold">{said.japanese}</span>
    <span data-romaji className="text-[15px]">{said.romaji}</span>
  </span>
);
