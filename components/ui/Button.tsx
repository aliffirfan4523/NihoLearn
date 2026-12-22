import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

const VARIANTS = {
  /** The main action on a screen. */
  primary: "border-main bg-main text-on-main hover:opacity-90",
  second: "border-main bg-transparent text-main hover:bg-tint",
  /** Coral: the next thing to do. One per screen. */
  start: "border-start bg-start text-on-start hover:opacity-90",
  quiet: "border-transparent bg-transparent text-main underline underline-offset-4 hover:bg-tint",
};

type Common = { variant?: keyof typeof VARIANTS; full?: boolean; className?: string; children: ReactNode };
type AsLink = Common & { href: string } & Omit<ComponentProps<typeof Link>, "href" | "className" | "children">;
type AsButton = Common & { href?: undefined } & Omit<ComponentProps<"button">, "className" | "children">;

export function Button({ variant = "primary", full = false, className, ...props }: AsLink | AsButton) {
  const classes = cn(
    "inline-flex min-h-13 items-center justify-center gap-2 rounded-[10px] border-[1.5px] px-6 py-3 text-center text-[17px] leading-tight font-bold transition disabled:cursor-not-allowed disabled:opacity-50",
    VARIANTS[variant],
    full && "w-full",
    className,
  );
  if (props.href !== undefined) return <Link {...props} className={classes} />;
  return <button type="button" {...props} className={classes} />;
}
