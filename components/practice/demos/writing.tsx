"use client";

import { bigTama } from "@/lib/street/scenery";
import { kanaPaths } from "@/lib/strokes";
import { Art, Card, COCOA, CORAL, CREAM, GOLD, INK, Pop, Scene, useBeat, Word } from "./kit";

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

const LOST = [
  { kana: "き", sound: "ki", gone: 2 },
  { kana: "ね", sound: "ne", gone: 1 },
  { kana: "あ", sound: "a", gone: 1 },
];

/** A letter with a stroke gone, then the stroke drawn back where it belongs. */
export function MissingStrokeDemo() {
  const beat = useBeat(LOST.length * 2, 1500, 1);
  const { kana, sound, gone } = LOST[Math.floor(beat / 2)];
  return (
    <Scene colour="#FFD98A">
      <Square x={47} y={8} side={104}>
        <g key={kana}>
          {kanaPaths[kana].map((d, i) =>
            i === gone ? null : <path key={i} d={d} stroke={INK} strokeWidth={7} />,
          )}
          {beat % 2 === 1 && <path d={kanaPaths[kana][gone]} pathLength={1} stroke={CORAL} strokeWidth={7} className="demo-draw" />}
        </g>
      </Square>
      {beat % 2 === 0 ? (
        <g key={`ask-${kana}`} className="demo-in">
          <Card x={164} y={47} w={24} h={26} fill={CREAM} />
          <Word x={176} y={60} size={18} latin>?</Word>
        </g>
      ) : (
        <g key={`got-${kana}`}>
          <g className="demo-in" style={{ "--wait": "0.7s" } as React.CSSProperties}>
            <Card x={162} y={47} w={28} h={26} fill={CORAL} />
            <Word x={176} y={60} size={14} latin>+1</Word>
          </g>
          <Pop x={176} y={60} delay={0.75} fill={GOLD} />
        </g>
      )}
      <Card x={12} y={47} w={24} h={26} fill={CREAM} />
      <Word x={24} y={60} size={13} latin>{sound}</Word>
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

/** Tama writes a letter, and the right mark lights up. */
export function TeachTamaDemo() {
  const beat = useBeat(LESSONS.length * 2, 1700, 1);
  const lesson = LESSONS[Math.floor(beat / 2)];
  const marked = beat % 2 === 1;
  const right = lesson.mark === 0;
  return (
    <Scene colour="#DCCEFC">
      <g className={marked && right ? "demo-hop" : undefined}>
        <Art picture={bigTama(marked ? (right ? "happy" : "sad") : "look")} x={8} y={20} scale={1.9} />
      </g>
      <Square x={98} y={6} side={84}>
        <g key={lesson.kana}>
          {lesson.order.map((stroke, turn) => (
            <path
              key={stroke}
              d={kanaPaths[lesson.kana][stroke]}
              pathLength={1}
              stroke={INK}
              strokeWidth={7}
              className={stroke === lesson.back ? "demo-draw demo-draw-back" : "demo-draw"}
              style={{ "--wait": `${0.15 + turn * 0.6}s`, "--time": "0.55s" } as React.CSSProperties}
            />
          ))}
        </g>
      </Square>
      {ANSWERS.map((answer, i) => {
        const chosen = marked && i === lesson.mark;
        return (
          <g key={answer} transform={`translate(${6 + i * 64} ${chosen ? 97 : 99})`}>
            <Card x={0} y={0} w={58} h={17} fill={chosen ? GOLD : "#FFFFFF"} />
            <Word x={29} y={8.5} size={8.5} fill={chosen ? INK : COCOA} latin>{answer}</Word>
          </g>
        );
      })}
    </Scene>
  );
}

const RUN = [
  { kana: "か", sound: "ka" },
  { kana: "ぬ", sound: "nu" },
  { kana: "し", sound: "shi" },
  { kana: "ほ", sound: "ho" },
];

/** Letters going past as their sounds are typed, against the clock. */
export function KanaSpeedDemo() {
  const beat = useBeat(RUN.length * 3, 380, 2);
  const at = Math.floor(beat / 3);
  const step = beat % 3;
  const { kana, sound } = RUN[at];
  const typed = step === 0 ? "" : step === 1 ? sound.slice(0, -1) : sound;
  return (
    <Scene colour="#FFC2CF">
      <g key={kana} className="demo-flip">
        <Card x={70} y={8} w={60} h={56} fill={step === 2 ? GOLD : "#FFFFFF"} />
        <Word x={100} y={37} size={38}>{kana}</Word>
      </g>
      <Card x={52} y={74} w={96} h={20} />
      <Word x={100} y={84.5} size={13} latin>{typed}</Word>
      {step < 2 && <rect x={100 + typed.length * 3.8 + 1} y={78} width={1.5} height={12} fill={INK} className="demo-caret" />}
      <Card x={159} y={10} w={29} h={20} fill={CREAM} />
      <Word x={173.5} y={20.5} size={12} latin>{12 + at + (step === 2 ? 1 : 0)}</Word>
      <Card x={20} y={105} w={160} h={7} fill={CREAM} />
      <rect x={20} y={105} width={160} height={7} fill={CORAL} className="demo-drain" />
    </Scene>
  );
}
