"use client";

import { bigTama } from "@/lib/street/scenery";
import { kanaPaths } from "@/lib/strokes";
import { referenceStrokes } from "@/lib/strokes/judge";
import { Art, Card, COCOA, CORAL, CREAM, Finger, glide, GOLD, INK, Key, Pop, Scene, share, tapped, useClock, Word, type Point } from "./kit";

/** A practice square with its dashed guides, `side` wide, holding a letter's strokes. */
function Square({ x, y, side, children }: { x: number; y: number; side: number; children: React.ReactNode }) {
  return (
    <>
      <Card x={x} y={y} w={side} h={side} />
      <g transform={`translate(${x} ${y}) scale(${side / 109})`}>
        <path d="M54.5 0V109M0 54.5H109" stroke="#A98BEB" strokeWidth={1} strokeDasharray="3 3" />
        {children}
      </g>
    </>
  );
}

/** A stroke as far as it has been written, `done` from 0 to 1. */
function Stroke({ d, done, colour = INK }: { d: string; done: number; colour?: string }) {
  if (done <= 0) return null;
  return <path className="demo-ink" d={d} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - done} stroke={colour} strokeWidth={7} />;
}

const LOST = [
  { kana: "き", sound: "ki", gone: 2 },
  { kana: "ね", sound: "ne", gone: 1 },
  { kana: "あ", sound: "a", gone: 1 },
];
const LETTER = 4400;

/** A finger draws the missing stroke back where it belongs. */
export function MissingStrokeDemo() {
  const t = useClock(LOST.length * LETTER, 3200);
  const u = t % LETTER;
  const { kana, sound, gone } = LOST[Math.floor(t / LETTER)];
  const line = referenceStrokes(kana)[gone];
  const drawn = share(u, 1700, 3000);
  /** The point of the stage a part of the way along the missing stroke. */
  const along = (part: number): Point => {
    const at = part * (line.length - 1);
    const i = Math.floor(at);
    const next = line[Math.min(i + 1, line.length - 1)];
    return [48 + (104 / 109) * (line[i][0] + (next[0] - line[i][0]) * (at - i)), 8 + (104 / 109) * (line[i][1] + (next[1] - line[i][1]) * (at - i))];
  };
  const rest: Point = [172, 92];
  const finger =
    u < 1700 ? glide(u, [[0, ...rest], [900, ...rest], [1600, ...along(0)]])
    : u < 3000 ? along(drawn)
    : glide(u, [[3000, ...along(1)], [3700, ...rest]]);
  const step = u < 1000 ? 1 : u < 3100 ? 2 : 3;
  return (
    <Scene colour="#FFD98A" step={step} caption={["One stroke is gone", "Draw it with your finger", "Right. On to the next letter"][step - 1]}
      finger={
        <Finger at={finger} down={u >= 1600 && u < 3000} />
      }
    >
      <Square x={48} y={8} side={104}>
        {kanaPaths[kana].map((d, i) => (i === gone ? null : <path key={i} d={d} stroke={INK} strokeWidth={7} />))}
        <Stroke d={kanaPaths[kana][gone]} done={drawn} colour={CORAL} />
      </Square>
      <Card x={12} y={47} w={26} h={26} fill={CREAM} />
      <Word x={25} y={60} size={13} latin>{sound}</Word>
      {u >= 3100 && (
        <g key={kana}>
          <g className="demo-in">
            <Card x={162} y={47} w={28} h={26} fill={CORAL} />
            <Word x={176} y={60} size={14} latin>+1</Word>
          </g>
          <Pop x={176} y={60} fill={GOLD} />
        </g>
      )}
    </Scene>
  );
}

// What Tama does with each letter: the order the strokes go down, one drawn from the wrong end, and the right mark.
const LESSONS = [
  { kana: "い", order: [1, 0], back: -1, mark: 1 },
  { kana: "こ", order: [0, 1], back: 1, mark: 2 },
  { kana: "り", order: [0, 1], back: -1, mark: 0 },
];
const ANSWERS = ["Well done", "Wrong order", "Direction"];
const LESSON = 5200;

/** Tama writes a letter, and a finger marks it. */
export function TeachTamaDemo() {
  const t = useClock(LESSONS.length * LESSON, 4000);
  const u = t % LESSON;
  const lesson = LESSONS[Math.floor(t / LESSON)];
  const marked = u >= 3300;
  const right = lesson.mark === 0;
  const step = u < 2200 ? 1 : u < 3700 ? 2 : 3;
  const chip = 35 + lesson.mark * 64;
  return (
    <Scene colour="#DCCEFC" step={step} caption={["Watch Tama write", "Tap how Tama did", right ? "Tama is happy" : "Then show Tama the right way"][step - 1]}
      finger={
        <Finger at={glide(u, [[0, 186, 66], [2300, 186, 66], [3200, chip, 105], [4300, chip, 105], [5000, 186, 66]])} down={tapped(u, 3200)} />
      }
    >
      <g key={marked ? "marked" : "watching"} className={marked && right ? "demo-hop" : undefined}>
        <Art picture={bigTama(marked ? (right ? "happy" : "sad") : "look")} x={8} y={18} scale={1.9} />
      </g>
      <Square x={98} y={6} side={84}>
        {lesson.order.map((stroke, turn) => {
          const done = share(u, 300 + turn * 850, 1000 + turn * 850);
          const d = kanaPaths[lesson.kana][stroke];
          // Drawn from the wrong end, the line grows from its own finish.
          return stroke === lesson.back ? (
            done > 0 && <path key={stroke} className="demo-ink" d={d} pathLength={1} strokeDasharray={1} strokeDashoffset={done - 1} stroke={INK} strokeWidth={7} />
          ) : (
            <Stroke key={stroke} d={d} done={done} />
          );
        })}
        {/* Once marked, red numbers show where each stroke should start, and in what order. */}
        {marked && !right && referenceStrokes(lesson.kana).map(([[x, y]], i) => (
          <g key={i} className="demo-in">
            <circle cx={x} cy={y} r={8} fill="#B5203C" />
            <Word x={x} y={y} size={11} fill="#FFFFFF" latin>{i + 1}</Word>
          </g>
        ))}
      </Square>
      {ANSWERS.map((answer, i) => (
        <Key key={answer} x={6 + i * 64} y={96} w={58} h={18} size={8.5} down={marked && i === lesson.mark}>{answer}</Key>
      ))}
    </Scene>
  );
}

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
