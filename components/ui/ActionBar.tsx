import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** The button that goes on. On phones it stays at the bottom of the screen, so nobody has to scroll to reach it. */
export function ActionBar({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("action-bar flex flex-col gap-4", className)}>{children}</div>;
}
