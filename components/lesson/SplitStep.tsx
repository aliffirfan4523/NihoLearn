import type { ReactNode } from "react";

/**
 * Two columns on a wide screen, with the square on the left. On a phone: what to do, then the square, then the rest.
 * The square shrinks on a short phone (--square), so its buttons and the next step stay in view.
 */
export function SplitStep({ prompt, square, children }: { prompt: ReactNode; square: ReactNode; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-3 md:grid max-md:[--square:max(200px,calc(100svh-374px))] md:grid-cols-[minmax(0,420px)_minmax(0,1fr)] md:grid-rows-[auto_1fr] md:gap-x-14 md:gap-y-6">
      <div className="min-w-0 md:col-start-2 md:row-start-1">{prompt}</div>
      <div className="mx-auto w-full max-w-[420px] md:col-start-1 md:row-span-2 md:row-start-1">{square}</div>
      {/* No box on a phone, so the bar at the end can stay on screen from the start. */}
      <div className="min-w-0 max-md:contents md:col-start-2 md:row-start-2 md:flex md:flex-col md:gap-6">{children}</div>
    </div>
  );
}
