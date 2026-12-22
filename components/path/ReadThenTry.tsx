"use client";

import { useState, type ComponentProps, type ReactNode } from "react";
import { PathRound } from "@/components/path/PathRound";
import { ActionBar } from "@/components/ui/ActionBar";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

/** What a lesson explains, then its questions. On phones these are two screens, so each question fits. */
export function ReadThenTry({ children, ...round }: { children?: ReactNode } & Omit<ComponentProps<typeof PathRound>, "play">) {
  const [trying, setTrying] = useState(false);

  function start() {
    setTrying(true);
    window.scrollTo(0, 0);
  }

  return (
    <>
      <div className={cn("flex flex-col gap-6", trying && "max-md:hidden")}>
        {children}
        <ActionBar className="md:hidden"><Button full onClick={start}>Try it</Button></ActionBar>
        <h2 className="font-sign text-[22px] leading-tight max-md:hidden lg:text-[26px]">Try it</h2>
      </div>
      <div className={cn(!trying && "max-md:hidden")}><PathRound {...round} play={trying} /></div>
    </>
  );
}
