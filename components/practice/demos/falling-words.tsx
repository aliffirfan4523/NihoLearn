"use client";

import { bigTama } from "@/lib/street/scenery";
import { Art, Card, CORAL, Finger, glide, GOLD, INK, Key, Pop, Scene, share, tapped, useClock, Word } from "./kit";

const LANTERNS = [
  { kana: "こ", sound: "ko", lane: 60 },
  { kana: "ぬ", sound: "nu", lane: 112 },
  { kana: "は", sound: "ha", lane: 164 },
];
const BUTTONS = ["nu", "ha", "ko"];
const buttonX = (sound: string) => 16 + BUTTONS.indexOf(sound) * 64;
const CATCH = 2200;
const ROUND = CATCH * LANTERNS.length;
const STARS = [[14, 34], [70, 10], [128, 24], [188, 40], [22, 70], [176, 76], [132, 56], [66, 50]];

/** Lanterns coming down, and a finger tapping the sound of the lowest before it lands. */
export function FallingWordsDemo() {
  const t = useClock(ROUND, 1500);
  // Lantern i is caught at the end of turn i, then starts again from the top.
  const lanterns = LANTERNS.map((lantern, i) => {
    const since = (t - (i + 1) * CATCH + 2 * ROUND) % ROUND;
    return { ...lantern, since, caught: since >= ROUND - 500 };
  });
  const turn = Math.floor(t / CATCH);
  const u = t % CATCH;
  const next = LANTERNS[turn];
  const last = LANTERNS[(turn + LANTERNS.length - 1) % LANTERNS.length];
  const tap = CATCH - 500;
  return (
    <Scene colour="#3A2A78" step={turn + 1} caption={["Words fall toward Tama", "Tap the sound before it lands", "Miss three and it is over"][turn]}
      finger={
        <Finger at={glide(u, [[0, buttonX(last.sound) + 26, 108], [tap - 700, buttonX(last.sound) + 26, 108], [tap, buttonX(next.sound) + 26, 108]])} down={tapped(u, tap)} />
      }
    >
      {STARS.map(([x, y]) => (
        <rect key={`${x} ${y}`} x={x} y={y} width={2} height={2} fill="#E0D2FF" />
      ))}
      <path d="M0 89H200V92H0Z" fill="#150C33" />
      {lanterns.map(({ kana, lane, since, caught }) =>
        caught ? (
          <Pop key={`${kana} pop`} x={lane} y={54} fill={GOLD} />
        ) : (
          <g key={kana} transform={`translate(${lane} ${-2 + (since / (ROUND - 500)) * 46})`}>
            <path d="M-6 -3h12v3h-12z" fill={INK} />
            <Card x={-15} y={1} w={30} h={20} fill={kana === next.kana ? CORAL : "#FFFFFF"} />
            <path d="M-3 23h6v5h-6z" fill={GOLD} />
            <Word x={0} y={11.5} size={14}>{kana}</Word>
          </g>
        ),
      )}
      <g className="demo-glide" style={{ transform: `translate(${last.lane + (next.lane - last.lane) * share(u, 0, 350)}px, 0)` }}>
        <Art picture={bigTama("happy")} x={-13} y={63} scale={0.7} />
      </g>
      {[0, 1, 2].map((i) => (
        <path key={i} transform={`translate(${6 + i * 11} 6)`} d="M1 0h2v1h2V0h2v1h1v3H7v1H6v1H5v1H3V6H2V5H1V4H0V1h1z" fill={CORAL} />
      ))}
      {BUTTONS.map((sound) => (
        <Key key={sound} x={buttonX(sound)} y={97} w={40} h={18} size={11} down={sound === next.sound && tapped(u, tap)}>{sound}</Key>
      ))}
    </Scene>
  );
}
