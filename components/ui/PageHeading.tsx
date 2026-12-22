import Link from "next/link";
import type { ReactNode } from "react";

/** The page's h1, with an optional line under it and, on phones, a link to a page the bottom bar leaves out. */
export function PageHeading({
  children,
  intro,
  phoneLink,
}: {
  children: ReactNode;
  intro?: ReactNode;
  phoneLink?: { label: string; href: string };
}) {
  return (
    <header className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-[32px] leading-[1.15] font-black text-balance lg:text-[44px]">{children}</h1>
        {phoneLink && (
          <Link
            href={phoneLink.href}
            className="inline-flex min-h-11 shrink-0 items-center text-base font-bold text-main underline underline-offset-4 lg:hidden"
          >
            {phoneLink.label}
          </Link>
        )}
      </div>
      {intro && <p className="max-w-[40em] text-[17px] leading-relaxed">{intro}</p>}
    </header>
  );
}
