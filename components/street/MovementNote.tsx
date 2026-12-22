"use client";

import { Button } from "@/components/ui/Button";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

/**
 * Says why the town stands still when the device has animations turned off, until the learner chooses.
 * app/layout.tsx decides before the first paint whether it shows, so the page does not jump.
 */
export function MovementNote({ className }: { className?: string }) {
  const setPreference = useStore((state) => state.setPreference);
  return (
    <section
      aria-label="Movement"
      className={cn("movement-note px flex-col gap-4 bg-sheet p-5 sm:flex-row sm:items-center sm:justify-between", className)}
    >
      <p className="max-w-[34em] text-[17px] leading-relaxed">
        <strong className="block font-black">The town is standing still</strong>
        Your device has animations turned off. You can turn them on here, only for NihoLearn.
      </p>
      <div className="flex shrink-0 flex-wrap gap-3">
        <Button onClick={() => setPreference({ movement: "on" })}>Turn on</Button>
        <Button variant="second" onClick={() => setPreference({ movement: "off" })}>Keep still</Button>
      </div>
    </section>
  );
}
