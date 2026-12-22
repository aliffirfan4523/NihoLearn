"use client";

import { useState, type SubmitEvent } from "react";
import { Field } from "@/components/auth/Field";
import { PasswordField } from "@/components/auth/PasswordField";
import { Button } from "@/components/ui/Button";
import { SHORTEST_PASSWORD } from "@/lib/settings";

type State = { step: "idle" | "working" | "done"; error?: string };

/** Posts a form as JSON and keeps track of how it went. */
function usePost(url: string) {
  const [state, setState] = useState<State>({ step: "idle" });
  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = JSON.stringify(Object.fromEntries(new FormData(event.currentTarget)));
    setState({ step: "working" });
    const response = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body }).catch(() => null);
    if (response?.ok) return setState({ step: "done" });
    const data = (await response?.json().catch(() => null)) as { error?: string } | null;
    setState({ step: "idle", error: data?.error ?? "We could not reach the server. Check your connection and try again." });
  }
  return { ...state, submit };
}

export function AskForReset() {
  const { step, error, submit } = usePost("/api/auth/reset");
  if (step === "done") {
    return (
      <>
        <p role="status">If there is an account for that address, an email with a link is on its way. Open it on this device.</p>
        <Button href="/login">Back to log in</Button>
      </>
    );
  }
  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <Field label="Email" name="email" type="email" autoComplete="email" required />
      <p role="alert" className="text-mark-text empty:hidden">{error}</p>
      <Button type="submit" disabled={step === "working"}>
        Email me a link
      </Button>
      <Button href="/login" variant="quiet">
        Back to log in
      </Button>
    </form>
  );
}

export function NewPassword() {
  const { step, error, submit } = usePost("/api/auth/password");
  if (step === "done") {
    return (
      <div className="flex flex-col items-start gap-4">
        <p role="status">Your new password is saved.</p>
        <Button href="/">Go to today</Button>
      </div>
    );
  }
  return (
    <form onSubmit={submit} className="flex max-w-[420px] flex-col gap-4">
      <PasswordField label={`New password, ${SHORTEST_PASSWORD} characters or more`} name="password" autoComplete="new-password" minLength={SHORTEST_PASSWORD} required />
      <p role="alert" className="text-mark-text empty:hidden">{error}</p>
      <Button type="submit" disabled={step === "working"}>
        Save new password
      </Button>
    </form>
  );
}
