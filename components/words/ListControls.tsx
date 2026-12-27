"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/Button";
import { patience } from "@/lib/patience";

/** Sends a change and shows the page again, or says what went wrong. */
function useChange() {
  const router = useRouter();
  const [failed, setFailed] = useState("");
  const [sending, setSending] = useState(false);
  const [refreshing, refresh] = useTransition();

  async function change(url: string, method: "POST" | "DELETE" | "PATCH", body?: object, then?: (data: { id?: string }) => void) {
    setSending(true);
    setFailed("");
    const response = await fetch(url, { signal: patience(), method, headers: { "Content-Type": "application/json" }, body: body && JSON.stringify(body) }).catch(() => null);
    const answer = (await response?.json().catch(() => null)) as { data: { id?: string } | null; error: string | null } | null;
    setSending(false);
    if (!response?.ok || !answer?.data) return setFailed(answer?.error ?? "That was not saved. Please try again.");
    if (then) then(answer.data);
    else refresh(() => router.refresh());
  }

  return { change, failed, busy: sending || refreshing, router };
}

const Failed = ({ text }: { text: string }) => (
  <p role="status" className="basis-full text-[15px] font-bold text-mark-text">
    {text}
  </p>
);

export function NewList({ most }: { most: number }) {
  const [name, setName] = useState("");
  const { change, failed, busy, router } = useChange();
  return (
    <form
      className="flex flex-wrap items-end gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        void change("/api/lists", "POST", { name }, ({ id }) => router.push(`/words/${id}`));
      }}
    >
      <label className="flex min-w-0 flex-1 basis-56 flex-col gap-1.5 font-bold">
        Name of a new list
        <input value={name} onChange={(event) => setName(event.target.value)} maxLength={most} placeholder="Food, for example" className="min-h-13 px-field bg-sheet px-3.5 text-[17px] font-medium placeholder:text-muted" />
      </label>
      <Button type="submit" disabled={busy || !name.trim()}>
        Make the list
      </Button>
      <Failed text={failed} />
    </form>
  );
}

export function RenameList({ id, name, most }: { id: string; name: string; most: number }) {
  const [next, setNext] = useState<string | null>(null);
  const { change, failed, busy, router } = useChange();
  if (next === null) {
    return (
      <Button variant="quiet" onClick={() => setNext(name)}>
        Rename
      </Button>
    );
  }
  return (
    <form
      className="flex w-full flex-wrap items-end gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        void change(`/api/lists/${id}`, "PATCH", { name: next }, () => {
          setNext(null);
          router.refresh();
        });
      }}
    >
      <label className="flex min-w-0 flex-1 basis-56 flex-col gap-1.5 font-bold">
        New name
        <input autoFocus value={next} onChange={(event) => setNext(event.target.value)} maxLength={most} className="min-h-13 px-field bg-sheet px-3.5 text-[17px] font-medium" />
      </label>
      <Button type="submit" disabled={busy || !next.trim()}>
        Save the name
      </Button>
      <Button variant="quiet" onClick={() => setNext(null)}>
        Cancel
      </Button>
      <Failed text={failed} />
    </form>
  );
}

export function WordButton({ listId, wordId, word, on }: { listId: string; wordId: string; word: string; on: boolean }) {
  const { change, failed, busy } = useChange();
  return (
    <>
      <Button
        variant={on ? "quiet" : "second"}
        disabled={busy}
        aria-label={on ? `Remove ${word}` : `Add ${word}`}
        onClick={() => void change(`/api/lists/${listId}/words`, on ? "DELETE" : "POST", { wordId })}
      >
        {on ? "Remove" : "Add"}
      </Button>
      {failed && <Failed text={failed} />}
    </>
  );
}

export function DeleteList({ id }: { id: string }) {
  const [asking, setAsking] = useState(false);
  const { change, failed, busy, router } = useChange();
  return (
    <div className="flex flex-wrap items-center gap-3">
      {asking ? (
        <>
          <span className="font-bold">Delete this list? The words stay in NihoLearn.</span>
          <Button variant="second" disabled={busy} onClick={() => void change(`/api/lists/${id}`, "DELETE", undefined, () => router.push("/words"))}>
            Yes, delete it
          </Button>
          <Button variant="quiet" onClick={() => setAsking(false)}>
            Keep it
          </Button>
        </>
      ) : (
        <Button variant="quiet" onClick={() => setAsking(true)}>
          Delete this list
        </Button>
      )}
      {failed && <Failed text={failed} />}
    </div>
  );
}
