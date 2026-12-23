"use client";

import { useState, type ComponentType } from "react";
import { logPractice } from "@/components/practice/log-practice";
import { Conversation } from "@/components/street/walk/Conversation";
import { PANEL_SIDES } from "@/components/street/walk/GamePanel";
import { Reward } from "@/components/street/walk/Reward";
import type { TalkMenuProps } from "@/components/street/walk/TalkMenu";
import { Spoken, TalkPanel, TalkTurn } from "@/components/street/walk/TalkPanel";
import { Button } from "@/components/ui/Button";
import { shuffle } from "@/lib/practice/steps";
import { dealTalk, type Said } from "@/lib/street/neighbours";
import { isAngry, levelOf, type Gain, type Talked, type TownSave } from "@/lib/street/save";
import { APOLOGY, ARGUMENTS, BOSS_BEATEN, BOSS_WINS, helloOf, NERVE, TOWNSFOLK } from "@/lib/street/townsfolk";
import { useStudyTimer } from "@/lib/use-study-timer";

const { name, polite, casual } = TOWNSFOLK.kuroda;

const FIRST = { title: "Greet him", lines: polite };
const FRIENDLY = { title: "Greet him as a friend", lines: casual };

/** Meeting the boss: greet him with your best manners, or stand up to him. */
export function BossPanel({ save, Menu, greeted, argued, close }: {
  save: TownSave;
  /** Everything to talk with him about. */
  Menu: ComponentType<TalkMenuProps>;
  greeted: (talk: Talked) => Gain;
  argued: (won: boolean) => Gain;
  close: () => void;
}) {
  const [way, setWay] = useState<"greet" | "argue" | null>(null);
  const [mood] = useState({ level: levelOf(save, "kuroda"), /** He has not forgiven the last argument. */ angry: isAngry(save, "kuroda") });
  const hello = mood.angry ? APOLOGY.text : helloOf(mood.level, { rough: true });

  if (way === "greet") {
    const shared = { who: "kuroda", name, activity: "street-boss", wrongText: "Not polite enough for him.", close } as const;
    if (mood.angry) return <TalkPanel {...shared} talk={[APOLOGY, ...polite.slice(1)]} finish={(right, all) => greeted({ right, all, topic: "sorry" })} />;
    return <Menu {...shared} manner={{ rough: true }} first={levelOf(save, "kuroda") >= 2 ? FRIENDLY : FIRST} save={save} finish={greeted} />;
  }
  if (way === "argue") return <Argument finish={argued} close={close} />;
  return (
    <Conversation title={name} turn={0} turns={0} balloon={<Spoken who="kuroda" line={hello} open />} close={close}>
      <div className="walk-choice flex flex-col gap-2.5">
        <p className="text-[16px] leading-snug">{mood.angry ? "He is still angry with you." : "People here are careful around him."}</p>
        <div className="grid flex-1 gap-2.5 @[560px]:grid-cols-2">
          <Button full className="min-h-12 px-3 pt-2 pb-3" onClick={() => setWay("greet")}>{mood.angry ? "Say sorry" : mood.level > 0 ? "Talk politely" : "Greet him politely"}</Button>
          <Button full variant="start" className="min-h-12 px-3 pt-2 pb-3" onClick={() => setWay("argue")}>Argue with him</Button>
        </div>
      </div>
    </Conversation>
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
      <Conversation title={name} turn={0} turns={0} aside={nerve} balloon={<Spoken who="kuroda" line={last} open />} close={close}>
        <div className={PANEL_SIDES}>
          <div role="status" className="flex flex-col gap-1">
            <p className="walk-sum font-sign text-[24px] leading-tight">{won ? "You won the argument" : "You gave in"}</p>
            {!won && gain.yen < 0 && <p className="text-[16px] leading-snug">You buy him a coffee.</p>}
          </div>
          <div className="walk-end flex flex-col items-start gap-3">
            <Reward gain={gain} />
            <div className="flex flex-wrap gap-3">
              <Button className="px-4" onClick={close}>Back to the street</Button>
              <Button variant="second" className="px-4" onClick={again}>Argue again</Button>
            </div>
          </div>
        </div>
      </Conversation>
    );
  }
  return (
    <Conversation title="The argument" turn={0} turns={0} aside={nerve} balloon={<Spoken key={turn} who="kuroda" line={now.text} open={said !== null} />} close={close}>
      <TalkTurn now={now} said={said} reply={reply} next={over ? "Finish" : "Next"} goOn={goOn} rightText="He has no answer." wrongText="That is no answer." />
    </Conversation>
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
