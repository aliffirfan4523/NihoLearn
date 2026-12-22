import Link from "next/link";
import { AuthForm } from "@/components/auth/AuthForm";
import { AuthPage } from "@/components/auth/AuthPage";

export const metadata = { title: "Log in | NihoLearn" };

/** Only a path on this site, never an address from the link. */
function safePath(next: unknown): string {
  if (typeof next !== "string") return "/";
  const base = "http://site.invalid";
  const url = URL.canParse(next, base) ? new URL(next, base) : null;
  return url?.origin === base ? url.pathname + url.search : "/";
}

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { error, next } = await searchParams;
  return (
    <AuthPage title="Welcome back" intro="Your letters waited for you.">
      <AuthForm kind="login" next={safePath(next)} problem={error === "link" ? "link" : error ? "google" : undefined} />
      <p className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-base">
        <Link href="/login/reset" className="inline-flex min-h-11 items-center font-bold text-main underline">Forgot your password?</Link>
        <span>New here? <Link href="/signup" className="font-bold text-main underline">Create an account</Link></span>
      </p>
    </AuthPage>
  );
}
