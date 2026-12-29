"use client";

import { pawPrint } from "@/lib/street/scenery";
import { Art, Card, CORAL, Finger, glide, GOLD, Scene, tapped, useClock, Word } from "./kit";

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
