"use client";

import { Card, COCOA, CREAM, Finger, glide, GOLD, Key, Scene, tapped, useClock, Word } from "./kit";

const RUN = [
  { kana: "か", sound: "ka" },
  { kana: "ぬ", sound: "nu" },
  { kana: "し", sound: "shi" },
  { kana: "ほ", sound: "ho" },
];
const KEYS = ["a", "i", "u", "o", "k", "s", "n", "h"];
const keyX = (letter: string) => 6 + KEYS.indexOf(letter) * 24;
const TURN = 2400;

/** A finger types the sound of each letter as it comes, against the clock. */
export function KanaSpeedDemo() {
  const t = useClock(RUN.length * TURN, 1800);
  const u = t % TURN;
  const at = Math.floor(t / TURN);
  const { kana, sound } = RUN[at];
  const taps = [...sound].map((_, i) => 600 + i * 380);
  const typed = sound.slice(0, taps.filter((tap) => u >= tap).length);
  const done = u >= taps[taps.length - 1] + 250;
  const before = RUN[(at + RUN.length - 1) % RUN.length].sound;
  const finger = glide(u, [
    [0, keyX(before.slice(-1)) + 11, 100],
    ...[...sound].map((letter, i): [number, number, number] => [taps[i], keyX(letter) + 11, 100]),
  ]);
  const step = u < 500 ? 1 : done ? 3 : 2;
  return (
    <Scene colour="#FFC2CF" step={step} caption={["Read the letter", "Type its sound", "Next one. You have 60 seconds"][step - 1]}
      finger={
        <Finger at={finger} down={tapped(u, ...taps)} />
      }
    >
      <g key={kana} className="demo-flip">
        <Card x={74} y={6} w={52} h={48} fill={done ? GOLD : "#FFFFFF"} />
        <Word x={100} y={31} size={33}>{kana}</Word>
      </g>
      <Card x={52} y={62} w={96} h={18} />
      <Word x={100} y={71.5} size={13} latin>{typed}</Word>
      <Card x={156} y={8} w={32} h={20} fill={CREAM} />
      <Word x={172} y={18.5} size={12} latin>{12 + at + (done ? 1 : 0)}</Word>
      {KEYS.map((letter) => (
        <Key key={letter} x={keyX(letter)} y={90} w={20} h={18} size={11} down={taps.some((tap, i) => sound[i] === letter && tapped(u, tap))}>{letter}</Key>
      ))}
      <rect x={6} y={114} width={188} height={4} fill={CREAM} />
      <rect x={6} y={114} width={188 * (1 - t / (RUN.length * TURN))} height={4} fill={COCOA} />
    </Scene>
  );
}
