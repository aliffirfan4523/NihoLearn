import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/layout/Logo";
import { StreetPicture } from "@/components/street/StreetPicture";
import { RedCircle } from "@/components/ui/Marks";
import { KanaSquare } from "@/components/ui/KanaSquare";

/** The sign-up and log-in pages: a picture on one side, a short form on the other. */
export function AuthPage({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-paper text-ink md:flex-row">
      <div className="flex flex-col gap-5 bg-cocoa px-5 pt-6 pb-6 text-on-cocoa md:flex-1 md:gap-14 md:p-0">
        <header className="flex md:px-10 md:pt-10"><Link href="/" aria-label="NihoLearn, home"><Logo /></Link></header>
        <div className="w-[150px] md:mx-auto md:w-full md:max-w-[380px] md:px-5">
          <div className="relative">
            <KanaSquare character="あ" label="" />
            <RedCircle label="" animate className="absolute -inset-[7%] size-[114%] [&_path]:[stroke-width:0.6]" />
          </div>
        </div>
        <div className="mt-auto hidden md:block"><StreetPicture signs={["いえ", "かき", "すし"]} catAt={52} /></div>
      </div>
      <main className="flex flex-1 justify-center px-5 py-8 md:items-center md:px-10 md:py-16">
        <div className="flex w-full max-w-[420px] flex-col gap-[18px]">
          <h1 className="text-[32px] leading-[1.15] font-black text-balance md:text-[40px]">{title}</h1>
          <p className="text-[17px] leading-relaxed text-muted">{intro}</p>
          {children}
        </div>
      </main>
    </div>
  );
}
