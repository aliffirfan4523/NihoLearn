"use client";

import { useState } from "react";
import { useOutbox } from "@/components/lesson/useOutbox";
import { ActionBar } from "@/components/ui/ActionBar";
import { Button } from "@/components/ui/Button";

export function WordAnswer({ userId, itemId, answered }: { userId: string; itemId: string; answered: boolean | null }) {
  const { save, unsaved } = useOutbox(userId);
  const [knew, setKnew] = useState(answered);

  if (knew !== null) {
    return (
      <div className="flex flex-col items-start gap-4">
        <p role="status" className="text-[17px] leading-relaxed">
          {knew ? "You knew it. It waits a while before it comes back." : "It comes back tomorrow."}
          {unsaved && " It is kept on this device and will be saved when you reconnect."}
        </p>
        <Button href="/">Back to Today</Button>
      </div>
    );
  }

  function answer(correct: boolean) {
    save({ kind: "word", itemId, mode: "read", correct, alreadyKnew: true });
    setKnew(correct);
  }
  return (
    <ActionBar className="max-md:gap-2">
      <div className="grid grid-cols-2 gap-3">
        <Button variant="second" onClick={() => answer(false)}>Forgot</Button>
        <Button onClick={() => answer(true)}>Knew it</Button>
      </div>
      <p className="text-[15px] text-muted">Forgot brings it back tomorrow. Knew it waits longer.</p>
    </ActionBar>
  );
}
