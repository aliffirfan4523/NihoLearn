import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/layout/Logo";
import { getCurrentUser } from "@/lib/auth";

/** A page of running text that anyone can open, signed in or not. */
export async function TextPage({ title, intro, children }: { title: string; intro: ReactNode; children: ReactNode }) {
  const signedIn = Boolean(await getCurrentUser());
  const content = (
    <article className="px flex max-w-[46em] flex-col gap-7 bg-sheet p-5 leading-relaxed lg:p-10 [&_a]:font-bold [&_a]:text-main [&_a]:underline [&_a]:underline-offset-4 [&_h2]:font-sign [&_h2]:text-[20px] [&_h2]:leading-tight [&_li]:ml-5 [&_li]:list-disc [&_section]:flex [&_section]:flex-col [&_section]:gap-2.5 [&_ul]:flex [&_ul]:flex-col [&_ul]:gap-1.5">
      <header>
        <h1 className="font-sign text-[32px] leading-tight lg:text-[48px]">{title}</h1>
        <p className="mt-2 text-muted">{intro}</p>
      </header>
      {children}
    </article>
  );
  // The menu and the page's <main> are only there for a signed-in learner.
  if (signedIn) return content;
  return (
    <div className="mx-auto flex max-w-[860px] flex-col gap-8 px-5 py-6 lg:py-10">
      <header className="flex">
        <Link href="/" aria-label="NihoLearn, home">
          <Logo />
        </Link>
      </header>
      <main>{content}</main>
    </div>
  );
}
