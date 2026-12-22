import type { ReactNode } from "react";
import { BackLink } from "@/components/learn/BackLink";

/** Where a page leads back to. */
export interface Back {
  href: string;
  label: string;
}

export const DRILLS: Back = { href: "/practice?show=drills", label: "Back to practice" };

/** Heading and way out for one practice mode. */
export function PracticeFrame({
  title,
  intro,
  back = DRILLS,
  children,
}: {
  title: string;
  intro?: ReactNode;
  back?: Back;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-5">
      <div>
        <BackLink href={back.href}>{back.label}</BackLink>
        <h1 className="text-[28px] leading-tight font-black lg:text-[36px]">{title}</h1>
        {intro && <p className="mt-1 max-w-[40em] text-[17px]">{intro}</p>}
      </div>
      {children}
    </div>
  );
}
