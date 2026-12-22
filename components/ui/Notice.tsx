import type { ReactNode } from "react";

/** An empty or error state: a picture, what happened, and what to do next. */
export function Notice({
  picture,
  title,
  children,
  action,
  alert = false,
  headingLevel: Heading = "h2",
}: {
  picture?: ReactNode;
  title: string;
  children: ReactNode;
  action?: ReactNode;
  /** Set for errors, so screen readers announce it. */
  alert?: boolean;
  headingLevel?: "h1" | "h2" | "h3";
}) {
  return (
    <section role={alert ? "alert" : undefined} className="px flex min-w-0 items-center gap-[22px] bg-sheet p-5 sm:p-8">
      {picture && <div className="w-24 shrink-0 sm:w-40">{picture}</div>}
      <div className="flex min-w-0 flex-col items-start gap-3">
        <Heading className="font-sign text-[22px] leading-tight sm:text-[28px]">{title}</Heading>
        <div className="text-base leading-relaxed">{children}</div>
        {action}
      </div>
    </section>
  );
}
