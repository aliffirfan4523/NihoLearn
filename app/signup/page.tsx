import Link from "next/link";
import { AuthForm } from "@/components/auth/AuthForm";
import { AuthPage } from "@/components/auth/AuthPage";

export const metadata = { title: "Create an account | NihoLearn" };

export default async function SignupPage({ searchParams }: PageProps<"/signup">) {
  const { error } = await searchParams;
  return (
    <AuthPage title="Save your first letter" intro="Create an account and carry on from here. Your lesson takes about five minutes.">
      <AuthForm kind="signup" next="/start" problem={error ? "google" : undefined} />
      <p className="text-[15px] leading-relaxed text-muted">
        By creating an account you accept the <Link href="/terms" className="text-main underline">terms</Link> and{" "}
        <Link href="/privacy" className="text-main underline">privacy policy</Link>.
      </p>
      <p className="text-base">
        Already have an account? <Link href="/login" className="font-bold text-main underline">Log in</Link>
      </p>
    </AuthPage>
  );
}
