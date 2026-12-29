"use client";

import { bigTama, pawPrint } from "@/lib/street/scenery";
import { Art, Card, COCOA, CORAL, Finger, glide, GOLD, INK, Key, Scene, share, tapped, useClock, Word } from "./kit";

// Tama's words go on the left, yours on the right. `typed` is what the finger's owner types for theirs.
const CHAIN = [
  { kana: "しりとり", english: "word chain", at: 200, typed: "" },
  { kana: "りんご", english: "apple", at: 3600, typed: "ringo" },
  { kana: "ごりら", english: "gorilla", at: 4900, typed: "" },
  { kana: "らっぱ", english: "trumpet", at: 7700, typed: "rappa" },
];

/** A chain of words: type one that starts where Tama's ended, and tap Say it. */
export function ShiritoriDemo() {
  const t = useClock(9400, 8500);
  const taps = [3400, 7500];
  // Your two words are typed a letter at a time before each tap.
  const typing = t >= 1600 && t < 3600 ? CHAIN[1].typed.slice(0, Math.ceil(share(t, 1600, 2800) * 5)) : t >= 5800 && t < 7700 ? CHAIN[3].typed.slice(0, Math.ceil(share(t, 5800, 6900) * 5)) : "";
  const step = t < 1600 ? 1 : t < 4900 ? 2 : 3;
  return (
    <Scene colour="#FFD98A" step={step} caption={["Tama says a word", "Start from its last letter", "A word ending in ん loses"][step - 1]}
      finger={
        <Finger at={glide(t, [[0, 192, 80], [2700, 192, 80], [3400, 165, 107], [4200, 165, 107], [4800, 192, 80], [6900, 192, 80], [7500, 165, 107], [8300, 165, 107], [9000, 192, 80]])} down={tapped(t, ...taps)} />
      }
    >
      {CHAIN.map(({ kana, english, at }, i) => {
        if (t < at) return null;
        const yours = i % 2 === 1;
        const x = yours ? 68 : 30;
        const y = 5 + i * 22;
        return (
          <g key={kana} className="demo-in">
            <Card x={x} y={y} w={108} h={17} />
            {/* The letter passed on is gold at the end of one word and coral at the start of the next. */}
            {i > 0 && <rect x={x + 4} y={y + 1.5} width={12.5} height={14} fill={CORAL} />}
            {i < CHAIN.length - 1 && <rect x={x + 4 + (kana.length - 1) * 12.5} y={y + 1.5} width={12.5} height={14} fill={GOLD} />}
            {[...kana].map((letter, j) => (
              <Word key={j} x={x + 10.25 + j * 12.5} y={y + 9} size={11.5}>{letter}</Word>
            ))}
            <Word x={x + 103} y={y + 9} size={8} fill={COCOA} anchor="end" latin>{english}</Word>
            {yours ? <Art picture={pawPrint()} x={x + 114} y={y + 2} /> : <Art picture={bigTama("look")} x={x - 23} y={y - 2} scale={0.56} />}
          </g>
        );
      })}
      <Card x={14} y={97} w={122} h={17} />
      <Word x={20} y={106} size={10} anchor="start" latin fill={typing ? INK : "#6F55A8"}>{typing || "Type your word"}</Word>
      <Key x={144} y={97} w={42} h={17} fill={CORAL} down={tapped(t, ...taps)}>Say it</Key>
    </Scene>
  );
}
