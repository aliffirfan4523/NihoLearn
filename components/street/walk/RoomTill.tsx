"use client";

import { useEffect, useRef, useState } from "react";
import { logPractice } from "@/components/practice/log-practice";
import { Piece } from "@/components/practice/ShopTill";
import { Pixels } from "@/components/street/Pixels";
import { Verdict } from "@/components/street/TamaAsks";
import { GamePanel, GameResult, PANEL_SIDES } from "@/components/street/walk/GamePanel";
import type { WalkHouse } from "@/components/street/walk/houses";
import { Button } from "@/components/ui/Button";
import { playJapaneseAudio } from "@/lib/audio";
import { kanaToRomaji } from "@/lib/japanese-utils";
import { sayPrice, totalOf, yen, type Money } from "@/lib/practice/till";
import { HOSTS, shopPrices, type Host } from "@/lib/street/neighbours";
import { findThing } from "@/lib/street/people";
import { thingArt } from "@/lib/street/room-art";
import { useStudyTimer } from "@/lib/use-study-timer";
import { cn } from "@/lib/utils";

const COINS: Money[] = [500, 100, 50, 10];
const MOST_PIECES = 10;

/** Three things to buy at the counter: hear the price, put the money down. */
export function RoomTill({ house, close }: { house: WalkHouse; close: () => void }) {
  const { goods, name } = HOSTS[house.id] as Extract<Host, { game: "till" }>;
  const [round, setRound] = useState(() => shopPrices(house.open));
  const [turn, setTurn] = useState(0);
  const [tray, setTray] = useState<Money[]>([]);
  const [shown, setShown] = useState(false);
  const [noSound, setNoSound] = useState(false);
  const [paid, setPaid] = useState(false);
  const [missed, setMissed] = useState<number[]>([]);
  const next = useRef<HTMLButtonElement>(null);
  const minutes = useStudyTimer();
  const price = round[turn];
  const total = totalOf(tray);
  const right = paid && total === price;

  useEffect(() => {
    if (price) playJapaneseAudio(sayPrice(price), { onError: () => setNoSound(true) });
  }, [price]);
  useEffect(() => {
    if (paid) next.current?.focus();
  }, [paid]);

  function hear(rate?: number) {
    setNoSound(false);
    playJapaneseAudio(sayPrice(price), { rate, onError: () => setNoSound(true) });
  }
  function pay() {
    setPaid(true);
    if (total !== price) setMissed([...missed, price]);
  }
  function goOn() {
    if (turn + 1 === round.length) logPractice({ activity: "street-till", minutes: minutes(), right: round.length - missed.length, total: round.length });
    setTurn(turn + 1);
    setTray([]);
    setShown(false);
    setNoSound(false);
    setPaid(false);
  }
  function again() {
    setRound(shopPrices(house.open));
    setMissed([]);
    setTurn(0);
  }

  const frame = { look: `host-${house.id}` as const, title: name, turn, turns: round.length, close };
  if (price === undefined) {
    return (
      <GamePanel {...frame}>
        <GameResult right={round.length - missed.length} turns={round.length} missed={missed.map((p) => [sayPrice(p), yen(p)])} href="/practice/shop-till" again={again} close={close} />
      </GamePanel>
    );
  }

  const { thing } = findThing(goods[turn])!;
  const inKana = shown || noSound || paid;
  return (
    <GamePanel {...frame}>
      <div className={PANEL_SIDES}>
        <div className="flex flex-col gap-2">
          <p className="flex items-center gap-3 text-[17px]">
            <Pixels picture={thingArt(thing.art, true)} className="h-9 w-auto shrink-0" />
            <span lang="ja" className="font-kana text-[22px] font-semibold whitespace-nowrap">{thing.word}</span>
            <span role="status">{noSound && !paid ? "No sound. It costs:" : "How much is it?"}</span>
          </p>
          <div className="flex items-center gap-3">
            <Button variant="second" className="min-h-11 px-3 pt-1.5 pb-2.5" onClick={() => hear()}>Again</Button>
            <Button variant="second" className="min-h-11 px-3 pt-1.5 pb-2.5" onClick={() => hear(0.6)}>Slowly</Button>
            {!inKana && <button type="button" onClick={() => setShown(true)} className="min-h-11 font-bold text-main underline underline-offset-4"><span className="sr-only">Show </span>Kana</button>}
          </div>
          {inKana && <p className="leading-tight"><span lang="ja" className="font-kana text-[21px] font-semibold">{sayPrice(price)}</span> <span data-romaji className="text-[15px]">{kanaToRomaji(sayPrice(price).replace("えん", ""))} en</span></p>}
        </div>

        <div className="flex flex-col gap-2.5">
          <section aria-label="On the tray" className="px bg-[#C08A5A] p-1 text-cocoa">
            <p className="flex justify-between gap-4 bg-[#FFF3DC] px-3 text-[16px] font-bold"><span>On the tray</span><span>{yen(total)}</span></p>
            {/* Ten coins fit side by side, each a little smaller. */}
            <ul className="flex min-h-14 items-center gap-0.5 px-2">
              {tray.map((money, i) => <li key={i} className={cn("max-w-12 min-w-0 flex-1 [&>button]:aspect-square [&>button]:h-auto [&>button]:w-full", tray.length > 6 && "[&>button]:text-[12px]")}><Piece small money={money} label={`Take back ${yen(money)}`} disabled={paid} onClick={() => setTray(tray.filter((_, at) => at !== i))} /></li>)}
              {tray.length === 0 && <li className="px-1 text-[15px] font-bold">Tap your coins to pay.</li>}
            </ul>
          </section>
          {!paid && (
            <ul aria-label="Your money" className="flex items-center gap-2.5">
              {COINS.map((money) => <li key={money}><Piece small money={money} label={`Put down ${yen(money)}`} disabled={tray.length === MOST_PIECES} onClick={() => setTray([...tray, money].sort((a, b) => b - a))} /></li>)}
              <li className="flex-1"><Button full className="min-h-12 px-2 pt-2 pb-3" disabled={tray.length === 0} onClick={pay}>Pay</Button></li>
            </ul>
          )}
          <div className={paid ? "flex items-center gap-3 [&>[role=status]]:flex-1 [&>[role=status]]:py-2 [&>[role=status]]:leading-snug" : "contents"}>
            <Verdict right={paid ? right : null}><strong>{right ? "Right." : "Not quite."}</strong> It was {yen(price)}.</Verdict>
            {paid && <Button ref={next} className="min-h-12 px-4 pt-2 pb-3" onClick={goOn}>{turn + 1 === round.length ? "Finish" : "Next"}</Button>}
          </div>
        </div>
      </div>
    </GamePanel>
  );
}
