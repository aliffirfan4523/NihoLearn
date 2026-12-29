"use client";

import { bigTama } from "@/lib/street/scenery";
import { kanaPaths } from "@/lib/strokes";
import { referenceStrokes } from "@/lib/strokes/judge";
import { Art, Finger, glide, INK, Key, Scene, share, tapped, useClock, Word } from "./kit";
import { Square, Stroke } from "./square";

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
