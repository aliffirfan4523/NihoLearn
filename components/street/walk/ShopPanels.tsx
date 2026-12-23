"use client";

import { useEffect, useRef, useState } from "react";
import { Piece } from "@/components/practice/ShopTill";
import { Pixels } from "@/components/street/Pixels";
import { Verdict } from "@/components/street/TamaAsks";
import { GamePanel, PANEL_SIDES } from "@/components/street/walk/GamePanel";
import { Reward } from "@/components/street/walk/Reward";
import { Line } from "@/components/street/walk/TalkPanel";
import { Button } from "@/components/ui/Button";
import { playJapaneseAudio } from "@/lib/audio";
import { kanaToRomaji } from "@/lib/japanese-utils";
import { sayPrice, totalOf, yen, type Money } from "@/lib/practice/till";
import { GIFTS, GOODS, LIKES, type GoodId } from "@/lib/street/goods";
import type { LookId } from "@/lib/street/people-art";
import { dayOf, give, isFriend, priceFor, type Gain, type TownSave } from "@/lib/street/save";
import { goodArt } from "@/lib/street/town-art";
import { HERE_YOU_ARE, thanksFor, TOWNSFOLK, type TownspersonId } from "@/lib/street/townsfolk";
import { cn } from "@/lib/utils";

const COINS: Money[] = [500, 100, 50, 10];
const MOST_PIECES = 10;

/** The tray on the counter and the coins to put on it. */
export function PayTray({ tray, setTray, paid, pay }: { tray: Money[]; setTray: (tray: Money[]) => void; /** The money is down, so nothing moves any more. */ paid: boolean; pay: () => void }) {
  return (
    <>
      <section aria-label="On the tray" className="px bg-[#C08A5A] p-1 text-cocoa">
        <p className="flex justify-between gap-4 bg-[#FFF3DC] px-3 text-[16px] font-bold"><span>On the tray</span><span>{yen(totalOf(tray))}</span></p>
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
    </>
  );
}

/** Buying one thing with your own money: hear the price, put it down. */
export function BuyPanel({ good, seller, name, save, buy, close }: { good: GoodId; seller: LookId; name: string; save: TownSave; buy: () => Gain; close: () => void }) {
  const { word, romaji, meaning, use, price: usual } = GOODS[good];
  const [price] = useState(() => priceFor(save, good, seller));
  const [tray, setTray] = useState<Money[]>([]);
  const [shown, setShown] = useState(false);
  const [wrong, setWrong] = useState(false);
  const [gain, setGain] = useState<Gain | null>(null);
  const next = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    playJapaneseAudio(`${sayPrice(price)}です。`, { speaker: seller, onError: () => setShown(true) });
  }, [price, seller]);
  useEffect(() => {
    if (gain) next.current?.focus();
  }, [gain]);
  const hear = (rate?: number) => playJapaneseAudio(`${sayPrice(price)}です。`, { speaker: seller, rate, onError: () => setShown(true) });

  function pay() {
    if (totalOf(tray) === price) {
      setWrong(false);
      setGain(buy());
      playJapaneseAudio("ありがとう ございます。", { speaker: seller, onError: () => {} });
      return;
    }
    // The price is written out, and the money goes back for another try.
    setWrong(true);
    setShown(true);
    setTray([]);
  }

  return (
    <GamePanel look={seller} title={name} turn={0} turns={0} aside={<p className="text-[15px] font-bold whitespace-nowrap">You have {yen(save.money)}</p>} close={close}>
      <div className={PANEL_SIDES}>
        <div className="flex flex-col gap-2">
          <p className="flex items-center gap-3 text-[17px] leading-tight">
            <Pixels picture={goodArt(good)} className="h-10 w-auto shrink-0" />
            <span><span lang="ja" className="font-kana text-[22px] font-semibold whitespace-nowrap">{word}</span> <span data-romaji>{romaji}, </span>{meaning}</span>
          </p>
          {!gain && (
            <div className="flex items-center gap-3">
              <Button variant="second" className="min-h-11 px-3 pt-1.5 pb-2.5" onClick={() => hear()}>Again</Button>
              <Button variant="second" className="min-h-11 px-3 pt-1.5 pb-2.5" onClick={() => hear(0.6)}>Slowly</Button>
              {!shown && <button type="button" onClick={() => setShown(true)} className="min-h-11 font-bold text-main underline underline-offset-4"><span className="sr-only">Show </span>Kana</button>}
            </div>
          )}
          {(shown || gain) && <p className="leading-tight"><span lang="ja" className="font-kana text-[21px] font-semibold">{sayPrice(price)}</span> <span data-romaji className="text-[15px]">{kanaToRomaji(sayPrice(price).replace("えん", ""))} en</span></p>}
          {price < usual && <p className="text-[15px] leading-snug">A friend&apos;s price. Others pay {yen(usual)}.</p>}
        </div>
        {gain ? (
          <div className="flex flex-col items-start gap-3">
            <Verdict right><strong>{use === "meal" ? "You ate " : "You bought "}{meaning}.</strong> {use === "wear" ? "Tama puts it on." : use === "gift" ? "It is in your bag. Someone may like it." : "That was good!"}</Verdict>
            <Reward gain={gain} />
            <Button ref={next} className="min-h-12 px-5 pt-2 pb-3" onClick={close}>Done</Button>
          </div>
        ) : (
          <div className="flex flex-col gap-2.5">
            <PayTray tray={tray} setTray={(money) => { setTray(money); setWrong(false); }} paid={false} pay={pay} />
            <p role="status" className={cn("text-[15px] font-bold", !wrong && "sr-only")}>{wrong && `Not quite. It costs ${yen(price)}. Try again.`}</p>
          </div>
        )}
      </div>
    </GamePanel>
  );
}

/** Choosing a gift from the bag. */
export function GiftPanel({ who, name, save, settle, close }: { who: LookId; name: string; save: TownSave; settle: (change: (save: TownSave) => [TownSave, Gain]) => Gain; close: () => void }) {
  const [given, setGiven] = useState<{ gift: GoodId; gain: Gain } | null>(null);
  const [friend] = useState(() => isFriend(save, who));
  const done = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (given) done.current?.focus();
  }, [given]);
  const person = who in TOWNSFOLK ? TOWNSFOLK[who as TownspersonId] : null;
  const thanks = (gift: GoodId) => thanksFor((friend && !person?.formal) || person?.child === true, { loved: LIKES[who] === gift, rough: who === "kuroda" || who === "tetsu" });

  function hand(gift: GoodId) {
    setGiven({ gift, gain: settle((now) => give(now, who, gift, dayOf())) });
    playJapaneseAudio(thanks(gift).japanese, { speaker: who, onError: () => {} });
  }
  return (
    <GamePanel look={who} title={`A gift for ${name}`} turn={0} turns={0} close={close}>
      {given ? (
        <div className={PANEL_SIDES}>
          <div className="flex flex-col gap-1.5">
            <p className="flex items-center gap-3"><Pixels picture={goodArt(given.gift)} className="h-9 w-auto" /><span className="text-[15px]">You say</span> <Line said={HERE_YOU_ARE} /></p>
            <Line said={thanks(given.gift)} />
            <p className="text-[16px]">{thanks(given.gift).english}</p>
          </div>
          <div className="flex flex-col items-start gap-3">
            <Reward gain={given.gain} />
            <Button ref={done} className="min-h-12 px-5 pt-2 pb-3" onClick={close}>Done</Button>
          </div>
        </div>
      ) : (
        <>
          <ul aria-label="Your gifts" className="grid grid-cols-2 gap-2.5 @[560px]:grid-cols-3">
            {GIFTS.filter((id) => save.bag[id]).map((id) => (
              <li key={id}>
                <button type="button" onClick={() => hand(id)} className="px-key flex min-h-12 w-full items-center gap-2.5 bg-sheet px-2.5 pt-1 pb-2 text-left leading-tight">
                  <Pixels picture={goodArt(id)} className="h-7 w-auto shrink-0" />
                  <span><span lang="ja" className="block font-kana text-[17px] font-semibold">{GOODS[id].word}</span><span className="text-[13px]">{GOODS[id].meaning}, {save.bag[id]} left</span></span>
                </button>
              </li>
            ))}
          </ul>
          <p className="text-[15px]">Everyone likes one thing best. One gift a day.</p>
        </>
      )}
    </GamePanel>
  );
}
