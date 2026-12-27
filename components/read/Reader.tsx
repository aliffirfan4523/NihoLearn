"use client";

import { Fragment, useState } from "react";
import { Button } from "@/components/ui/Button";
import { SoundButton } from "@/components/ui/SoundButton";
import type { Meaning } from "@/lib/read/meanings";
import { rubyOf, TEXT_LENGTH, type Piece } from "@/lib/read/read-client";

type Result = { lines: Piece[][]; meanings: Record<string, Meaning> };
type Saved = "saving" | "saved" | "failed";

/** Paste Japanese, then tap a word to see how it is read and what it means. */
export function Reader() {
  const [text, setText] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [picked, setPicked] = useState<Piece | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState("");
  const [saved, setSaved] = useState<Record<string, Saved>>({});

  async function read() {
    setBusy(true);
    setFailed("");
    const response = await fetch("/api/read", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text }) }).catch(() => null);
    const answer = (await response?.json().catch(() => null)) as { data: Result | null; error: string | null } | null;
    setBusy(false);
    if (!answer?.data) return setFailed(answer?.error ?? "That could not be read. Please try again.");
    setPicked(null);
    setResult(answer.data);
  }

  async function save(id: string) {
    setSaved((all) => ({ ...all, [id]: "saving" }));
    const response = await fetch("/api/reviews", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: "word", itemId: id }) }).catch(() => null);
    setSaved((all) => ({ ...all, [id]: response?.ok ? "saved" : "failed" }));
  }

  const meaning = picked?.base ? result?.meanings[picked.base] : undefined;

  return (
    <div className="flex max-w-[640px] flex-col gap-6">
      <form
        className="flex flex-col items-start gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          void read();
        }}
      >
        <label className="flex w-full flex-col gap-1.5 font-bold">
          Japanese to read
          <textarea
            lang="ja"
            value={text}
            onChange={(event) => setText(event.target.value)}
            maxLength={TEXT_LENGTH}
            rows={4}
            placeholder="今日はいい天気ですね。"
            className="w-full px-field bg-sheet px-3.5 py-3 font-kana text-[20px] font-medium placeholder:text-muted"
          />
        </label>
        <Button type="submit" disabled={busy || !text.trim()}>
          {busy ? "Reading" : "Read it"}
        </Button>
        <p role="status" className="font-bold text-mark-text">
          {failed}
        </p>
      </form>

      {result && (
        <section aria-label="Your text" className="flex flex-col gap-3">
          <p className="text-[15px] text-muted">A computer worked out these readings and meanings, so some can be wrong. Tap a word.</p>
          <div lang="ja" className="board px-3 py-3 font-kana text-[24px] leading-[2.2] font-semibold">
            {result.lines.map((line, i) => (
              <p key={i}>
                {line.map((piece, j) => {
                  const ruby = rubyOf(piece.text, piece.reading ?? piece.text).map(([base, small], k) =>
                    small ? (
                      <ruby key={k}>
                        {base}
                        <rt className="text-[0.5em]">{small}</rt>
                      </ruby>
                    ) : (
                      <Fragment key={k}>{base}</Fragment>
                    ),
                  );
                  return piece.base ? (
                    <button
                      key={j}
                      type="button"
                      aria-pressed={picked === piece}
                      onClick={(event) => {
                        setPicked(piece);
                        // The word's box opens over the bottom of the screen.
                        const word = event.currentTarget;
                        requestAnimationFrame(() => word.scrollIntoView({ block: "nearest" }));
                      }}
                      className={`scroll-mb-72 cursor-pointer border-b-[3px] px-0.5 ${picked === piece ? "border-main bg-start text-on-start" : "border-transparent hover:bg-tint"}`}
                    >
                      {/* Small kana would split the word into pieces for a screen reader. */}
                      <span aria-hidden>{ruby}</span>
                      <span className="sr-only">{piece.text}</span>
                    </button>
                  ) : (
                    <Fragment key={j}>{ruby}</Fragment>
                  );
                })}
              </p>
            ))}
          </div>
        </section>
      )}

      {picked?.base && (
        <section aria-label="Word" className="action-bar flex flex-col gap-2 px bg-sheet p-4">
          <div className="flex items-center justify-between gap-3">
            <p className="min-w-0">
              <span lang="ja" className="mr-3 font-kana text-[28px] font-semibold">{meaning?.word ?? picked.base}</span>
              {meaning && meaning.reading !== meaning.word && <strong lang="ja">{meaning.reading}</strong>}
            </p>
            <SoundButton small text={meaning?.reading ?? picked.reading ?? picked.text} word={meaning?.word ?? picked.text} label={`Play ${meaning?.word ?? picked.text}`} />
          </div>
          {meaning ? (
            <>
              <p>
                {meaning.meaning} <span className="text-[15px] text-muted">{meaning.level}</span>
              </p>
              {saved[meaning.id] === "saved" ? (
                <p role="status" className="font-bold">In your reviews</p>
              ) : (
                <Button variant="second" className="self-start" disabled={saved[meaning.id] === "saving"} onClick={() => void save(meaning.id)}>
                  Add to my reviews
                </Button>
              )}
              <p role="status" className="text-mark-text">{saved[meaning.id] === "failed" && "That was not saved. Please try again."}</p>
            </>
          ) : (
            <p className="text-muted">This one is not in NihoLearn’s word list.</p>
          )}
        </section>
      )}
    </div>
  );
}
