"use client";

import { useEffect, useRef, useState } from "react";
import { logPractice } from "@/components/practice/log-practice";
import type { Back } from "@/components/practice/PracticeFrame";
import { RoundSummary } from "@/components/practice/RoundSummary";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { SoundButton } from "@/components/ui/SoundButton";
import type { Said } from "@/lib/practice/messages";
import { dealMessages, VERDICT, type Kind, type Turn } from "@/lib/practice/quick-reply";
import { useStudyTimer } from "@/lib/use-study-timer";
import { cn } from "@/lib/utils";

/** `best` counts only full rounds, so a stage's shorter round leaves it alone. */
export function QuickReply({ stage, best, back }: { stage?: number; best: number; back: Back }) {
  const [round, setRound] = useState<Turn[] | null>(null);
  const [record, setRecord] = useState(best);

  if (round) return <Play back={back} round={round} best={stage ? 0 : record} onResult={(natural) => !stage && setRecord(Math.max(record, natural))} onEnd={() => setRound(null)} />;
  return (
    <div className="flex flex-col items-start gap-4">
      {!stage && record > 0 && <p className="text-[17px]">Your best: <strong>{record} natural</strong></p>}
      <Button onClick={() => setRound(dealMessages(stage))}>Start</Button>
    </div>
  );
}

function Play({ back, round, best, onResult, onEnd }: { back: Back; round: Turn[]; best: number; onResult: (natural: number) => void; onEnd: () => void }) {
  const [index, setIndex] = useState(0);
  const [sent, setSent] = useState<Turn["choices"][number] | null>(null);
  const [kinds, setKinds] = useState<Kind[]>([]);
  const [record] = useState(best);
  const next = useRef<HTMLButtonElement>(null);
  const studiedMinutes = useStudyTimer();
  const natural = kinds.filter((kind) => kind === "natural").length;

  useEffect(() => {
    if (sent) next.current?.focus();
  }, [sent]);

  if (index === round.length) {
    const stiff = kinds.filter((kind) => kind === "stiff").length;
    return (
      <RoundSummary
        heading={`${natural} of ${round.length} natural${stiff > 0 ? `, ${stiff} stiff` : ""}`}
        right={natural}
        total={round.length}
        best={record > 0 ? (natural > record ? "Your best so far." : `Your best is ${record}.`) : undefined}
        reviewTitle="What a friend would write"
        toReview={round.filter((_, i) => kinds[i] !== "natural").map(({ message }) => `${message.text.japanese} ${message.natural.japanese}`)}
        onAgain={onEnd}
        back={back}
      />
    );
  }

  const { message, choices } = round[index];

  function send(choice: Turn["choices"][number]) {
    setSent(choice);
    setKinds([...kinds, choice.kind]);
  }

  function goOn() {
    if (index + 1 === round.length) {
      logPractice({ activity: "quick-reply", minutes: studiedMinutes(), right: natural, total: round.length });
      onResult(natural);
    }
    setIndex(index + 1);
    setSent(null);
  }

  return (
    <div className="flex max-w-[560px] flex-col gap-4">
      <ProgressBar label="Message" value={index + 1} total={round.length} />
      <section aria-label={`Chat with ${message.from}`} className="flex flex-col gap-3">
        <div className="flex max-w-[88%] flex-col items-start gap-1">
          <h2 className="font-bold">{message.from}</h2>
          <div className="flex items-center gap-2">
            <Bubble said={message.text} className="rounded-tl-none bg-tint" english={!!sent} />
            <SoundButton text={message.text.japanese} label="Hear the message" small />
          </div>
        </div>
        {sent && <Bubble said={sent.said} className="max-w-[88%] self-end rounded-br-none bg-main text-on-main" english />}
      </section>

      {!sent && (
        <section aria-label="Your reply">
          <ul className="flex flex-col gap-2.5">
            {choices.map((choice) => (
              <li key={choice.kind}>
                <button type="button" lang="ja" onClick={() => send(choice)} className="w-full rounded-[10px] border-[1.5px] border-main bg-sheet px-4 py-2.5 text-left hover:bg-start-soft">
                  <Words said={choice.said} />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
      <div role="status" className="text-[17px]">
        {sent && (
          <p>
            <strong className={cn(sent.kind === "wrong" && "text-mark-text")}>{VERDICT[sent.kind]}</strong>
            {sent.kind === "wrong" && ` ${message.whyWrong}`}
            {sent.kind === "stiff" && " It fits a stranger or your boss better than a friend."}
          </p>
        )}
      </div>
      {sent && sent.kind !== "natural" && (
        <div>
          <p className="font-bold">A friend would write</p>
          <div className="flex items-center gap-2">
            <div lang="ja"><Words said={message.natural} /></div>
            <SoundButton text={message.natural.japanese} label="Hear the natural reply" small />
          </div>
          <p>{message.natural.english}</p>
        </div>
      )}
      {sent && <Button full ref={next} onClick={goOn}>{index + 1 === round.length ? "Finish" : "Next message"}</Button>}
    </div>
  );
}

function Words({ said }: { said: Said }) {
  return (
    <>
      <span className="block font-kana text-xl font-semibold">{said.japanese}</span>
      {said.reading.replaceAll(" ", "") !== said.japanese && <span className="block text-sm">{said.reading}</span>}
    </>
  );
}

function Bubble({ said, english, className }: { said: Said; english: boolean; className: string }) {
  return (
    <div className={cn("rounded-[14px] px-4 py-2.5", className)}>
      <div lang="ja"><Words said={said} /></div>
      {english && <p className="mt-1">{said.english}</p>}
    </div>
  );
}
