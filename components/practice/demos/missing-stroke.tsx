"use client";

import { kanaPaths } from "@/lib/strokes";
import { referenceStrokes } from "@/lib/strokes/judge";
import { Card, CORAL, CREAM, Finger, glide, GOLD, INK, Pop, Scene, share, useClock, Word, type Point } from "./kit";
import { Square, Stroke } from "./square";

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
