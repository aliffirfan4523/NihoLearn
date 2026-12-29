"use client";

import { coinArt } from "@/lib/practice/coin-art";
import { sayPrice, type Money } from "@/lib/practice/till";
import { pawPrint } from "@/lib/street/scenery";
import { Art, Card, CORAL, CREAM, Finger, glide, GOLD, INK, Key, Pop, Scene, share, tapped, useClock, Word } from "./kit";

const PRICE = 380;
// Where each coin lies in your money, and when the finger takes one.
const PURSE: { coin: Money; x: number }[] = [{ coin: 100, x: 18 }, { coin: 50, x: 56 }, { coin: 10, x: 94 }];
const TAPS: [at: number, coin: Money][] = [[1700, 100], [2150, 100], [2600, 100], [3200, 50], [3800, 10], [4250, 10], [4700, 10]];
const PAY = 5600;
const purseX = (coin: Money) => PURSE.find((spot) => spot.coin === coin)!.x;

/** A price is said, a finger taps coins onto the tray, then Pay. */
export function ShopTillDemo() {
  const t = useClock(7400, 6200);
  const down = TAPS.filter(([at]) => t >= at);
  const total = down.reduce<number>((sum, [, coin]) => sum + coin, 0);
  const paid = t >= PAY + 200;
  const step = t < 1300 ? 1 : t < 5000 ? 2 : 3;
  return (
    <Scene colour="#FFC2CF" step={step} caption={["Hear the price", "Tap money onto the tray", "Then tap Pay"][step - 1]}
      finger={
        <Finger
          at={glide(t, [
            [0, 186, 72],
            [900, 186, 72],
            ...TAPS.map(([at, coin]): [number, number, number] => [at, purseX(coin) + 16, 103]),
            [5000, 110, 103],
            [PAY, 168, 103],
            [6400, 168, 103],
            [7100, 186, 72],
          ])}
          down={tapped(t, PAY, ...TAPS.map(([at]) => at))}
        />
      }
    >
      <Card x={16} y={7} w={168} h={25} fill={paid ? GOLD : "#FFFFFF"} />
      {/* A speaker, sounding while the price is said. */}
      <path d="M24 16h4l5-5v17l-5-5h-4z" fill={INK} />
      {t < 1300 && <path d={t % 400 < 200 ? "M37 15q3 4.5 0 9" : "M37 15q3 4.5 0 9M41 12q6 7.5 0 15"} stroke={INK} strokeWidth={1.5} />}
      <Word x={108} y={20} size={10.5}>{sayPrice(PRICE)}</Word>
      <Card x={10} y={39} w={180} h={39} fill="#C08A5A" />
      <rect x={13} y={42} width={174} height={12} fill={CREAM} />
      <Word x={18} y={48.5} size={8} anchor="start" latin>On the tray</Word>
      <Word x={182} y={48.5} size={9} anchor="end" latin>{`¥${total}`}</Word>
      {PURSE.map(({ coin, x }) => (
        <g key={coin}>
          <Art picture={coinArt(coin)} x={x} y={88} scale={1.4} />
          <Word x={x + 12.6} y={coin === 50 ? 104 : 101} size={8.5} latin>{coin}</Word>
        </g>
      ))}
      {/* Each coin tapped flies up to its place on the tray. */}
      {down.map(([at, coin], i) => {
        const p = share(t, at, at + 300);
        const x = purseX(coin) + (16 + i * 24 - purseX(coin)) * p;
        const y = 88 + (57 - 88) * p;
        return (
          <g key={at}>
            <Art picture={coinArt(coin)} x={x} y={y} />
            <Word x={x + 9} y={coin === 50 ? y + 12 : y + 9.5} size={coin === 100 ? 6.5 : 7.5} latin>{coin}</Word>
          </g>
        );
      })}
      <Key x={142} y={91} w={46} h={20} fill={CORAL} down={tapped(t, PAY)}>Pay</Key>
      {paid && <Pop x={100} y={20} fill={CORAL} />}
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
// Each card the finger turns: when, and until when it stays up. One wrong guess shows what happens then.
const TURNS: [card: number, at: number, until: number][] = [
  [0, 900, Infinity], [6, 1800, Infinity],
  [2, 3200, 4900], [1, 4100, 4900],
  [2, 5700, Infinity], [5, 6500, Infinity],
  [7, 7400, Infinity], [1, 8200, Infinity],
  [3, 9100, Infinity], [4, 9900, Infinity],
];
const place = (card: number): [number, number] => [8 + (card % 4) * 48, 10 + Math.floor(card / 4) * 54];

/** A finger turns cards two at a time until every letter has met its sound. */
export function PairsDemo() {
  const t = useClock(11400, 2400);
  const step = t < 2900 ? 1 : t < 5300 ? 2 : 3;
  return (
    <Scene colour="#A98BEB" step={step} caption={["Turn over two cards", "Not a pair? They turn back", "Match them all in few turns"][step - 1]}
      finger={
        <Finger
          at={glide(t, [
            [0, 188, 100],
            ...TURNS.map(([card, at]): [number, number, number] => [at, place(card)[0] + 26, place(card)[1] + 30]),
            [10800, 188, 100],
          ])}
          down={tapped(t, ...TURNS.map(([, at]) => at))}
        />
      }
    >
      {CARDS.map(({ face, pair }, i) => {
        const [x, y] = place(i);
        const shown = TURNS.some(([card, at, until]) => card === i && t >= at && t < until);
        const found = CARDS.every((card, other) => card.pair !== pair || TURNS.some(([turned, at, until]) => turned === other && until === Infinity && t >= at));
        const japanese = /[ぁ-ん]/.test(face);
        return (
          <g key={`${i} ${shown} ${found}`} className={found ? "demo-hop" : "demo-flip"}>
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
