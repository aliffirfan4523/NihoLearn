import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/layout/Logo";
import { TownPicture } from "@/components/street/TownPicture";

/** The sign-up and log-in pages: a picture on one side, a short form on the other. */
export function AuthPage({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-paper text-ink md:flex-row">
      <div className="relative flex h-[22svh] min-h-32 flex-col overflow-hidden border-edge text-cocoa max-md:border-b-[3px] md:h-auto md:flex-1 md:border-r-[3px]">
        <TownPicture className="absolute inset-0 size-full" />
        <header className="relative flex p-5 md:p-10 [&>a]:px [&>a]:bg-white [&>a]:px-3 [&>a]:py-1.5"><Link href="/" aria-label="NihoLearn, home"><Logo /></Link></header>
      </div>
      <main className="flex flex-1 justify-center px-5 py-5 md:items-center md:px-10 md:py-16">
        <div className="flex w-full max-w-[420px] flex-col gap-[18px] max-md:gap-3">
          <h1 className="font-sign text-[28px] leading-[1.1] text-balance md:text-[44px]">{title}</h1>
          <p className="text-[17px] leading-relaxed text-muted max-md:text-base max-md:leading-snug">{intro}</p>
          {children}
        </div>
      </main>
    </div>
  );
}
