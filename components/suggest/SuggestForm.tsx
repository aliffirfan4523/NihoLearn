"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { MAX_LENGTH, MIN_LENGTH } from "@/lib/suggest/shared";
import { patience } from "@/lib/patience";

export function SuggestForm() {
  const [text, setText] = useState("");
  const [website, setWebsite] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState<{ url: string | null } | null>(null);

  async function send(event: FormEvent) {
    event.preventDefault();
    if (text.trim().length < MIN_LENGTH) return setError(`Write at least ${MIN_LENGTH} characters.`);
    setSending(true);
    setError("");
    try {
      const response = await fetch("/api/suggest", { signal: patience(),
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, website }),
      });
      const { data, error } = await response.json();
      if (!response.ok) setError(error);
      else {
        setSent({ url: data?.url ?? null });
        setText("");
      }
    } catch {
      setError("We couldn't send it. Check your connection and try again.");
    }
    setSending(false);
  }

  if (sent) {
    return (
      <section role="status">
        <h2>Thank you, it was sent</h2>
        {sent.url && (
          <p>
            <a href={sent.url}>See your suggestion on GitHub</a>. You don&apos;t need an account to read it.
          </p>
        )}
        <Button variant="second" className="self-start" onClick={() => setSent(null)}>
          Send another
        </Button>
      </section>
    );
  }

  return (
    <form onSubmit={send} noValidate className="flex flex-col gap-3">
      <label htmlFor="suggestion" className="font-black">
        Your suggestion
      </label>
      <textarea
        id="suggestion"
        value={text}
        onChange={(event) => setText(event.target.value)}
        maxLength={MAX_LENGTH}
        rows={7}
        aria-describedby="suggestion-public"
        className="px w-full resize-y bg-paper p-3.5 text-[17px] leading-relaxed"
      />
      <p id="suggestion-public" className="text-muted">
        Everyone can read what you send, so leave out your name, email and anything private.
      </p>
      {/* A trap for bots: hidden from people and screen readers. */}
      <div aria-hidden="true" className="hidden">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" value={website} onChange={(event) => setWebsite(event.target.value)} />
        </label>
      </div>
      {error && (
        <p role="alert" className="px bg-mark-soft px-4 py-3 font-bold">
          {error}
        </p>
      )}
      <Button type="submit" disabled={sending} className="self-start">
        {sending ? "Sending…" : "Send"}
      </Button>
    </form>
  );
}
