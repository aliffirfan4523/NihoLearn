"use client";

import { useEffect, useRef, useState } from "react";
import { logPractice } from "@/components/practice/log-practice";
import type { Back } from "@/components/practice/PracticeFrame";
import { RoundSummary } from "@/components/practice/RoundSummary";
import { StartPanel } from "@/components/practice/StartPanel";
import { ShopTillDemo } from "@/components/practice/demos/shop-till";
import { Pixels } from "@/components/street/Pixels";
import { TamaAsks, Verdict } from "@/components/street/TamaAsks";
import { ActionBar } from "@/components/ui/ActionBar";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Segmented } from "@/components/ui/Segmented";
import { playJapaneseAudio } from "@/lib/audio";
import { coinArt } from "@/lib/practice/coin-art";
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
    <StartPanel
      demo={<ShopTillDemo />}
      best={record > 0 ? `${record} right` : undefined}
      choices={<Segmented label="Prices" options={[{ label: "Under 1,000 yen", value: "small" }, { label: "Up to 20,000 yen", value: "big" }]} value={shop} onChange={setShop} />}
    >
      <Button variant="start" className="min-h-16 px-8 text-xl" onClick={() => setRound(prices(shop))}>Start</Button>
    </StartPanel>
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
    <div data-play className="flex max-w-[560px] flex-col gap-4 playing:gap-2.5">
      <ProgressBar ride label="Price" value={index + 1} total={round.length} />
      <TamaAsks right={paid ? right : null}>
        <div className="flex flex-wrap items-center gap-2.5">
          <Button variant="second" className="px-3 sm:px-4" onClick={() => hear()}>Again</Button>
          <Button variant="second" className="px-3 sm:px-4" onClick={() => hear(0.6)}>Slowly</Button>
          {!shown && !noSound && !paid && <Button variant="quiet" small onClick={() => setShown(true)}><span className="sr-only">Show </span>Kana</Button>}
        </div>
        <p role="status" className={noSound && !paid ? "mt-3" : "sr-only"}>{noSound && !paid && "We could not play the sound, so here is the price in kana."}</p>
        {(shown || noSound || paid) && <p lang="ja" className="mt-2 font-kana text-2xl leading-tight font-semibold">{sayPrice(price)}</p>}
      </TamaAsks>

      <section aria-label="On the tray" className="px bg-[#C08A5A] p-2 text-cocoa">
        <p className="flex justify-between gap-4 bg-[#FFF3DC] px-3 py-1.5 text-lg font-bold"><span>On the tray</span><span>{yen(total)}</span></p>
        <ul className="flex min-h-16 flex-wrap items-center gap-2.5 p-2.5 playing:min-h-14 playing:p-1.5">
          {tray.map((money, i) => (
            <li key={i}>
              <Piece small money={money} label={`Take back ${yen(money)}`} disabled={paid} onClick={() => setTray(tray.filter((_, at) => at !== i))} />
            </li>
          ))}
          {tray.length === 0 && <li className="font-bold">Tap your money below to put it here.</li>}
        </ul>
      </section>

      {!paid && (
        <>
          <section aria-label="Your money">
            <ul className="flex flex-wrap items-center gap-3 playing:gap-2.5">
              {MONEY.map((money) => (
                <li key={money}>
                  <Piece money={money} label={`Put down ${yen(money)}`} disabled={tray.length === MOST_PIECES} onClick={() => setTray([...tray, money].sort((a, b) => b - a))} />
                </li>
              ))}
              <li className="min-w-28 flex-1"><Button full disabled={tray.length === 0} onClick={pay}>Pay</Button></li>
            </ul>
          </section>
        </>
      )}
      <Verdict right={paid ? right : null}>
        <strong>{right ? "Right." : "Not quite."}</strong>{" "}
        {right ? `It was ${yen(price)}.` : `It was ${yen(price)}. You paid ${yen(total)}.`}
      </Verdict>
      {paid && <ActionBar><Button full ref={next} onClick={goOn}>{index + 1 === round.length ? "Finish" : "Next price"}</Button></ActionBar>}
    </div>
  );
}

const NOTE = { 10_000: "bg-[#E9CDA4]", 5_000: "bg-[#DCCEFC]", 1_000: "bg-[#BFD8EE]" } as Record<Money, string>;

/** A note or a coin. */
export function Piece({ money, label, small = false, ...props }: { money: Money; label: string; /** On the tray. */ small?: boolean; disabled: boolean; onClick: () => void }) {
  if (isNote(money)) {
    return (
      <button type="button" aria-label={label} {...props} className={cn("flex items-center justify-center px-key pb-1 font-black text-cocoa", small ? "h-11 px-2.5" : "h-13 px-4 text-lg", NOTE[money])}>
        {money.toLocaleString("en-US")}
      </button>
    );
  }
  return (
    <button type="button" aria-label={label} {...props} className={cn("relative flex items-center justify-center font-black text-cocoa transition enabled:hover:-translate-y-0.5 enabled:active:translate-y-0.5", small ? "size-12 text-[15px]" : money === 500 ? "size-16 text-lg" : "size-14")}>
      <Pixels picture={coinArt(money)} className="absolute inset-0 size-full" />
      <span className={cn("relative", money === 50 && "mt-3")}>{money}</span>
    </button>
  );
}
