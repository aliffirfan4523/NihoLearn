"use client";

import { useRouter } from "next/navigation";
import { useOutbox } from "@/components/lesson/useOutbox";

/** Sends answers left over from a lesson done offline, then shows the new totals. */
export function SyncAnswers({ userId }: { userId: string }) {
  const router = useRouter();
  const { unsaved } = useOutbox(userId, router.refresh);
  if (!unsaved) return null;
  return (
    <p role="status" className="border-[1.5px] border-line bg-tint px-4 py-3 text-base">
      <strong>Some answers are not saved yet.</strong> They are kept on this device and will be sent when you reconnect.
    </p>
  );
}
