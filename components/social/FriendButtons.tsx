"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { send } from "@/components/social/act";
import { Button } from "@/components/ui/Button";

/** Accept or decline a request, or take back your own. */
export function FriendButtons({ id, name, asking }: { id: string; name: string; /** They asked the learner. */ asking: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function act(method: "PATCH" | "DELETE") {
    setBusy(true);
    setMessage("");
    const { error } = await send(method, `/api/friends/${id}`);
    if (error) {
      setBusy(false);
      setMessage(error);
    }
    router.refresh();
  }

  return (
    <div className="flex flex-wrap gap-4">
      {asking && <Button onClick={() => act("PATCH")} disabled={busy} aria-label={`Accept ${name}`}>Accept</Button>}
      <Button variant="second" onClick={() => act("DELETE")} disabled={busy} aria-label={asking ? `Decline ${name}` : `Cancel your request to ${name}`}>
        {asking ? "Decline" : "Cancel"}
      </Button>
      <p role="status" className="w-full empty:hidden text-mark-text">{message}</p>
    </div>
  );
}

export function RemoveFriend({ id, name }: { id: string; name: string }) {
  const router = useRouter();
  const [sure, setSure] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function remove() {
    setBusy(true);
    const { error } = await send("DELETE", `/api/friends/${id}`);
    if (error) {
      setBusy(false);
      return setMessage(error);
    }
    router.push("/friends");
    router.refresh();
  }

  if (!sure) return <Button variant="quiet" className="self-start" onClick={() => setSure(true)}>Remove friend</Button>;
  return (
    <div className="flex flex-col items-start gap-3">
      <p>Remove {name}? Neither of you will see the other&apos;s profile.</p>
      <div className="flex flex-wrap gap-4">
        <Button onClick={remove} disabled={busy}>Yes, remove</Button>
        <Button variant="second" onClick={() => setSure(false)} disabled={busy}>Keep</Button>
      </div>
      <p role="status" className="empty:hidden text-mark-text">{message}</p>
    </div>
  );
}
