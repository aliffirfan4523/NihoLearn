import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { AheadLink } from "@/components/ui/AheadLink";
import { cn } from "@/lib/utils";

const VARIANTS = {
  /** The main action on a screen. */
  primary: "bg-main text-on-main",
  second: "bg-sheet text-ink",
  /** Coral: the next thing to do. One per screen. */
  start: "bg-start text-on-start",
  quiet: "shadow-none! bg-transparent text-main underline underline-offset-4 hover:bg-tint",
};

type Common = { variant?: keyof typeof VARIANTS; full?: boolean; className?: string; children: ReactNode };
type AsLink = Common & {
  href: string;
  /** Loads the whole page before it is tapped. See AheadLink for when not to. */
  ahead?: boolean;
} & Omit<ComponentProps<typeof Link>, "href" | "className" | "children" | "prefetch">;
type AsButton = Common & { href?: undefined } & Omit<ComponentProps<"button">, "className" | "children">;

export function Button({ variant = "primary", full = false, className, ...props }: AsLink | AsButton) {
  const classes = cn(
    "inline-flex min-h-13 items-center justify-center px-key px-6 pt-3 pb-4 text-center text-[17px] leading-tight font-black disabled:cursor-not-allowed disabled:opacity-50",
    VARIANTS[variant],
    full && "w-full",
    className,
  );
  if (props.href !== undefined) {
    const { ahead, ...link } = props;
    return ahead ? <AheadLink {...link} className={classes} /> : <Link {...link} className={classes} />;
  }
  return <button type="button" {...props} className={classes} />;
}
