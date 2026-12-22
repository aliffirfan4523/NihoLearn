"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";

export function FormError({ children }: { children: ReactNode }) {
  return children ? <p role="alert" className="border-[1.5px] border-mark bg-mark-soft px-4 py-3 text-base font-bold">{children}</p> : null;
}

const NO_CONNECTION = "We could not reach our server. Check your connection and try again.";
const GOOGLE_FAILED = "Google sign-in did not finish. Try again, or use your email.";

async function post(url: string, body: object) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = (await response.json().catch(() => ({}))) as { error?: string; url?: string; needsConfirmation?: boolean };
  return { ok: response.ok, ...data };
}

/** Continue with Google, or an email and a password. */
export function AuthForm({ kind, next, googleFailed }: {
  kind: "signup" | "login";
  /** Where to go afterwards: a path on this site. */
  next: string;
  googleFailed: boolean;
}) {
  const isNew = kind === "signup";
  const [error, setError] = useState(googleFailed ? GOOGLE_FAILED : "");
  const [checkEmail, setCheckEmail] = useState("");
  const [busy, setBusy] = useState(false);

  async function attempt(action: () => Promise<string | void>) {
    setBusy(true);
    setError("");
    try {
      const problem = await action();
      if (!problem) return;
      setError(problem);
    } catch {
      setError(NO_CONNECTION);
    }
    setBusy(false);
  }

  const withGoogle = () =>
    attempt(async () => {
      const { url } = await post("/api/auth/google", {});
      if (!url) return GOOGLE_FAILED;
      window.location.assign(url);
    });

  function withEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email")).trim();
    void attempt(async () => {
      const result = await post(`/api/auth/${kind}`, { email, password: form.get("password") });
      if (!result.ok) return result.error ?? NO_CONNECTION;
      if (result.needsConfirmation) return setCheckEmail(email);
      // A full page load, so the server sees the new session.
      window.location.assign(next);
    });
  }

  if (checkEmail) {
    return (
      <p role="status" className="border-[1.5px] border-line bg-tint p-4 text-[17px] leading-relaxed">
        <strong>Check your email.</strong> We sent a link to {checkEmail}. Open it to finish creating your account.
      </p>
    );
  }

  return (
    <>
      <FormError>{error}</FormError>
      <Button variant="second" full disabled={busy} onClick={withGoogle}>Continue with Google</Button>
      <form onSubmit={withEmail} className="flex flex-col gap-[18px]">
        <Field id="email" label="Email" type="email" autoComplete="email" />
        <Field
          id="password"
          label={isNew ? "Password, 8 characters or more" : "Password"}
          type="password"
          autoComplete={isNew ? "new-password" : "current-password"}
          minLength={isNew ? 8 : undefined}
        />
        <Button type="submit" full disabled={busy}>
          {busy ? "One moment" : isNew ? "Create account" : "Log in"}
        </Button>
      </form>
    </>
  );
}

function Field({ id, label, type, ...input }: { id: string; label: string; type: string; autoComplete: string; minLength?: number }) {
  const [shown, setShown] = useState(false);
  const isPassword = type === "password";
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-base font-bold">{label}</label>
      <div className="relative">
        <input
          id={id}
          name={id}
          type={shown ? "text" : type}
          required
          {...input}
          className={`min-h-13 w-full rounded-md border-[1.5px] border-muted bg-sheet px-3.5 text-[17px] text-ink ${isPassword ? "pr-20" : ""}`}
        />
        {isPassword && (
          <button
            type="button"
            aria-label={shown ? "Hide password" : "Show password"}
            onClick={() => setShown(!shown)}
            className="absolute inset-y-0 right-0 min-w-16 px-3 text-base font-bold text-main underline underline-offset-4"
          >
            {shown ? "Hide" : "Show"}
          </button>
        )}
      </div>
    </div>
  );
}
