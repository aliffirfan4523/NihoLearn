import "@/components/street/street.css";
import { Pixels } from "@/components/street/Pixels";
import { train } from "@/lib/street/scenery";

/** Shown while a page loads. It waits a moment, so quick pages don't flash. */
export default function Loading() {
  return (
    <div role="status" className="appear-late flex flex-col items-center gap-4 py-24">
      <div className="relative h-11 w-60 overflow-hidden">
        <span className="absolute inset-x-0 bottom-1 h-1.5 bg-[repeating-linear-gradient(90deg,#C08A5A_0_4px,transparent_4px_10px)]" />
        <span className="absolute inset-x-0 bottom-2 h-[3px] bg-line" />
        <Pixels picture={train()} className="loading-train absolute bottom-2 h-6 w-[122px]" />
      </div>
      <p className="font-bold">Loading</p>
    </div>
  );
}
