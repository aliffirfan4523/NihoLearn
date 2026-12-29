"use client";

import { messages } from "@/lib/practice/messages";
import { bigTama } from "@/lib/street/scenery";
import { Art, Card, COCOA, CREAM, Finger, glide, GOLD, Pop, Scene, tapped, useClock, Word } from "./kit";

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
