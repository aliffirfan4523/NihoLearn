"use client";

import { useEffect, useState } from "react";
import { logPractice } from "@/components/practice/log-practice";
import { GamePanel, PANEL_SIDES } from "@/components/street/walk/GamePanel";
import { Reward } from "@/components/street/walk/Reward";
import { Line, TalkPanel, TalkTurn } from "@/components/street/walk/TalkPanel";
import { Button } from "@/components/ui/Button";
import { SoundButton } from "@/components/ui/SoundButton";
import { playJapaneseAudio } from "@/lib/audio";
import { shuffle } from "@/lib/practice/steps";
import { dealTalk, type Said } from "@/lib/street/neighbours";
import type { Gain, Level } from "@/lib/street/save";
import { APOLOGY, ARGUMENTS, BOSS_BEATEN, BOSS_WINS, helloOf, NERVE, TOWNSFOLK } from "@/lib/street/townsfolk";
import { useStudyTimer } from "@/lib/use-study-timer";

const { name, polite, casual } = TOWNSFOLK.kuroda;

/** Meeting the boss: greet him with your best manners, or stand up to him. */
export function BossPanel({ level, angry, greeted, argued, close }: {
  level: Level;
  /** He has not forgiven the last argument. */
  angry: boolean;
  greeted: (right: number) => Gain;
  argued: (won: boolean) => Gain;
  close: () => void;
}) {
  const [way, setWay] = useState<"greet" | "argue" | null>(null);
  const [mood] = useState({ level, angry });
  const hello = mood.angry ? APOLOGY.text : helloOf(mood.level, { rough: true });
  useEffect(() => {
    if (!way) playJapaneseAudio(hello.japanese, { onError: () => {} });
  }, [way, hello]);

  if (way === "greet") {
    const talk = mood.angry ? [APOLOGY, ...polite.slice(1)] : mood.level >= 2 ? casual : polite;
    return <TalkPanel look="kuroda" name={name} talk={talk} activity="street-boss" wrongText="Not polite enough for him." finish={greeted} close={close} />;
  }
  if (way === "argue") return <Argument finish={argued} close={close} />;
  return (
    <GamePanel look="kuroda" title={name} turn={0} turns={0} close={close}>
      <div className={PANEL_SIDES}>
        <div className="flex flex-col items-start gap-1">
          <div className="flex items-center gap-3"><SoundButton small text={hello.japanese} label="Hear it again" /><Line said={hello} /></div>
          <p className="text-[16px] leading-snug">{hello.english} {mood.angry ? "He is still angry with you." : "People here are careful around him."}</p>
        </div>
        <div className="flex flex-col gap-2.5">
          <Button full className="min-h-12 px-3 pt-2 pb-3" onClick={() => setWay("greet")}>{mood.angry ? "Say sorry" : "Greet him politely"}</Button>
          <Button full variant="start" className="min-h-12 px-3 pt-2 pb-3" onClick={() => setWay("argue")}>Argue with him</Button>
        </div>
      </div>
    </GamePanel>
  );
}

/** He makes a claim, Tama answers. Whoever loses all their nerve gives in. */
function Argument({ finish, close }: { finish: (won: boolean) => Gain; close: () => void }) {
  const deal = () => dealTalk(shuffle(ARGUMENTS));
  const [round, setRound] = useState(deal);
  const [turn, setTurn] = useState(0);
  const [mine, setMine] = useState(NERVE);
  const [his, setHis] = useState(NERVE);
  const [said, setSaid] = useState<Said | null>(null);
  const [gain, setGain] = useState<Gain | null>(null);
  const minutes = useStudyTimer();
  const now = round[turn];
  const over = mine === 0 || his === 0;

  function reply(choice: Said) {
    setSaid(choice);
    if (choice === now.right) setHis(his - 1);
    else setMine(mine - 1);
  }
  function goOn() {
    setSaid(null);
    if (!over) return setTurn(turn + 1);
    logPractice({ activity: "street-argument", minutes: minutes(), right: NERVE - his, total: turn + 1 });
    setGain(finish(his === 0));
    playJapaneseAudio((his === 0 ? BOSS_BEATEN : BOSS_WINS).japanese, { onError: () => {} });
  }
  function again() {
    setRound(deal());
    setTurn(0);
    setMine(NERVE);
    setHis(NERVE);
    setGain(null);
  }

  const nerve = <Nerve mine={mine} his={his} />;
  if (gain) {
    const won = his === 0;
    const last = won ? BOSS_BEATEN : BOSS_WINS;
    return (
      <GamePanel look="kuroda" title={name} turn={0} turns={0} aside={nerve} close={close}>
        <div className={PANEL_SIDES}>
          <div role="status" className="flex flex-col gap-1">
            <p className="font-sign text-[24px] leading-tight">{won ? "You won the argument" : "You gave in"}</p>
            <Line said={last} />
            <p className="text-[16px] leading-snug">{last.english}{!won && gain.yen < 0 && " You buy him a coffee."}</p>
          </div>
          <div className="flex flex-col items-start gap-3">
            <Reward gain={gain} />
            <div className="flex flex-wrap gap-3">
              <Button className="px-4" onClick={close}>Back to the street</Button>
              <Button variant="second" className="px-4" onClick={again}>Argue again</Button>
            </div>
          </div>
        </div>
      </GamePanel>
    );
  }
  return (
    <GamePanel look="kuroda" title="The argument" turn={0} turns={0} aside={nerve} close={close}>
      <TalkTurn key={turn} now={now} said={said} reply={reply} next={over ? "Finish" : "Next"} goOn={goOn} rightText="He has no answer." wrongText="That is no answer." />
    </GamePanel>
  );
}

function Nerve({ mine, his }: { mine: number; his: number }) {
  return (
    <p className="flex gap-4 text-[15px] font-bold whitespace-nowrap">
      {([["You", mine], ["Kuroda", his]] as const).map(([who, left]) => (
        <span key={who} className="flex items-center gap-1.5">
          {who}<span className="sr-only">{left} of {NERVE} nerve left</span>
          {Array.from({ length: NERVE }, (_, i) => <span key={i} aria-hidden className={`size-3.5 border-2 border-edge ${i < left ? "bg-gold" : "bg-sheet"}`} />)}
        </span>
      ))}
    </p>
  );
}
