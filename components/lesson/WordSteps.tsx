"use client";

import { useState } from "react";
import { SoundButton } from "@/components/lesson/SoundButton";
import { Ja } from "@/components/path/Ja";
import { ActionBar } from "@/components/ui/ActionBar";
import { Button } from "@/components/ui/Button";
import { ago } from "@/lib/reviews/copy";
import type { WordCard } from "@/lib/reviews/lesson";
import type { Day } from "@/lib/reviews/schedule";

function BigWord({ text }: { text: string }) {
  return (
    <div className="flex min-h-52 items-center justify-center px bg-sheet p-6 max-md:min-h-36 max-md:p-4">
      <h1 lang="ja" className="text-center font-kana text-[56px] leading-tight font-semibold break-words md:text-[72px]">{text}</h1>
    </div>
  );
}

function Meaning({ word }: { word: WordCard }) {
  return (
    <>
      <div className="flex items-center gap-5">
        <p className="min-w-0 text-[22px] leading-snug font-bold">
          <span lang="ja" className="font-kana text-[32px] font-semibold">{word.reading}</span>
          <br />
          {word.meaning}
        </p>
        <SoundButton text={word.reading} word={word.text} />
      </div>
      {word.hint && (
        <section className="flex flex-col gap-1.5">
          <h2 className="font-sign text-xl leading-tight">Remember it</h2>
          <p className="text-[17px] leading-relaxed"><Ja>{word.hint}</Ja></p>
        </section>
      )}
    </>
  );
}

export function LearnWord({ word, onNext }: { word: WordCard; onNext: () => void }) {
  return (
    <div className="mx-auto flex max-w-[560px] flex-col gap-6 max-md:gap-4">
      <BigWord text={word.text} />
      <Meaning word={word} />
      <ActionBar><Button full onClick={onNext}>Next</Button></ActionBar>
    </div>
  );
}

export function RecallWord({ word, today, onResult }: { word: WordCard; today: Day; onResult: (knew: boolean) => void }) {
  const [shown, setShown] = useState(false);
  // "Forgot" sends the word back to the start, so it is only saved on "Next": a mis-tap can be taken back.
  const [forgot, setForgot] = useState(false);
  return (
    <div className="mx-auto flex max-w-[560px] flex-col gap-6 max-md:gap-4">
      <p className="text-[17px]">
        How do you read it, and what does it mean?
        {word.lastDay && <span className="block text-base text-muted">Last seen {ago(word.lastDay, today)}</span>}
      </p>
      <BigWord text={word.text} />
      {shown ? (
        <>
          <Meaning word={word} />
          {forgot ? (
            <ActionBar className="grid grid-cols-2 gap-3">
              <Button variant="second" onClick={() => onResult(true)}>I did know it</Button>
              <Button autoFocus onClick={() => onResult(false)}>Next</Button>
            </ActionBar>
          ) : (
            <ActionBar className="grid grid-cols-2 gap-3">
              <Button variant="second" onClick={() => setForgot(true)}>Forgot</Button>
              <Button onClick={() => onResult(true)}>Knew it</Button>
            </ActionBar>
          )}
        </>
      ) : (
        <ActionBar><Button full onClick={() => setShown(true)}>Show the answer</Button></ActionBar>
      )}
    </div>
  );
}
