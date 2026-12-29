import Link from "next/link";
import { cn } from "@/lib/utils";

/** The way back: a white key with an arrow on a coral square. */
export function BackLink({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <Link href={href} className={cn("mx-[3px] inline-flex min-h-11 max-w-full items-center gap-2.5 self-start px-key bg-sheet pr-4 pl-2 pb-1 text-[15px] leading-tight font-black text-ink", className)}>
      <span aria-hidden className="flex size-7 shrink-0 items-center justify-center border-2 border-edge bg-start text-on-start">
        <svg viewBox="0 0 7 7" shapeRendering="crispEdges" className="size-3.5">
          <path fill="currentColor" d="M3 0h1v7H3zM2 1h1v5H2zM1 2h1v3H1zM0 3h1v1H0zM4 2h3v3H4z" />
        </svg>
      </span>
      {children}
    </Link>
  );
}
