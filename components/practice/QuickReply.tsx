"use client";

import { useEffect, useRef, useState } from "react";
import { logPractice } from "@/components/practice/log-practice";
import type { Back } from "@/components/practice/PracticeFrame";
import { RoundSummary } from "@/components/practice/RoundSummary";
import { StartPanel } from "@/components/practice/StartPanel";
import { QuickReplyDemo } from "@/components/practice/demos/quick-reply";
import { TamaAsks, Verdict } from "@/components/street/TamaAsks";
import { ActionBar } from "@/components/ui/ActionBar";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { SoundButton } from "@/components/ui/SoundButton";
import type { Said } from "@/lib/practice/messages";
import { dealMessages, VERDICT, type Kind, type Turn } from "@/lib/practice/quick-reply";
import { useStudyTimer } from "@/lib/use-study-timer";

/** `best` counts only full rounds, so a stage's shorter round leaves it alone. */
export function QuickReply({ stage, best, back }: { stage?: number; best: number; back: Back }) {
  const [round, setRound] = useState<Turn[] | null>(null);
  const [record, setRecord] = useState(best);

  if (round) return <Play back={back} round={round} best={stage ? 0 : record} onResult={(natural) => !stage && setRecord(Math.max(record, natural))} onEnd={() => setRound(null)} />;
  return (
    <StartPanel demo={<QuickReplyDemo />} best={!stage && record > 0 ? `${record} natural` : undefined}>
      <Button variant="start" className="min-h-16 px-8 text-xl" onClick={() => setRound(dealMessages(stage))}>Start</Button>
    </StartPanel>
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
    <div data-play className="flex max-w-[560px] flex-col gap-4 playing:gap-3">
      <ProgressBar ride label="Message" value={index + 1} total={round.length} />
      <section aria-label={`Chat with ${message.from}`} className="flex flex-col gap-3">
        <TamaAsks right={sent?.kind === "natural" ? true : sent?.kind === "wrong" ? false : null}>
          <div className="flex items-center gap-3">
            <div className="min-w-0 flex-1">
              <h2 className="font-bold">{message.from} writes</h2>
              <div lang="ja"><Words said={message.text} /></div>
              {sent && <p className="mt-1">{message.text.english}</p>}
            </div>
            <SoundButton text={message.text.japanese} label="Hear the message" small />
          </div>
        </TamaAsks>
        {sent && (
          <div className="slip px mr-1 max-w-[85%] self-end bg-main px-4 py-2.5 text-on-main">
            <div lang="ja"><Words said={sent.said} /></div>
            <p className="mt-1">{sent.said.english}</p>
          </div>
        )}
      </section>

      {!sent && (
        <section aria-label="Your reply">
          <ul className="flex flex-col gap-4 playing:gap-3">
            {choices.map((choice) => (
              <li key={choice.kind}>
                <button type="button" lang="ja" onClick={() => send(choice)} className="px-key w-full bg-sheet px-4 pt-2.5 pb-3.5 text-left">
                  <Words said={choice.said} />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
      <Verdict right={sent ? sent.kind !== "wrong" : null}>
        {sent && (
          <>
            <strong>{VERDICT[sent.kind]}</strong>
            {sent.kind === "wrong" && ` ${message.whyWrong}`}
            {sent.kind === "stiff" && " It fits a stranger or your boss better than a friend."}
          </>
        )}
      </Verdict>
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
      {sent && <ActionBar><Button full ref={next} onClick={goOn}>{index + 1 === round.length ? "Finish" : "Next message"}</Button></ActionBar>}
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
