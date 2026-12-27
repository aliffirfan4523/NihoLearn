"use client";

import Link from "next/link";
import { useState, type FormEvent, type ReactNode } from "react";
import { GoogleButton } from "@/components/auth/GoogleButton";
import { Button } from "@/components/ui/Button";
import { patience } from "@/lib/patience";

export function FormError({ children }: { children: ReactNode }) {
  return children ? <div role="alert" className="px bg-mark-soft px-4 py-3 text-base font-bold">{children}</div> : null;
}

const NO_CONNECTION = "We could not reach our server. Check your connection and try again.";
const GOOGLE_FAILED = "Google sign-in did not finish. Try again, or use your email.";
const RESET = <Link href="/login/reset" className="flex min-h-11 items-center self-start text-main underline underline-offset-4">Set a new password</Link>;
const WRONG_PASSWORD = <>That password does not match. <span className="font-medium">Check the email address, or set a new password. It takes a minute.</span>{RESET}</>;
const OLD_LINK = <>That link did not work. <span className="font-medium">It may be old, or opened in another browser.</span>{RESET}</>;

async function post(url: string, body: object) {
  const response = await fetch(url, { signal: patience(),
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = (await response.json().catch(() => ({}))) as { error?: string; url?: string; needsConfirmation?: boolean };
  return { ok: response.ok, ...data };
}

/** Continue with Google, or an email and a password. */
export function AuthForm({ kind, next, problem }: {
  kind: "signup" | "login";
  /** Where to go afterwards: a path on this site. */
  next: string;
  /** What went wrong on the way here. */
  problem?: "google" | "link";
}) {
  const isNew = kind === "signup";
  const [error, setError] = useState<ReactNode>(problem && { google: GOOGLE_FAILED, link: OLD_LINK }[problem]);
  const [checkEmail, setCheckEmail] = useState("");
  const [busy, setBusy] = useState(false);
  // If signing in with Google's button fails, ours comes back and goes the long way.
  const [longWay, setLongWay] = useState(false);

  async function attempt(action: () => Promise<ReactNode | void>) {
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

  const withCredential = (credential: string, nonce: string) =>
    attempt(async () => {
      const result = await post("/api/auth/google", { credential, nonce });
      if (!result.ok) {
        setLongWay(true);
        return GOOGLE_FAILED;
      }
      window.location.assign(next);
    });

  function withEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email")).trim();
    void attempt(async () => {
      const result = await post(`/api/auth/${kind}`, { email, password: form.get("password") });
      if (!isNew && /invalid login/i.test(result.error ?? "")) return WRONG_PASSWORD;
      if (!result.ok) return result.error ?? NO_CONNECTION;
      if (result.needsConfirmation) return setCheckEmail(email);
      // A full page load, so the server sees the new session.
      window.location.assign(next);
    });
  }

  if (checkEmail) {
    return (
      <p role="status" className="px bg-sheet p-4 text-[17px] leading-relaxed">
        <strong>Check your email.</strong> We sent a link to {checkEmail}. Open it to finish creating your account.
      </p>
    );
  }

  return (
    <>
      <FormError>{error}</FormError>
      {longWay ? (
        <Button variant="second" full disabled={busy} onClick={withGoogle}>Continue with Google</Button>
      ) : (
        <GoogleButton disabled={busy} onCredential={withCredential} onRedirect={withGoogle} />
      )}
      {/* "post" keeps the password out of the address if the button is pressed before the page is ready. */}
      <form method="post" onSubmit={withEmail} className="flex flex-col gap-[18px] max-md:gap-3">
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

/** A labelled field, with a button to show a password. */
export function Field({ id, label, type, ...input }: { id: string; label: string; type: string; autoComplete: string; minLength?: number }) {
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
          className={`min-h-13 w-full px-field bg-sheet px-3.5 text-[17px] text-ink ${isPassword ? "pr-20" : ""}`}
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
