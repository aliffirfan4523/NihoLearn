"use client";

import { useEffect, useRef, useState } from "react";
import { logPractice } from "@/components/practice/log-practice";
import type { Back } from "@/components/practice/PracticeFrame";
import { RoundSummary } from "@/components/practice/RoundSummary";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Segmented } from "@/components/ui/Segmented";
import { playJapaneseAudio } from "@/lib/audio";
import { isNote, MONEY, prices, sayPrice, totalOf, yen, type Money, type Shop } from "@/lib/practice/till";
import { useStudyTimer } from "@/lib/use-study-timer";
import { cn } from "@/lib/utils";

const MOST_PIECES = 20;

export function ShopTill({ best, back }: { best: number; back: Back }) {
  const [shop, setShop] = useState<Shop>("small");
  const [round, setRound] = useState<number[] | null>(null);
  const [record, setRecord] = useState(best);

  if (round) return <Play back={back} round={round} best={record} onResult={(right) => setRecord(Math.max(record, right))} onEnd={() => setRound(null)} />;
  return (
    <div className="flex flex-col items-start gap-4">
      <Segmented label="Prices" options={[{ label: "Under 1,000 yen", value: "small" }, { label: "Up to 20,000 yen", value: "big" }]} value={shop} onChange={setShop} />
      {record > 0 && <p className="text-[17px]">Your best: <strong>{record} right</strong></p>}
      <Button onClick={() => setRound(prices(shop))}>Start</Button>
    </div>
  );
}

function Play({ back, round, best, onResult, onEnd }: { back: Back; round: number[]; best: number; onResult: (right: number) => void; onEnd: () => void }) {
  const [index, setIndex] = useState(0);
  const [tray, setTray] = useState<Money[]>([]);
  const [shown, setShown] = useState(false);
  const [noSound, setNoSound] = useState(false);
  const [paid, setPaid] = useState(false);
  const [missed, setMissed] = useState<number[]>([]);
  const [record] = useState(best);
  const next = useRef<HTMLButtonElement>(null);
  const studiedMinutes = useStudyTimer();
  const price = round[index];
  const total = totalOf(tray);
  const right = paid && total === price;

  useEffect(() => {
    if (price) playJapaneseAudio(sayPrice(price), { onError: () => setNoSound(true) });
  }, [price]);
  useEffect(() => {
    if (paid) next.current?.focus();
  }, [paid]);

  if (price === undefined) {
    const correct = round.length - missed.length;
    return (
      <RoundSummary
        right={correct}
        total={round.length}
        best={record > 0 ? (correct > record ? "Your best so far." : `Your best is ${record}.`) : undefined}
        toReview={missed.map((p) => `${yen(p)} is ${sayPrice(p)}.`)}
        onAgain={onEnd}
        back={back}
      />
    );
  }

  function hear(rate?: number) {
    setNoSound(false);
    playJapaneseAudio(sayPrice(price), { rate, onError: () => setNoSound(true) });
  }

  function pay() {
    setPaid(true);
    if (total !== price) setMissed([...missed, price]);
  }

  function goOn() {
    if (index + 1 === round.length) {
      logPractice({ activity: "shop-till", minutes: studiedMinutes(), right: round.length - missed.length, total: round.length });
      onResult(round.length - missed.length);
    }
    setIndex(index + 1);
    setTray([]);
    setShown(false);
    setNoSound(false);
    setPaid(false);
  }

  return (
    <div className="flex max-w-[560px] flex-col gap-4">
      <ProgressBar label="Price" value={index + 1} total={round.length} />
      <div className="flex flex-wrap gap-3">
        <Button variant="second" onClick={() => hear()}>Again</Button>
        <Button variant="second" onClick={() => hear(0.6)}>Slowly</Button>
        {!shown && !noSound && !paid && <Button variant="quiet" onClick={() => setShown(true)}>Show kana</Button>}
      </div>
      <p role="status" className={noSound && !paid ? undefined : "sr-only"}>{noSound && !paid && "We could not play the sound, so here is the price in kana."}</p>
      {(shown || noSound || paid) && <p lang="ja" className="font-kana text-2xl font-semibold">{sayPrice(price)}</p>}

      <section aria-label="On the tray" className="rounded-md border-[1.5px] border-line bg-tint p-4">
        <p className="flex justify-between gap-4 text-lg font-bold"><span>On the tray</span><span>{yen(total)}</span></p>
        <ul className="mt-3 flex min-h-14 flex-wrap items-center gap-2">
          {tray.map((money, i) => (
            <li key={i}>
              <Piece money={money} label={`Take back ${yen(money)}`} disabled={paid} onClick={() => setTray(tray.filter((_, at) => at !== i))} />
            </li>
          ))}
          {tray.length === 0 && <li>Tap your money below to put it here.</li>}
        </ul>
      </section>

      {!paid && (
        <>
          <section aria-label="Your money">
            <ul className="flex flex-wrap items-center gap-2.5">
              {MONEY.map((money) => (
                <li key={money}>
                  <Piece money={money} label={`Put down ${yen(money)}`} disabled={tray.length === MOST_PIECES} onClick={() => setTray([...tray, money].sort((a, b) => b - a))} />
                </li>
              ))}
            </ul>
          </section>
          <Button full disabled={tray.length === 0} onClick={pay}>Pay</Button>
        </>
      )}
      <div role="status" className="text-[17px]">
        {paid && (
          <p>
            <strong className={right ? undefined : "text-mark-text"}>{right ? "Right." : "Not quite."}</strong>{" "}
            {right ? `It was ${yen(price)}.` : `It was ${yen(price)}. You paid ${yen(total)}.`}
          </p>
        )}
      </div>
      {paid && <Button full ref={next} onClick={goOn}>{index + 1 === round.length ? "Finish" : "Next price"}</Button>}
    </div>
  );
}

/** A note or a coin. The 50 yen coin has its hole. */
function Piece({ money, label, ...props }: { money: Money; label: string; disabled: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      {...props}
      className={cn(
        "flex items-center justify-center border-[1.5px] border-main font-bold text-ink transition enabled:hover:bg-start-soft",
        isNote(money) ? "h-12 rounded-[3px] bg-paper px-4 text-lg outline-1 -outline-offset-[6px] outline-line" : "size-14 rounded-full bg-paper",
        money === 500 && "size-16 text-lg",
      )}
    >
      {money === 50 ? (
        <span className="flex flex-col items-center text-sm leading-none"><span aria-hidden className="mb-0.5 size-3 rounded-full border-[1.5px] border-main bg-tint" />50</span>
      ) : money.toLocaleString("en-US")}
    </button>
  );
}
