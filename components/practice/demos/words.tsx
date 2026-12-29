"use client";

import { messages } from "@/lib/practice/messages";
import { bigTama, pawPrint } from "@/lib/street/scenery";
import { Art, Card, COCOA, CORAL, CREAM, GOLD, INK, Pop, Scene, useBeat, Word } from "./kit";

const CHAIN = [
  { kana: "しりとり", english: "word chain" },
  { kana: "りんご", english: "apple" },
  { kana: "ごりら", english: "gorilla" },
  { kana: "らっぱ", english: "trumpet" },
];

/** A chain of words, Tama's and yours, each starting where the last one ended. */
export function ShiritoriDemo() {
  const beat = useBeat(6, 900, 3);
  const said = Math.min(beat + 1, CHAIN.length);
  return (
    <Scene colour="#FFD98A">
      {CHAIN.slice(0, said).map(({ kana, english }, i) => {
        const yours = i % 2 === 1;
        const x = yours ? 66 : 30;
        const y = 6 + i * 28.5;
        return (
          <g key={kana} className="demo-in">
            <Card x={x} y={y} w={108} h={22} />
            {/* The letter passed on is gold at the end of one word and coral at the start of the next. */}
            {i > 0 && <rect x={x + 4} y={y + 3} width={13} height={16} fill={CORAL} />}
            {i < CHAIN.length - 1 && <rect x={x + 4 + (kana.length - 1) * 13} y={y + 3} width={13} height={16} fill={GOLD} />}
            {[...kana].map((letter, at) => (
              <Word key={at} x={x + 10.5 + at * 13} y={y + 11.5} size={12.5}>{letter}</Word>
            ))}
            <Word x={x + 103} y={y + 11.5} size={8} fill={COCOA} anchor="end" latin>{english}</Word>
            {yours ? <Art picture={pawPrint()} x={x + 115} y={y + 4} /> : <Art picture={bigTama("look")} x={x - 25} y={y} scale={0.6} />}
          </g>
        );
      })}
    </Scene>
  );
}

const LANES = [40, 100, 160];
const FALLING = [
  { kana: "いぬ", english: "dog" },
  { kana: "ねこ", english: "cat" },
  { kana: "はな", english: "flower" },
];
const HEIGHTS = [6, 32, 58];
const STARS = [[14, 34], [70, 12], [128, 24], [188, 44], [22, 78], [176, 88], [132, 62], [66, 56]];

/** Words coming down as lanterns, Tama running under the lowest one. */
export function FallingWordsDemo() {
  const beat = useBeat(9, 1200, 0);
  // Every lantern is one step behind the next, so one is always about to land.
  const lanterns = FALLING.map((word, lane) => ({ ...word, lane, step: (beat + lane) % 3, round: Math.floor((beat + lane) / 3) }));
  const low = lanterns.find((lantern) => lantern.step === 2)!;
  return (
    <Scene colour="#3A2A78">
      {STARS.map(([x, y]) => (
        <rect key={`${x} ${y}`} x={x} y={y} width={2} height={2} fill="#E0D2FF" />
      ))}
      <path d="M0 116H200V120H0Z" fill="#150C33" />
      {lanterns.map(({ kana, english, lane, step, round }) => (
        <g key={`${kana} ${round}`} className="demo-glide" style={{ transform: `translate(${LANES[lane]}px, ${HEIGHTS[step]}px)` }}>
          <path d="M-9 -3h18v3h-18z" fill={INK} />
          <Card x={-22} y={2} w={44} h={20} fill={step === 2 ? CORAL : "#FFFFFF"} />
          <path d="M-3 24h6v6h-6z" fill={GOLD} />
          <Word x={0} y={12.5} size={13}>{kana}</Word>
          {step === 2 && (
            <g className="demo-in" style={{ "--wait": "0.45s" } as React.CSSProperties}>
              <Card x={25} y={5} w={english.length * 5 + 8} h={14} fill={GOLD} />
              <Word x={29 + english.length * 2.5} y={12.5} size={8.5} latin>{english}</Word>
            </g>
          )}
        </g>
      ))}
      <g className="demo-run" style={{ transform: `translate(${LANES[low.lane]}px, 0)` }}>
        <Art picture={bigTama("happy")} x={-15} y={86} scale={0.82} />
      </g>
      {[0, 1, 2].map((i) => (
        <path key={i} transform={`translate(${6 + i * 11} 6)`} d="M1 0h2v1h2V0h2v1h1v3H7v1H6v1H5v1H3V6H2V5H1V4H0V1h1z" fill={CORAL} />
      ))}
    </Scene>
  );
}

const CHATS = messages.slice(0, 2);
const BUBBLE = { x: 58, w: 134, h: 17 };

/** A friend's message, three ways to answer, and the friendly one sent. */
export function QuickReplyDemo() {
  const beat = useBeat(CHATS.length * 4, 900, 3);
  const { from, text, natural, stiff, wrong } = CHATS[Math.floor(beat / 4)];
  const step = beat % 4;
  return (
    <Scene colour="#FFE3D8">
      <g key={text.japanese} className="demo-in">
        <Card x={8} y={15} w={120} h={25} />
        <Word x={68} y={28} size={13}>{text.japanese}</Word>
      </g>
      <Word x={8} y={8} size={8} fill={COCOA} anchor="start" latin>{from}</Word>
      {(step === 1 || step === 2) &&
        [stiff, natural, wrong].map((reply, i) => (
          <g key={reply.japanese} className="demo-in" style={{ "--wait": `${step === 1 ? i * 0.12 : 0}s` } as React.CSSProperties}>
            <Card x={BUBBLE.x} y={50 + i * 23} w={BUBBLE.w} h={BUBBLE.h} fill={step === 2 && reply === natural ? GOLD : "#FFFFFF"} />
            <Word x={BUBBLE.x + BUBBLE.w / 2} y={59 + i * 23} size={10}>{reply.japanese}</Word>
          </g>
        ))}
      {step === 3 && (
        <>
          <g key={natural.japanese} className="demo-in">
            <Card x={72} y={54} w={120} h={25} fill={COCOA} />
            <Word x={132} y={67} size={13} fill="#FFFFFF">{natural.japanese}</Word>
          </g>
          <g className="demo-hop" style={{ "--wait": "0.3s" } as React.CSSProperties}>
            <Art picture={bigTama("happy")} x={10} y={66} scale={1.3} />
          </g>
          <Pop x={132} y={67} delay={0.2} fill={GOLD} />
          <Card x={118} y={92} w={74} h={16} fill={CREAM} />
          <Word x={155} y={100.5} size={8.5} latin>Sounds natural</Word>
        </>
      )}
    </Scene>
  );
}
