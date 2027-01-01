"use client";

import { useState, type SubmitEvent } from "react";
import { Button } from "@/components/ui/Button";
import { DELETE_WORD } from "@/lib/settings";
import { patience } from "@/lib/patience";

export function DeleteData({ userId }: { userId: string }) {
  const [typed, setTyped] = useState("");
  const [state, setState] = useState<"idle" | "working" | "failed">("idle");
  const confirmed = typed.trim().toLowerCase() === DELETE_WORD;

  async function submit(event: SubmitEvent) {
    event.preventDefault();
    if (!confirmed) return;
    setState("working");
    const response = await fetch("/api/user/data", { signal: patience(),
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ confirm: DELETE_WORD }),
    }).catch(() => null);
    if (!response?.ok) return setState("failed");
    // Answers still waiting on this device must not come back after the next sign-in.
    try {
      Object.keys(localStorage).filter((key) => key.includes(userId)).forEach((key) => localStorage.removeItem(key));
    } catch {
      // The browser blocks storage, so nothing is waiting here.
    }
    window.location.assign("/login");
  }

  return (
    <form onSubmit={submit} className="flex max-w-[420px] flex-col gap-3">
      <label className="flex flex-col gap-1.5 font-bold">
        Type {DELETE_WORD} to confirm
        <input
          value={typed}
          autoCapitalize="none"
          autoComplete="off"
          onChange={(event) => setTyped(event.target.value)}
          className="min-h-13 px-field bg-sheet px-3.5 text-lg font-medium"
        />
      </label>
      <Button type="submit" variant="second" disabled={!confirmed || state === "working"}>
        {state === "working" ? "Deleting" : "Delete my learning data"}
      </Button>
      <p role="alert" className="text-mark-text">
        {state === "failed" && "Nothing was deleted, because our server did not answer. Try again."}
      </p>
    </form>
  );
}
