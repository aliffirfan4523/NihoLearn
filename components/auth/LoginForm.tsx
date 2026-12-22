"use client";

import Link from "next/link";
import { useState, type SubmitEvent } from "react";
import { Field } from "@/components/auth/Field";
import { PasswordField } from "@/components/auth/PasswordField";
import { Button } from "@/components/ui/Button";

type Problem = "password" | "google" | "link" | "offline" | "other";

const PROBLEMS: Record<Problem, { title: string; text: string }> = {
  password: { title: "That password does not match", text: "Check the email address, or set a new password. It takes a minute." },
  google: { title: "Google did not sign you in", text: "Try again, or use your email address and password." },
  link: { title: "That link did not work", text: "It may be old, or opened in another browser. Ask for a new one." },
  offline: { title: "We could not reach the server", text: "Check your connection and try again." },
  other: { title: "Signing in did not work", text: "Wait a minute, then try again." },
};

const LINK = "font-bold text-main underline underline-offset-4";

export function LoginForm({ next, problem: initial }: { next: string; problem?: "google" | "link" }) {
  const [problem, setProblem] = useState<Problem | undefined>(initial);
  const [detail, setDetail] = useState<string>();
  const [working, setWorking] = useState(false);

  function fail(kind: Problem, message?: string) {
    setProblem(kind);
    setDetail(message);
    setWorking(false);
  }

  async function post(url: string, body: object) {
    setWorking(true);
    setProblem(undefined);
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }).catch(() => null);
    return response && { ok: response.ok, data: (await response.json().catch(() => ({}))) as { error?: string; url?: string } };
  }

  async function logIn(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const result = await post("/api/auth/login", { email: form.get("email"), password: form.get("password") });
    if (!result) return fail("offline");
    if (!result.ok) return /invalid login/i.test(result.data.error ?? "") ? fail("password") : fail("other", result.data.error);
    // A full load, so the server sees the new cookies.
    window.location.assign(next);
  }

  async function useGoogle() {
    const result = await post("/api/auth/google", {});
    if (!result) return fail("offline");
    if (!result.data.url) return fail("google");
    window.location.assign(result.data.url);
  }

  return (
    <>
      <div role="alert">
        {problem && (
          <div className="border-[1.5px] border-mark bg-mark-soft p-4">
            <p className="font-bold">{PROBLEMS[problem].title}</p>
            <p>{detail ?? PROBLEMS[problem].text}</p>
            {(problem === "password" || problem === "link") && (
              <Link href="/login/reset" className={`${LINK} inline-flex min-h-11 items-center`}>
                Set a new password
              </Link>
            )}
          </div>
        )}
      </div>
      <Button variant="second" disabled={working} onClick={useGoogle}>
        Continue with Google
      </Button>
      <form onSubmit={logIn} className="flex flex-col gap-4">
        <Field label="Email" name="email" type="email" autoComplete="email" required />
        <PasswordField label="Password" name="password" autoComplete="current-password" required />
        <Button type="submit" disabled={working}>
          {working ? "Logging in" : "Log in"}
        </Button>
      </form>
      <p className="flex flex-wrap items-center justify-between gap-x-6">
        <Link href="/login/reset" className={`${LINK} inline-flex min-h-11 items-center`}>
          Forgot your password?
        </Link>
        <span>
          New here?{" "}
          <Link href="/signup" className={`${LINK} inline-flex min-h-11 items-center`}>
            Create an account
          </Link>
        </span>
      </p>
    </>
  );
}
