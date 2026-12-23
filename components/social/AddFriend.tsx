"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { send } from "@/components/social/act";
import { Button } from "@/components/ui/Button";

export function AddFriend({ code: given }: { code: string }) {
  const router = useRouter();
  const [code, setCode] = useState(given);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ text: string; failed: boolean } | null>(null);

  async function ask(event: FormEvent) {
    event.preventDefault();
    if (!code.trim()) return setMessage({ text: "Type your friend's code first.", failed: true });
    setBusy(true);
    setMessage(null);
    const { data, error } = await send<{ name: string; friends: boolean }>("POST", "/api/friends", { code });
    setBusy(false);
    if (!data) return setMessage({ text: error, failed: true });
    setCode("");
    setMessage({ text: data.friends ? `You and ${data.name} are now friends.` : `Request sent to ${data.name}.`, failed: false });
    router.refresh();
  }

  return (
    <form onSubmit={ask} noValidate className="px flex flex-col gap-3 bg-sheet p-5">
      <label htmlFor="friend-code" className="font-bold">Your friend&apos;s code</label>
      <div className="flex flex-wrap gap-4">
        <input id="friend-code" value={code} onChange={(event) => setCode(event.target.value)} maxLength={20} autoComplete="off" autoCapitalize="characters" spellCheck={false} placeholder="ABCD-EFGH" className="min-h-13 w-52 max-w-full px-field bg-sheet px-3.5 text-lg font-medium uppercase" />
        <Button type="submit" disabled={busy}>{busy ? "Sending" : "Send request"}</Button>
      </div>
      <p role="status" className={`empty:hidden ${message?.failed ? "text-mark-text" : "font-bold"}`}>{message?.text}</p>
    </form>
  );
}
