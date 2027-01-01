import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Part of a long page, shut until it is asked for, so the page stays short. Needs no script. */
export function Fold({ title, about, children, className }: { title: ReactNode; /** One line under the title, saying what is inside. */ about?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <details className={cn("px group bg-sheet", className)}>
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-4 py-2 font-bold [&::-webkit-details-marker]:hidden">
        <span className="min-w-0">
          {title}
          {about && <span className="block text-[15px] font-medium text-muted">{about}</span>}
        </span>
        <span aria-hidden className="text-main underline underline-offset-4 group-open:hidden">Show</span>
        <span aria-hidden className="text-main underline underline-offset-4 not-group-open:hidden">Hide</span>
      </summary>
      {children}
    </details>
  );
}
