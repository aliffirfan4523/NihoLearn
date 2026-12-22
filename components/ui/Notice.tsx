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
    <section role={alert ? "alert" : undefined} className="flex min-w-0 gap-[22px] border-[1.5px] border-line bg-sheet p-5 sm:p-7">
      {picture && <div className="w-16 shrink-0 sm:w-24">{picture}</div>}
      <div className="flex min-w-0 flex-col items-start gap-3">
        <Heading className="text-[22px] leading-tight font-bold">{title}</Heading>
        <div className="text-base leading-relaxed">{children}</div>
        {action}
      </div>
    </section>
  );
}
