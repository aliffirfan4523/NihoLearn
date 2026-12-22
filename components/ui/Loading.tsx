import { Tama } from "@/components/street/Tama";

/** Shown while a page loads. It waits a moment, so quick pages don't flash. */
export default function Loading() {
  return (
    <div role="status" className="appear-late flex flex-col items-center gap-3 py-20">
      <Tama pose="yarn" decorative className="w-28" />
      <p className="text-muted">Loading</p>
    </div>
  );
}
