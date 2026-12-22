import { AuthFrame } from "@/components/auth/AuthFrame";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata = { title: "Log in | NihoLearn" };

type Query = { next?: string | string[]; error?: string | string[] };

/** Only paths on this site, never a full address from the link. */
function safePath(next: Query["next"]) {
  const site = "https://site.invalid";
  if (typeof next !== "string" || !URL.canParse(next, site)) return "/";
  const url = new URL(next, site);
  return url.origin === site ? url.pathname + url.search : "/";
}

export default async function LoginPage({ searchParams }: { searchParams: Promise<Query> }) {
  const { next, error } = await searchParams;
  return (
    <AuthFrame title="Welcome back" intro="Your street is where you left it.">
      <LoginForm next={safePath(next)} problem={error === "link" ? "link" : error ? "google" : undefined} />
    </AuthFrame>
  );
}
