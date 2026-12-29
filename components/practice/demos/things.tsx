"use client";

import { coinArt } from "@/lib/practice/coin-art";
import { sayPrice, type Money } from "@/lib/practice/till";
import { pawPrint } from "@/lib/street/scenery";
import { Art, Card, CORAL, CREAM, GOLD, INK, Pop, Scene, useBeat, Word } from "./kit";

const PRICE = 380;
const COINS: Money[] = [100, 100, 100, 50, 10, 10, 10];

/** A price is said, and coins land on the tray until it is paid. */
export function ShopTillDemo() {
  // Three beats longer than the coins, so the paid tray stays a while.
  const beat = useBeat(COINS.length + 4, 480, COINS.length);
  const down = COINS.slice(0, beat);
  const total = down.reduce<number>((sum, coin) => sum + coin, 0);
  const paid = total === PRICE;
  return (
    <Scene colour="#FFC2CF">
      <Card x={16} y={9} w={168} h={28} fill={paid ? GOLD : "#FFFFFF"} />
      <path d="M38 37h12v6h-6v-3h-6z" fill={paid ? GOLD : "#FFFFFF"} stroke={INK} strokeWidth={1} />
      <Word x={100} y={23.5} size={11.5}>{sayPrice(PRICE)}</Word>
      <Card x={14} y={55} w={172} h={57} fill="#C08A5A" />
      <rect x={18} y={59} width={164} height={15} fill={CREAM} />
      <Word x={23} y={67} size={8.5} anchor="start" latin>On the tray</Word>
      <Word x={177} y={67} size={10} anchor="end" latin>{`¥${total}`}</Word>
      {down.map((coin, i) => (
        <g key={i} className="demo-drop">
          <Art picture={coinArt(coin)} x={21 + i * 23} y={83} scale={1.15} />
          <Word x={31.4 + i * 23} y={coin === 50 ? 96 : 93.5} size={coin === 100 ? 7.5 : 8.5} latin>{coin}</Word>
        </g>
      ))}
      {paid && <Pop x={100} y={23} fill={CORAL} />}
    </Scene>
  );
}

// Where each card lies, and which pair it belongs to.
const CARDS = [
  { face: "あ", pair: 0 },
  { face: "ki", pair: 2 },
  { face: "ね", pair: 1 },
  { face: "yu", pair: 3 },
  { face: "ゆ", pair: 3 },
  { face: "ne", pair: 1 },
  { face: "a", pair: 0 },
  { face: "き", pair: 2 },
];
// The cards in the order they are turned.
const TURNS = [0, 6, 2, 5, 7, 1, 4, 3];

/** Cards turned two at a time until every letter has met its sound. */
export function PairsDemo() {
  const beat = useBeat(TURNS.length + 3, 650, 4);
  const up = TURNS.slice(0, beat);
  return (
    <Scene colour="#A98BEB">
      {CARDS.map(({ face, pair }, i) => {
        const x = 8 + (i % 4) * 48;
        const y = 10 + Math.floor(i / 4) * 54;
        const shown = up.includes(i);
        const found = shown && CARDS.every((card, at) => card.pair !== pair || up.includes(at));
        const japanese = /[ぁ-ん]/.test(face);
        return (
          <g key={`${i} ${shown}`} className={found ? "demo-hop" : "demo-flip"}>
            <Card x={x} y={y} w={40} h={46} fill={!shown ? CORAL : found ? GOLD : "#FFFFFF"} />
            {shown ? (
              <Word x={x + 20} y={y + 24} size={japanese ? 25 : 18} latin={!japanese}>{face}</Word>
            ) : (
              <Art picture={pawPrint()} x={x + 9.5} y={y + 13} scale={1.5} />
            )}
          </g>
        );
      })}
    </Scene>
  );
}
