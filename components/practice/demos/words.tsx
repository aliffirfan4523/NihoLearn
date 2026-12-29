"use client";

import { messages } from "@/lib/practice/messages";
import { bigTama, pawPrint } from "@/lib/street/scenery";
import { Art, Card, COCOA, CORAL, CREAM, Finger, glide, GOLD, INK, Key, Pop, Scene, share, tapped, useClock, Word } from "./kit";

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

const CHATS = messages.slice(0, 2);
const CHAT = 5200;

/** A friend writes, and a finger taps the reply a friend would send. */
export function QuickReplyDemo() {
  const t = useClock(CHATS.length * CHAT, 4200);
  const u = t % CHAT;
  const { from, text, natural, stiff, wrong } = CHATS[Math.floor(t / CHAT)];
  const sent = u >= 3400;
  const step = u < 1300 ? 1 : sent ? 3 : 2;
  return (
    <Scene colour="#FFE3D8" step={step} caption={["A friend sends a message", "Tap how a friend would reply", "Friendly scores, textbook does not"][step - 1]}
      finger={
        <Finger at={glide(u, [[0, 24, 100], [1900, 24, 100], [2900, 160, 84], [3500, 160, 84], [4100, 196, 122]])} down={tapped(u, 2950)} />
      }
    >
      <g key={text.japanese} className="demo-in">
        <Card x={8} y={15} w={120} h={25} />
        <Word x={68} y={28} size={13}>{text.japanese}</Word>
      </g>
      <Word x={8} y={8} size={8} fill={COCOA} anchor="start" latin>{from}</Word>
      {u >= 1300 && !sent &&
        [stiff, natural, wrong].map((reply, i) => (
          <g key={reply.japanese} className="demo-in">
            <Card x={52} y={50 + i * 23} w={140} h={17} fill={u >= 3000 && reply === natural ? GOLD : "#FFFFFF"} />
            <Word x={122} y={59 + i * 23} size={10}>{reply.japanese}</Word>
          </g>
        ))}
      {sent && (
        <>
          <g key={natural.japanese} className="demo-in">
            <Card x={72} y={54} w={120} h={25} fill={COCOA} />
            <Word x={132} y={67} size={13} fill="#FFFFFF">{natural.japanese}</Word>
          </g>
          <g key="happy" className="demo-hop">
            <Art picture={bigTama("happy")} x={10} y={66} scale={1.3} />
          </g>
          <Pop x={132} y={67} fill={GOLD} />
          <Card x={112} y={92} w={80} h={17} fill={CREAM} />
          <Word x={152} y={101} size={8.5} latin>Sounds natural</Word>
        </>
      )}
    </Scene>
  );
}
