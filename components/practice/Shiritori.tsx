"use client";

import { useRef, useState, type SubmitEvent } from "react";
import { Ja } from "@/components/path/Ja";
import { logPractice } from "@/components/practice/log-practice";
import type { Back } from "@/components/practice/PracticeFrame";
import { StartPanel } from "@/components/practice/StartPanel";
import { ShiritoriDemo } from "@/components/practice/demos/shiritori";
import { RoundSummary } from "@/components/practice/RoundSummary";
import { TamaAsks } from "@/components/street/TamaAsks";
import { Button } from "@/components/ui/Button";
import { SoundButton } from "@/components/ui/SoundButton";
import { findWord, follows, helpWords, isKana, lastLetter, lettersAfter, loses, tamasWord, toChainWords, typedReading, WORDS_TO_WIN, type ChainWord } from "@/lib/practice/shiritori";
import { useStudyTimer } from "@/lib/use-study-timer";
import { cn } from "@/lib/utils";
import { patience } from "@/lib/patience";

type Said = ChainWord & { by: "tama" | "you"; helped?: boolean };
type Words = { known: ChainWord[]; all: ChainWord[]; rare: ChainWord[] };
type End = "won" | "ended-in-n" | "stopped";
type Rows = { word: string; reading: string; meaning: string }[];

const wordsCount = (count: number) => `${count} ${count === 1 ? "word" : "words"}`;

/** `known` is what the learner has met on the path, `all` the beginner list, and `rare` extra words for Tama. */
export function Shiritori({ known, all, rare, best, back }: Words & { best: number; back: Back }) {
  const [chain, setChain] = useState<Said[] | null>(null);
  const [record, setRecord] = useState(best);

  if (chain) return <Play back={back} words={{ known, all, rare }} first={chain} best={record} onResult={(count) => setRecord(Math.max(record, count))} onEnd={() => setChain(null)} />;
  return (
    <StartPanel demo={<ShiritoriDemo />} best={record > 0 ? `${wordsCount(record)} without help` : undefined}>
      <Button variant="start" className="min-h-16 px-8 text-xl" onClick={() => {
        const word = tamasWord(null, known, all, new Set());
        if (word) setChain([{ ...word, by: "tama" }]);
      }}>
        Start
      </Button>
    </StartPanel>
  );
}

function Play({ back, words, first, best, onResult, onEnd }: { back: Back; words: Words; first: Said[]; best: number; onResult: (count: number) => void; onEnd: () => void }) {
  const [chain, setChain] = useState(first);
  const [typed, setTyped] = useState("");
  const [help, setHelp] = useState<ChainWord[]>([]);
  const [problem, setProblem] = useState("");
  const [checking, setChecking] = useState(false);
  const [end, setEnd] = useState<End | null>(null);
  const [record] = useState(best);
  const field = useRef<HTMLInputElement>(null);
  const studiedMinutes = useStudyTimer();

  const used = new Set(chain.map((w) => w.reading));
  const mine = chain.filter((w) => w.by === "you");
  const letter = lastLetter(chain[chain.length - 1].reading);

  function finish(how: End, said: Said[]) {
    const yours = said.filter((w) => w.by === "you" && !loses(w.reading));
    const alone = yours.filter((w) => !w.helped).length;
    if (yours.length > 0) logPractice({ activity: "shiritori", minutes: studiedMinutes(), right: alone, total: yours.length });
    onResult(alone);
    setChain(said);
    setEnd(how);
  }

  function say(word: ChainWord, helped: boolean) {
    const said: Said[] = [...chain, { ...word, by: "you", helped }];
    if (loses(word.reading)) return finish("ended-in-n", said);
    if (mine.length + 1 === WORDS_TO_WIN) return finish("won", said);
    const reply = tamasWord(lastLetter(word.reading), words.known, words.all, new Set(said.map((w) => w.reading)), Math.random, words.rare);
    if (!reply) return finish("won", said);
    setChain([...said, { ...reply, by: "tama" }]);
    setTyped("");
    setHelp([]);
    setProblem("");
    field.current?.focus();
  }

  async function submit(event: SubmitEvent) {
    event.preventDefault();
    if (!typed.trim() || checking) return;
    let word = findWord(typed, words.known) ?? findWord(typed, words.all);
    const reading = word?.reading ?? typedReading(typed);
    if (/^[ぁ-ん]/.test(reading) && !follows(reading, letter)) {
      return setProblem(`That starts with ${reading[0]}. Your word starts with ${lettersAfter(letter).join(" or ")}.`);
    }
    if (!word) {
      setChecking(true);
      try {
        const response = await fetch(`/api/words?say=${encodeURIComponent(typed.trim())}`, { signal: patience() });
        if (!response.ok) throw new Error();
        const { data } = (await response.json()) as { data: Rows };
        word = findWord(typed, toChainWords(data));
      } catch {
        return setProblem("We could not check that word. Check your connection and try again.");
      } finally {
        setChecking(false);
      }
      if (!word) return setProblem("That word is not on our list. Try another.");
      if (!follows(word.reading, letter)) return setProblem(`That is read ${word.reading}. Your word starts with ${lettersAfter(letter).join(" or ")}.`);
    }
    if (used.has(word.reading)) return setProblem(`${word.word} was already said. Try another.`);
    say(word, false);
  }

  if (end) {
    const yours = mine.filter((w) => !loses(w.reading));
    const alone = yours.filter((w) => !w.helped).length;
    const last = chain[chain.length - 1];
    const heading = { won: "Tama gives up. You win.", "ended-in-n": `${last.word} ends in ん, so Tama wins.`, stopped: `You said ${wordsCount(yours.length)}` }[end];
    return (
      <RoundSummary
        heading={heading}
        best={`${wordsCount(alone)} without help.${alone > record && record > 0 ? " Your best so far." : record > 0 ? ` Your best is ${Math.max(alone, record)}.` : ""}`}
        right={yours.length}
        total={yours.length}
        toReview={chain.map((w) => `${w.by === "tama" ? "Tama" : "You"}: ${w.word}${isKana(w) ? "" : ` (${w.reading})`}, ${w.meaning}`)}
        reviewTitle="The words you both said"
        onAgain={onEnd}
        back={back}
      />
    );
  }

  const tama = chain[chain.length - 1];
  return (
    <div data-play="game" className="flex max-w-[560px] flex-col gap-4 playing:gap-2">
      <div className="flex items-center justify-between gap-4 text-lg font-bold">
        <Button variant="quiet" small className="ml-[3px]" onClick={() => finish("stopped", chain)}>Stop</Button>
        <span>{mine.length} of {WORDS_TO_WIN} words</span>
      </div>
      <div aria-live="polite">
        <TamaAsks key={tama.reading}>
        <div className="flex items-center gap-3">
        <div className="slip min-w-0 flex-1">
          <p className="font-bold">Tama says</p>
          <p lang="ja" className={cn("font-kana leading-tight font-semibold", tama.word.length > 5 ? "text-2xl" : "text-3xl")}>{tama.word}</p>
          {!isKana(tama) && <p lang="ja" className="text-lg">{tama.reading}</p>}
          <p>{tama.meaning}</p>
        </div>
        <SoundButton small text={tama.reading} />
        </div>
        </TamaAsks>
      </div>
      <form onSubmit={submit} className="flex flex-col gap-3">
        <label className="flex flex-col gap-1.5 text-lg font-bold">
          <span>Your word starts with {lettersAfter(letter).map((l, i) => <span key={l}>{i > 0 && " or "}<span lang="ja" className="font-kana text-2xl font-semibold">{l}</span></span>)}</span>
          <input
            ref={field}
            value={typed}
            autoCapitalize="none"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            placeholder="In kana, or in Latin letters"
            onChange={(event) => { setTyped(event.target.value); setProblem(""); }}
            className="min-h-14 px-field bg-sheet px-3.5 text-xl font-medium placeholder:text-base placeholder:text-muted"
          />
        </label>
        <p role="status" className="min-h-7 text-[17px]"><Ja>{problem}</Ja></p>
        <div className="flex gap-3">
          <Button type="submit" disabled={checking} className="flex-1">{checking ? "Checking" : "Say it"}</Button>
          <Button variant="second" disabled={help.length > 0} onClick={() => setHelp(helpWords(letter, words.known, words.all, used))}>Help me</Button>
        </div>
      </form>
      {help.length > 0 && (
        <div role="group" aria-label="Words you could say" className="grid gap-4">
          {help.map((word) => (
            <button key={word.reading} type="button" onClick={() => say(word, true)} className="flex min-h-14 flex-wrap items-baseline gap-x-3 px-key bg-sheet px-4 pt-2.5 pb-3.5 text-left">
              <span lang="ja" className="font-kana text-xl font-semibold">{isKana(word) ? word.word : word.reading}</span>
              <span>{word.meaning}</span>
            </button>
          ))}
        </div>
      )}
      {chain.length > 1 && (
        <div>
          <p className="font-bold">Words so far</p>
          <span lang="ja" className="flex flex-wrap gap-x-3 gap-y-3 pt-2 font-kana text-lg font-semibold">{chain.map((w, i) => <ChainLink key={w.reading} word={w} last={i === chain.length - 1} />)}</span>
        </div>
      )}
    </div>
  );
}

/** A word of the chain, with the letter the next word took from it marked. */
function ChainLink({ word, last }: { word: Said; last: boolean }) {
  const text = isKana(word) ? word.word : word.reading;
  // A small ゃ or a long mark belongs to the letter before it.
  const from = text.length - (/[ゃゅょャュョー]$/.test(text) ? 2 : 1);
  return (
    <span className="px bg-sheet px-2.5 py-1">
      {text.slice(0, from)}
      <span className={cn("border-b-[3px]", last ? "border-start" : "border-gold")}>{text.slice(from)}</span>
    </span>
  );
}
