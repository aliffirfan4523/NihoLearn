import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/layout/Logo";
import { StreetPicture } from "@/components/street/StreetPicture";
import { KanaSquare } from "@/components/ui/KanaSquare";
import { RedCircle } from "@/components/ui/Marks";

/** The frame for signing in and up: a finished letter and the street on the left, the form on the right. */
export function AuthFrame({ title, intro, children }: { title: string; intro?: ReactNode; children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col lg:grid lg:grid-cols-[minmax(0,610fr)_minmax(0,670fr)]">
      <div className="flex flex-col bg-cocoa text-on-cocoa">
        <header className="flex p-5 lg:px-10 lg:pt-10 lg:pb-0">
          <Link href="/" aria-label="NihoLearn, home">
            <Logo />
          </Link>
        </header>
        <div aria-hidden className="hidden flex-1 items-center justify-center p-10 lg:flex">
          <div className="relative w-full max-w-[380px]">
            <KanaSquare character="あ" label="" weight={8} />
            <RedCircle label="" animate className="absolute inset-0 size-full [&_path]:[stroke-width:0.8]" />
          </div>
        </div>
        <div aria-hidden className="hidden lg:block">
          <StreetPicture signs={["いえ", "かき", "すし"]} catAt={22} sun />
        </div>
      </div>
      <main className="flex flex-1 items-start justify-center px-5 py-9 lg:items-center lg:p-14">
        <div className="flex w-full max-w-[420px] flex-col gap-4">
          <div className="flex flex-col gap-2">
            <h1 className="text-[32px] leading-tight font-black text-balance lg:text-[40px]">{title}</h1>
            {intro && <p className="text-[17px] leading-relaxed text-muted">{intro}</p>}
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}
