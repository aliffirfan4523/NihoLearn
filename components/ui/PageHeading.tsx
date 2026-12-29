import type { ReactNode } from "react";
import { BackLink } from "@/components/learn/BackLink";
import { TownBand, type Place } from "@/components/street/TownBand";
import { Button } from "@/components/ui/Button";

/** The page's h1 on a sign that hangs over the town, with an optional line under it. Put it first on the page. */
export function PageHeading({
  children,
  intro,
  phoneLink,
  back,
  place = "gate",
}: {
  children: ReactNode;
  intro?: ReactNode;
  /** On phones, a link to a page the bottom bar leaves out. */
  phoneLink?: { label: string; href: string };
  back?: { label: string; href: string };
  place?: Place;
}) {
  return (
    <header className="flex flex-col gap-4">
      <div className="bleed relative -mt-6 min-h-[172px] overflow-hidden border-b-[3px] border-edge px-5 pb-14 lg:-mt-11 lg:min-h-[250px] lg:px-16 lg:pb-20">
        <TownBand place={place} className="absolute inset-0 size-full" />
        <div className="relative mx-auto max-w-[1040px]">
          <Sign>{children}</Sign>
        </div>
      </div>
      {(back || phoneLink) && (
        <div className="-mb-2 flex items-center justify-between gap-4">
          {back && <BackLink href={back.href}>{back.label}</BackLink>}
          {phoneLink && (
            <Button variant="quiet" small href={phoneLink.href} className="mr-[3px] ml-auto lg:hidden">{phoneLink.label}</Button>
          )}
        </div>
      )}
      {intro && <p className="max-w-[40em] text-[17px] leading-relaxed">{intro}</p>}
    </header>
  );
}

/** A white sign on two ropes, holding the h1. Its top edge hangs from the box around it. */
export function Sign({ children }: { children: ReactNode }) {
  return (
    <div className="hanging-sign w-fit max-w-[86%] origin-top pt-7 lg:pt-11">
      <span aria-hidden className="absolute top-0 left-6 h-8 w-[3px] bg-edge lg:h-12" />
      <span aria-hidden className="absolute top-0 right-6 h-8 w-[3px] bg-edge lg:h-12" />
      <h1 className="px relative bg-white px-4 py-2.5 font-sign text-[27px] leading-[1.15] text-balance text-cocoa lg:px-7 lg:py-4 lg:text-[46px]">{children}</h1>
    </div>
  );
}
